import { describe, expect, it, vi } from 'vitest';
import { RefundPolicyService } from '../refund-policy.service.js';

function makeHarness() {
  const prisma: any = {
    subscription: {
      findMany: vi.fn(async () => [{ id: 'sub_1' }]),
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
    payment: {
      findMany: vi.fn(async () => [
        { id: 'pay_paid', providerRef: 'qpay_paid_1', amountMnt: 390000 },
      ]),
      update: vi.fn(async ({ data }: any) => ({ id: 'pay_paid', ...data })),
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
    $transaction: vi.fn(async (fn: any) => fn(prisma)),
  };
  const provider = {
    refundPayment: vi.fn(async () => ({
      providerRefundRef: 'refund_1',
      raw: { providerRefundRef: 'refund_1' },
    })),
  };
  return { service: new RefundPolicyService(prisma, provider as any), prisma, provider };
}

describe('RefundPolicyService', () => {
  it('come дүгнэлт дээр care багцыг буцаахгүй', async () => {
    const { service, prisma } = makeHarness();
    await expect(service.refundCareIfTravelLocked('consultation_1', 'come')).resolves.toEqual({
      refundedSubscriptions: 0,
      refundedPayments: 0,
      cancelledPayments: 0,
    });
    expect(prisma.subscription.findMany).not.toHaveBeenCalled();
  });

  it('tests/watch/emergency дүгнэлт дээр эхлээд provider refund амжилттай дуудсаны дараа paid payment refunded болгоно', async () => {
    const { service, prisma, provider } = makeHarness();
    await expect(service.refundCareIfTravelLocked('consultation_1', 'tests')).resolves.toEqual({
      refundedSubscriptions: 1,
      refundedPayments: 1,
      cancelledPayments: 1,
    });
    expect(prisma.subscription.findMany).toHaveBeenCalledWith({
      where: {
        consultationId: 'consultation_1',
        planId: 'care',
        status: { in: ['active', 'pendingPayment'] },
      },
      select: { id: true },
    });
    expect(provider.refundPayment).toHaveBeenCalledWith({
      paymentId: 'pay_paid',
      providerRef: 'qpay_paid_1',
      amountMnt: 390000,
      reason: 'Board outcome tests: travel locked',
    });
    expect(prisma.payment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'pay_paid' },
        data: expect.objectContaining({ status: 'refunded' }),
      }),
    );
    expect(prisma.payment.updateMany).toHaveBeenCalledWith({
      where: {
        subscriptionId: { in: ['sub_1'] },
        status: { in: ['pending', 'created'] },
      },
      data: { status: 'cancelled' },
    });
    expect(prisma.subscription.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ data: { status: 'refunded' } }),
    );
  });

  it('provider refund унавал DB-г refunded/cancelled болгохгүй', async () => {
    const { service, prisma, provider } = makeHarness();
    provider.refundPayment.mockRejectedValueOnce(new Error('provider down'));

    await expect(service.refundCareIfTravelLocked('consultation_1', 'watch')).rejects.toThrow(
      'provider down',
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(prisma.payment.update).not.toHaveBeenCalled();
    expect(prisma.payment.updateMany).not.toHaveBeenCalled();
  });
});
