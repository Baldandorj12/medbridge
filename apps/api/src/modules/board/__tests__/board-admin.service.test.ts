import { ForbiddenException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { BoardAdminService } from '../board-admin.service.js';

function makeHarness() {
  const prisma = {
    boardRequest: {
      findUnique: vi.fn(async () => ({
        id: 'board_1',
        consultationId: 'consultation_1',
        assignedDoctorId: 'doctor_1',
      })),
    },
    boardOutcome: {
      create: vi.fn(async ({ data }: any) => ({ id: 'outcome_1', ...data })),
    },
  };
  const notifications = { notifyStageChanged: vi.fn() };
  const refunds = { refundCareIfTravelLocked: vi.fn(async () => ({ refundedSubscriptions: 1 })) };
  return {
    service: new BoardAdminService(prisma as any, notifications as any, refunds as any),
    prisma,
    refunds,
  };
}

describe('BoardAdminService', () => {
  it('tests/watch/emergency outcome үүсэхэд refund policy-г дуудна', async () => {
    const { service, refunds } = makeHarness();

    await expect(
      service.createOutcome(
        'board_1',
        { id: 'doctor_1', role: 'doctor' },
        {
          type: 'tests',
          titleMn: 'Нэмэлт шинжилгээ',
          summaryMn: 'Эхлээд Монголд шинжилгээ өгнө.',
          points: ['Цусны шинжилгээ'],
        },
      ),
    ).resolves.toMatchObject({ id: 'outcome_1', type: 'tests' });
    expect(refunds.refundCareIfTravelLocked).toHaveBeenCalledWith('consultation_1', 'tests');
  });

  it('оноогдоогүй эмч outcome бичихийг хориглоно', async () => {
    const { service, prisma, refunds } = makeHarness();

    await expect(
      service.createOutcome(
        'board_1',
        { id: 'doctor_2', role: 'doctor' },
        {
          type: 'come',
          titleMn: 'Ирэх',
          summaryMn: 'Ирж үзүүлэх боломжтой.',
          points: ['Цаг авах'],
        },
      ),
    ).rejects.toThrow(ForbiddenException);
    expect(prisma.boardOutcome.create).not.toHaveBeenCalled();
    expect(refunds.refundCareIfTravelLocked).not.toHaveBeenCalled();
  });
});
