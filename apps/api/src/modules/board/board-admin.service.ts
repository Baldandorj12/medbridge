import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { canAdvance } from '@hospital/domain';
import type { BoardOutcomeType, BoardStage, Role } from '@hospital/shared';
import { PrismaService } from '../../common/prisma/prisma.service.js';
import { RefundPolicyService } from '../billing/refund-policy.service.js';
import { NotificationsService } from './notifications.service.js';

@Injectable()
export class BoardAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly refunds: RefundPolicyService,
  ) {}

  async queue(stage?: BoardStage) {
    return this.prisma.boardRequest.findMany({
      where: stage ? { stage } : undefined,
      include: { consultation: { include: { patient: true, redFlagEvents: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async read(id: string, actor: { id: string; role: Role }) {
    const request = await this.prisma.boardRequest.findUnique({
      where: { id },
      include: {
        consultation: {
          include: {
            patient: true,
            regions: { include: { symptoms: { include: { symptom: true } }, region: true } },
            answers: true,
            documents: true,
            redFlagEvents: true,
          },
        },
        outcome: true,
      },
    });
    if (!request) throw new NotFoundException({ error: { code: 'NOT_FOUND', message: 'Board хүсэлт олдсонгүй.' } });
    if (actor.role === 'doctor' && request.assignedDoctorId !== actor.id) {
      throw new ForbiddenException({ error: { code: 'FORBIDDEN', message: 'Зөвхөн өөрт оноогдсон хүсэлтийг харна.' } });
    }
    return request;
  }

  async advance(id: string, actor: { id: string; role: Role }, input: { stage: BoardStage; noteMn?: string }) {
    const request = await this.prisma.boardRequest.findUnique({
      where: { id },
      include: { consultation: { select: { patient: { select: { userId: true } } } } },
    });
    if (!request) throw new NotFoundException({ error: { code: 'NOT_FOUND', message: 'Board хүсэлт олдсонгүй.' } });
    if (!canAdvance(request.stage as BoardStage, input.stage, actor.role)) {
      throw new ForbiddenException({ error: { code: 'FORBIDDEN', message: 'Энэ шат руу шууд шилжих боломжгүй.' } });
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.boardStatusEvent.create({
        data: { boardRequestId: id, stage: input.stage, noteMn: input.noteMn, actorId: actor.id },
      });
      return tx.boardRequest.update({ where: { id }, data: { stage: input.stage } });
    });
    const patientUserId = request.consultation.patient?.userId;
    if (patientUserId) await this.notifications.notifyStageChanged(patientUserId);
    return updated;
  }

  async createOutcome(
    id: string,
    actor: { id: string; role: Role },
    input: { type: BoardOutcomeType; titleMn: string; summaryMn: string; points: string[]; recommendedHospitalId?: string; recommendedDeptId?: string },
  ) {
    const request = await this.prisma.boardRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException({ error: { code: 'NOT_FOUND', message: 'Board хүсэлт олдсонгүй.' } });
    if (actor.role !== 'doctor' || request.assignedDoctorId !== actor.id) {
      throw new ForbiddenException({ error: { code: 'FORBIDDEN', message: 'Дүгнэлтийг зөвхөн оноогдсон эмч бичнэ.' } });
    }
    const outcome = await this.prisma.boardOutcome.create({
      data: {
        boardRequestId: id,
        type: input.type,
        titleMn: input.titleMn,
        summaryMn: input.summaryMn,
        points: input.points,
        recommendedHospitalId: input.recommendedHospitalId,
        recommendedDeptId: input.recommendedDeptId,
        issuedByDoctorId: actor.id,
      },
    });
    await this.refunds.refundCareIfTravelLocked(request.consultationId, input.type);
    return outcome;
  }
}
