import { describe, expect, it, vi } from 'vitest';
import { RefundPolicyService } from '../refund-policy.service.js';

function makeHarness() {
  const prisma: any = {
    subscription: {
      findMany: vi.fn(async () => [{ id: 'sub_1' }]),
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
    payment: {
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
    $transaction: vi.fn(async (fn: any) => fn(prisma)),
  };
  return { service: new RefundPolicyService(prisma), prisma };
}

describe('RefundPolicyService', () => {
  it('come дүгнэлт дээр care багцыг буцаахгүй', async () => {
    const { service, prisma } = makeHarness();
    await expect(service.refundCareIfTravelLocked('consultation_1', 'come')).resolves.toEqual({
      refundedSubscriptions: 0,
      refundedPayments: 0,
    });
    expect(prisma.subscription.findMany).not.toHaveBeenCalled();
  });

  it('tests/watch/emergency дүгнэлт дээр active care төлбөрийг refunded болгоно', async () => {
    const { service, prisma } = makeHarness();
    await expect(service.refundCareIfTravelLocked('consultation_1', 'tests')).resolves.toEqual({
      refundedSubscriptions: 1,
      refundedPayments: 1,
    });
    expect(prisma.subscription.findMany).toHaveBeenCalledWith({
      where: {
        consultationId: 'consultation_1',
        planId: 'care',
        status: { in: ['active', 'pendingPayment'] },
      },
      select: { id: true },
    });
    expect(prisma.payment.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'refunded' }) }),
    );
    expect(prisma.subscription.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ data: { status: 'refunded' } }),
    );
  });
});
