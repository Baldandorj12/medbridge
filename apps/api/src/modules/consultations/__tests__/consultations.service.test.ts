import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { ConsultationsService } from '../consultations.service.js';

const USER = {
  id: 'user_1',
  role: 'patient' as const,
  plan: null,
  crossBorderConsent: false,
  sessionId: 'session_1',
};

function makeService(overrides: Record<string, unknown> = {}) {
  const prisma = {
    consultation: {
      create: vi.fn(async ({ data }: any) => ({
        id: 'consultation_1',
        intent: data.intent,
        status: 'draft',
        patientId: data.patientId,
        anonymousSessionId: data.anonymousSessionId,
        createdAt: new Date(),
      })),
      findUnique: vi.fn(async () => ({
        id: 'consultation_1',
        anonymousSessionId: 'anon_1',
        patient: null,
      })),
      update: vi.fn(),
    },
    patient: {
      findFirst: vi.fn(async () => ({ id: 'patient_1' })),
    },
    bodyRegion: {
      findMany: vi.fn(async () => [{ id: 'chest' }]),
    },
    symptom: {
      findMany: vi.fn(async () => [
        { id: 'chest.pressure', regions: [{ id: 'chest' }] },
      ]),
    },
    consultationRegion: {
      deleteMany: vi.fn(),
      create: vi.fn(),
      findMany: vi.fn(async () => []),
    },
    consultationSymptom: {
      findMany: vi.fn(async () => []),
    },
    redFlagEvent: {
      deleteMany: vi.fn(),
      create: vi.fn(),
    },
    hospitalRecommendation: {
      deleteMany: vi.fn(),
      create: vi.fn(),
    },
    consultationAnswer: {
      upsert: vi.fn(),
      findMany: vi.fn(async () => []),
    },
    $transaction: vi.fn(async (arg: any) => {
      if (typeof arg === 'function') return arg(prisma);
      return Promise.all(arg);
    }),
    ...overrides,
  };

  const config = { get: vi.fn(() => 'test') };
  return {
    prisma,
    service: new ConsultationsService(prisma as any, config as any),
  };
}

describe('ConsultationsService — ownership', () => {
  it('anonymous session таарвал хандуулна', async () => {
    const { service } = makeService();
    await expect(
      service.questions('consultation_1', { anonymousSessionId: 'anon_1' }),
    ).resolves.toMatchObject({ consultationId: 'consultation_1' });
  });

  it('anonymous session зөрвөл татгалзана', async () => {
    const { service } = makeService();
    await expect(
      service.questions('consultation_1', { anonymousSessionId: 'wrong' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('байхгүй consultation дээр 404 өгнө', async () => {
    const { service } = makeService({
      consultation: { findUnique: vi.fn(async () => null) },
    });

    await expect(
      service.questions('missing', { anonymousSessionId: 'anon_1' }),
    ).rejects.toThrow(NotFoundException);
  });
});

describe('ConsultationsService — validation', () => {
  it('асуултын зөвшөөрөгдөөгүй хариултыг хадгалахгүй', async () => {
    const { service, prisma } = makeService();

    await expect(
      service.updateAnswers(
        'consultation_1',
        { answers: [{ questionId: 'q.chest.radiation', value: 'not-an-option' }] },
        { anonymousSessionId: 'anon_1' },
      ),
    ).rejects.toThrow(BadRequestException);

    expect(prisma.consultationAnswer.upsert).not.toHaveBeenCalled();
  });

  it('шинж тэмдэг сонгосон бүстэй таарахгүй бол хадгалахгүй', async () => {
    const { service, prisma } = makeService({
      symptom: {
        findMany: vi.fn(async () => [
          { id: 'chest.pressure', regions: [{ id: 'abdomen' }] },
        ]),
      },
    });

    await expect(
      service.updateRegions(
        'consultation_1',
        {
          regions: [
            {
              regionId: 'chest',
              symptoms: [{ symptomId: 'chest.pressure', severity: 'moderate' }],
            },
          ],
        },
        { anonymousSessionId: 'anon_1' },
      ),
    ).rejects.toThrow(BadRequestException);

    expect(prisma.consultationRegion.create).not.toHaveBeenCalled();
  });

  it('нэвтэрсэн хэрэглэгч зөвхөн өөрийн patientId-тай consultation үүсгэнэ', async () => {
    const { service, prisma } = makeService();

    await service.create({ patientId: 'patient_1', intent: 'findHospital' }, { user: USER });

    expect(prisma.patient.findFirst).toHaveBeenCalledWith({
      where: { id: 'patient_1', userId: 'user_1', deletedAt: null },
      select: { id: true },
    });
    expect(prisma.consultation.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ patientId: 'patient_1', anonymousSessionId: null }),
      }),
    );
  });
});
