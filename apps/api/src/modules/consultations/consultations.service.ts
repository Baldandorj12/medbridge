import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  type AnswerMap,
  type Hospital,
  type HospitalFilters,
  type PutAnswersInput,
  type PutRegionsInput,
} from '@hospital/shared';
import {
  buildQuestions,
  evaluateRedFlags,
  isKnownQuestion,
  isValidAnswer,
  rankHospitals,
} from '@hospital/domain';
import type { AuthenticatedUser } from '../../common/auth/authenticated-user.js';
import { PrismaService } from '../../common/prisma/prisma.service.js';

interface AccessContext {
  user?: AuthenticatedUser;
  anonymousSessionId?: string;
}

interface CreateConsultationInput {
  patientId?: string;
  intent: 'findHospital' | 'symptomCheck' | 'planTrip';
}

@Injectable()
export class ConsultationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async create(input: CreateConsultationInput, context: AccessContext) {
    const anonymousSessionId = context.anonymousSessionId ?? randomUUID();

    if (input.patientId) {
      if (!context.user) {
        throw new ForbiddenException({
          error: { code: 'FORBIDDEN', message: 'Өвчтөний профайлд холбохын тулд нэвтэрнэ үү.' },
        });
      }
      await this.assertPatientOwner(input.patientId, context.user.id);
    }

    const consultation = await this.prisma.consultation.create({
      data: {
        intent: input.intent,
        patientId: input.patientId ?? null,
        anonymousSessionId: input.patientId ? null : anonymousSessionId,
      },
      select: {
        id: true,
        intent: true,
        status: true,
        patientId: true,
        anonymousSessionId: true,
        createdAt: true,
      },
    });

    return {
      consultation,
      anonymousSessionId: consultation.anonymousSessionId ?? undefined,
      consultationId: consultation.id,
    };
  }

  async updateRegions(id: string, input: PutRegionsInput, context: AccessContext) {
    await this.assertOwner(id, context);
    await this.assertRegionsAndSymptoms(input);

    await this.prisma.$transaction(async (tx) => {
      await tx.consultationRegion.deleteMany({ where: { consultationId: id } });

      for (const region of input.regions) {
        await tx.consultationRegion.create({
          data: {
            consultationId: id,
            regionId: region.regionId,
            symptoms: {
              create: region.symptoms.map((symptom) => ({
                symptomId: symptom.symptomId,
                severity: symptom.severity,
                durationDays: symptom.durationDays,
              })),
            },
          },
        });
      }

      await tx.consultation.update({
        where: { id },
        data: { status: 'draft', hasRedFlag: false, submittedAt: null },
      });
      await tx.redFlagEvent.deleteMany({ where: { consultationId: id } });
      await tx.hospitalRecommendation.deleteMany({ where: { consultationId: id } });
    });

    return this.selectionSummary(id);
  }

  async questions(id: string, context: AccessContext) {
    await this.assertOwner(id, context);
    const symptoms = await this.selectedSymptoms(id);
    return {
      consultationId: id,
      questions: buildQuestions({
        symptoms: symptoms.map((symptom) => ({
          symptomId: symptom.symptomId,
          concepts: symptom.concepts,
        })),
      }),
    };
  }

  async read(id: string, context: AccessContext) {
    await this.assertOwner(id, context);
    const consultation = await this.prisma.consultation.findUnique({
      where: { id },
      select: {
        id: true,
        intent: true,
        status: true,
        hasRedFlag: true,
        submittedAt: true,
        redFlagEvents: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            id: true,
            ruleId: true,
            severity: true,
            matched: true,
            createdAt: true,
          },
        },
      },
    });

    if (!consultation) {
      throw new NotFoundException({
        error: { code: 'NOT_FOUND', message: 'Зөвлөгөөний мөчлөг олдсонгүй.' },
      });
    }

    const latestRedFlag = consultation.redFlagEvents[0];
    return {
      consultationId: consultation.id,
      intent: consultation.intent,
      status: consultation.status,
      hasRedFlag: consultation.hasRedFlag,
      submittedAt: consultation.submittedAt,
      redFlag: latestRedFlag
        ? {
            eventId: latestRedFlag.id,
            ruleId: latestRedFlag.ruleId,
            severity: latestRedFlag.severity,
            matched: latestRedFlag.matched,
            createdAt: latestRedFlag.createdAt,
          }
        : null,
    };
  }

  async updateAnswers(id: string, input: PutAnswersInput, context: AccessContext) {
    await this.assertOwner(id, context);

    for (const answer of input.answers) {
      if (!isKnownQuestion(answer.questionId) || !isValidAnswer(answer.questionId, answer.value)) {
        throw new BadRequestException({
          error: {
            code: 'VALIDATION_FAILED',
            message: 'Асуултын хариулт зөвшөөрөгдөөгүй байна.',
            details: { questionId: answer.questionId, value: answer.value },
          },
        });
      }
    }

    await this.prisma.$transaction(
      input.answers.map((answer) =>
        this.prisma.consultationAnswer.upsert({
          where: { consultationId_questionId: { consultationId: id, questionId: answer.questionId } },
          create: { consultationId: id, questionId: answer.questionId, value: answer.value },
          update: { value: answer.value, answeredAt: new Date() },
        }),
      ),
    );

    return {
      consultationId: id,
      answers: await this.answers(id),
    };
  }

  async submit(id: string, context: AccessContext) {
    await this.assertOwner(id, context);

    const symptoms = await this.selectedSymptoms(id);
    if (symptoms.length === 0) {
      throw new BadRequestException({
        error: { code: 'VALIDATION_FAILED', message: 'Илгээхийн өмнө шинж тэмдэг сонгоно уу.' },
      });
    }

    const answers = await this.answers(id);
    const redFlag = evaluateRedFlags(
      {
        symptoms: symptoms.map((symptom) => ({
          symptomId: symptom.symptomId,
          concepts: symptom.concepts,
          regionId: symptom.regionId,
          nameMn: symptom.nameMn,
        })),
        answers,
      },
      { includeUnreviewed: this.config.get('NODE_ENV') !== 'production' },
    );

    const ranked = await this.rankForSymptoms(symptoms);
    const top = ranked.slice(0, 5);

    await this.prisma.$transaction(async (tx) => {
      await tx.consultation.update({
        where: { id },
        data: {
          status: 'submitted',
          submittedAt: new Date(),
          hasRedFlag: redFlag.triggered,
        },
      });

      await tx.redFlagEvent.deleteMany({ where: { consultationId: id } });
      if (redFlag.triggered && redFlag.ruleId && redFlag.severity) {
        await tx.redFlagEvent.create({
          data: {
            consultationId: id,
            ruleId: redFlag.ruleId,
            severity: redFlag.severity,
            matched: {
              symptomIds: redFlag.matchedSymptomIds,
              titleMn: redFlag.titleMn,
            },
          },
        });
      }

      await tx.hospitalRecommendation.deleteMany({ where: { consultationId: id } });
      for (const recommendation of top) {
        await tx.hospitalRecommendation.create({
          data: {
            consultationId: id,
            hospitalId: recommendation.hospital.id,
            departmentId: recommendation.matchedDepartmentId,
            rank: recommendation.rank,
            score: recommendation.score,
            reasonMn: recommendation.reasonMn,
          },
        });
      }
    });

    return {
      consultationId: id,
      status: 'submitted',
      redFlag,
      recommendations: top,
    };
  }

  async recommendations(id: string, filters: HospitalFilters, context: AccessContext) {
    await this.assertOwner(id, context);
    const symptoms = await this.selectedSymptoms(id);
    const ranked = await this.rankForSymptoms(symptoms, filters);
    return {
      consultationId: id,
      recommendations: ranked.slice(0, 10),
    };
  }

  private async assertPatientOwner(patientId: string, userId: string): Promise<void> {
    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, userId, deletedAt: null },
      select: { id: true },
    });
    if (!patient) {
      throw new ForbiddenException({
        error: { code: 'FORBIDDEN', message: 'Энэ өвчтөний профайлд хандах эрхгүй.' },
      });
    }
  }

  private async assertOwner(id: string, context: AccessContext): Promise<void> {
    const consultation = await this.prisma.consultation.findUnique({
      where: { id },
      select: {
        id: true,
        anonymousSessionId: true,
        patient: { select: { userId: true } },
      },
    });

    if (!consultation) {
      throw new NotFoundException({
        error: { code: 'NOT_FOUND', message: 'Зөвлөгөөний мөчлөг олдсонгүй.' },
      });
    }

    if (context.user && consultation.patient?.userId === context.user.id) return;
    if (
      !consultation.patient &&
      consultation.anonymousSessionId &&
      context.anonymousSessionId === consultation.anonymousSessionId
    ) {
      return;
    }

    throw new ForbiddenException({
      error: { code: 'FORBIDDEN', message: 'Энэ зөвлөгөөний мөчлөгт хандах эрхгүй.' },
    });
  }

  private async assertRegionsAndSymptoms(input: PutRegionsInput): Promise<void> {
    const regionIds = input.regions.map((region) => region.regionId);
    const symptomIds = input.regions.flatMap((region) =>
      region.symptoms.map((symptom) => symptom.symptomId),
    );

    const regions = await this.prisma.bodyRegion.findMany({
      where: { id: { in: regionIds } },
      select: { id: true },
    });
    const foundRegionIds = new Set(regions.map((region) => region.id));
    const missingRegion = regionIds.find((regionId) => !foundRegionIds.has(regionId));
    if (missingRegion) {
      throw new BadRequestException({
        error: {
          code: 'VALIDATION_FAILED',
          message: 'Биеийн бүс олдсонгүй.',
          details: { regionId: missingRegion },
        },
      });
    }

    const symptoms = (await this.prisma.symptom.findMany({
      where: { id: { in: symptomIds } },
      select: { id: true, regions: { select: { id: true } } },
    })) as Array<{ id: string; regions: Array<{ id: string }> }>;
    const symptomById = new Map(symptoms.map((symptom) => [symptom.id, symptom]));

    for (const region of input.regions) {
      for (const selected of region.symptoms) {
        const symptom = symptomById.get(selected.symptomId);
        if (!symptom) {
          throw new BadRequestException({
            error: {
              code: 'VALIDATION_FAILED',
              message: 'Шинж тэмдэг олдсонгүй.',
              details: { symptomId: selected.symptomId },
            },
          });
        }
        if (!symptom.regions.some((candidate) => candidate.id === region.regionId)) {
          throw new BadRequestException({
            error: {
              code: 'VALIDATION_FAILED',
              message: 'Шинж тэмдэг сонгосон бүстэй таарахгүй байна.',
              details: { regionId: region.regionId, symptomId: selected.symptomId },
            },
          });
        }
      }
    }
  }

  private async selectedSymptoms(consultationId: string) {
    const selected = await this.prisma.consultationSymptom.findMany({
      where: { consultationRegion: { consultationId } },
      include: {
        symptom: { select: { id: true, nameMn: true, concepts: true } },
        consultationRegion: { select: { regionId: true } },
      },
    });

    return selected.map((item) => ({
      symptomId: item.symptom.id,
      nameMn: item.symptom.nameMn,
      concepts: item.symptom.concepts,
      regionId: item.consultationRegion.regionId,
    }));
  }

  private async answers(consultationId: string): Promise<AnswerMap> {
    const rows = await this.prisma.consultationAnswer.findMany({
      where: { consultationId },
      select: { questionId: true, value: true },
    });
    return Object.fromEntries(rows.map((answer) => [answer.questionId, answer.value]));
  }

  private async selectionSummary(consultationId: string) {
    const regions = await this.prisma.consultationRegion.findMany({
      where: { consultationId },
      include: { symptoms: true },
      orderBy: { createdAt: 'asc' },
    });

    return {
      consultationId,
      regions: regions.map((region) => ({
        regionId: region.regionId,
        symptoms: region.symptoms.map((symptom) => ({
          symptomId: symptom.symptomId,
          severity: symptom.severity,
          durationDays: symptom.durationDays,
        })),
      })),
    };
  }

  private async rankForSymptoms(
    symptoms: Array<{ concepts: string[]; regionId: string }>,
    filters: HospitalFilters = {},
  ) {
    const hospitals = await this.prisma.hospital.findMany({
      where: { isActive: true },
      include: {
        tags: true,
        departments: { include: { department: true } },
      },
    });

    return rankHospitals(
      {
        regionIds: [...new Set(symptoms.map((symptom) => symptom.regionId))],
        concepts: [...new Set(symptoms.flatMap((symptom) => symptom.concepts))],
      },
      hospitals.map((hospital): Hospital => ({
        id: hospital.id,
        nameCn: hospital.nameCn,
        nameMn: hospital.nameMn,
        addressCn: hospital.addressCn,
        addressMn: hospital.addressMn,
        branch: hospital.branch,
        rationaleMn: hospital.rationaleMn,
        priceMinCny: hospital.priceMinCny,
        priceMaxCny: hospital.priceMaxCny,
        waitHours: hospital.waitHours,
        distanceKm: null,
        hasInterpreterMn: hospital.hasInterpreterMn,
        nameStatus: hospital.nameStatus,
        addressStatus: hospital.addressStatus,
        rationaleStatus: hospital.rationaleStatus,
        tags: hospital.tags.map((tag) => ({ labelMn: tag.labelMn, status: tag.status })),
        departments: hospital.departments.map((item) => ({
          id: item.departmentId,
          nameMn: item.department.nameMn,
          nameCn: item.department.nameCn,
          strength: item.strength,
        })),
      })),
      filters,
    );
  }
}
