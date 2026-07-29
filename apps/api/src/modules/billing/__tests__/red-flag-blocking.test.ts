import { ForbiddenException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { BoardRequestsService } from '../../board/board-requests.service.js';
import { TripsService } from '../../trips/trips.service.js';
import { SubscriptionsService } from '../subscriptions.service.js';

function redFlagGuard(blocked = false) {
  return {
    assertNotBlocked: vi.fn(async () => {
      if (blocked) {
        throw new ForbiddenException({
          error: {
            code: 'FORBIDDEN',
            details: { reason: 'RED_FLAG_EMERGENCY' },
          },
        });
      }
    }),
  };
}

describe('red flag backend blocking', () => {
  it('hasRedFlag=true зөвлөгөөнд багц худалдан авахыг татгалзана', async () => {
    const guard = redFlagGuard(true);
    const prisma = {
      plan: { findFirst: vi.fn(async () => ({ id: 'care' })) },
      consultation: { findFirst: vi.fn(async () => ({ id: 'consultation_1' })) },
      subscription: { create: vi.fn() },
    };
    const service = new SubscriptionsService(prisma as any, guard as any);

    await expect(
      service.create('user_1', { planId: 'care', consultationId: 'consultation_1' }),
    ).rejects.toThrow(ForbiddenException);
    expect(prisma.subscription.create).not.toHaveBeenCalled();
  });

  it('hasRedFlag=false бол багц худалдан авахыг зөвшөөрнө', async () => {
    const guard = redFlagGuard(false);
    const prisma = {
      plan: { findFirst: vi.fn(async () => ({ id: 'care' })) },
      consultation: { findFirst: vi.fn(async () => ({ id: 'consultation_1' })) },
      subscription: { create: vi.fn(async () => ({ id: 'sub_1' })) },
    };
    const service = new SubscriptionsService(prisma as any, guard as any);

    await expect(
      service.create('user_1', { planId: 'care', consultationId: 'consultation_1' }),
    ).resolves.toMatchObject({ id: 'sub_1' });
    expect(guard.assertNotBlocked).toHaveBeenCalledWith('consultation_1');
  });

  it('consultationId байхгүй бол саадгүй өнгөрнө', async () => {
    const guard = redFlagGuard(false);
    const prisma = {
      plan: { findFirst: vi.fn(async () => ({ id: 'precheck' })) },
      subscription: { create: vi.fn(async () => ({ id: 'sub_1' })) },
    };
    const service = new SubscriptionsService(prisma as any, guard as any);

    await expect(service.create('user_1', { planId: 'precheck' })).resolves.toMatchObject({
      id: 'sub_1',
    });
    expect(guard.assertNotBlocked).toHaveBeenCalledWith(undefined);
  });

  it('Board хүсэлт үүсгэхийг татгалзана', async () => {
    const guard = redFlagGuard(true);
    const prisma = {
      subscription: { findFirst: vi.fn(async () => ({ id: 'sub_1' })) },
      boardRequest: { create: vi.fn() },
    };
    const service = new BoardRequestsService(prisma as any, guard as any);

    await expect(
      service.create('user_1', { consultationId: 'consultation_1' }),
    ).rejects.toThrow(ForbiddenException);
    expect(prisma.boardRequest.create).not.toHaveBeenCalled();
  });

  it('Аяллын төлөвлөгөө хадгалахыг татгалзана', async () => {
    const guard = redFlagGuard(true);
    const prisma = {
      tripPlan: { upsert: vi.fn() },
      subscription: { findFirst: vi.fn() },
      boardOutcome: { findFirst: vi.fn() },
    };
    const service = new TripsService(prisma as any, guard as any);

    await expect(
      service.update('user_1', 'consultation_1', { nights: 5 }),
    ).rejects.toThrow(ForbiddenException);
    expect(prisma.tripPlan.upsert).not.toHaveBeenCalled();
  });
});
