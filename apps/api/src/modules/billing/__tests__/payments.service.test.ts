import { createHmac } from 'node:crypto';
import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { PaymentsService } from '../payments.service.js';

function makeHarness() {
  const payment = {
    id: 'pay_1',
    userId: 'user_1',
    subscriptionId: 'sub_1',
    provider: 'qpay',
    amountMnt: 180000,
    idempotencyKey: 'idem_1',
    providerRef: 'mock_pay_1',
    status: 'created',
  };
  const prisma: any = {
    payment: {
      findUnique: vi.fn(async () => null),
      findFirst: vi.fn(async () => ({ ...payment, subscription: { id: 'sub_1' } })),
      create: vi.fn(async () => payment),
      update: vi.fn(async ({ data }: any) => ({ ...payment, ...data })),
    },
    subscription: {
      findFirst: vi.fn(async () => ({ id: 'sub_1', userId: 'user_1', plan: { priceMnt: 180000 } })),
      update: vi.fn(),
    },
    $transaction: vi.fn(async (fn: any) => fn(prisma)),
  };
  const provider = {
    createInvoice: vi.fn(async () => ({ providerRef: 'mock_pay_1', invoiceUrl: 'mock://pay/pay_1' })),
    verifyWebhookSignature: vi.fn((raw: string, sig?: string) => {
      const expected = createHmac('sha256', 'secret').update(raw).digest('hex');
      return sig === expected;
    }),
  };
  return { service: new PaymentsService(prisma, provider as any), prisma, provider };
}

describe('PaymentsService', () => {
  it('Idempotency-Key байхгүй бол төлбөр үүсгэхгүй', async () => {
    const h = makeHarness();
    await expect(h.service.create('user_1', { subscriptionId: 'sub_1', provider: 'qpay' })).rejects.toThrow(BadRequestException);
    expect(h.prisma.payment.create).not.toHaveBeenCalled();
  });

  it('ижил Idempotency-Key дээр байгаа payment-ийг буцаана', async () => {
    const h = makeHarness();
    h.prisma.payment.findUnique.mockResolvedValueOnce({ id: 'pay_existing' });
    await expect(h.service.create('user_1', { subscriptionId: 'sub_1', provider: 'qpay' }, 'idem_1')).resolves.toMatchObject({ id: 'pay_existing' });
    expect(h.prisma.payment.create).not.toHaveBeenCalled();
  });

  it('webhook гарын үсэг буруу бол эрх нээхгүй', async () => {
    const h = makeHarness();
    await expect(h.service.handleWebhook('{"providerRef":"mock_pay_1","status":"paid"}', 'bad', { providerRef: 'mock_pay_1', status: 'paid' })).rejects.toThrow(BadRequestException);
    expect(h.prisma.subscription.update).not.toHaveBeenCalled();
  });

  it('paid webhook ирсний дараа subscription active болно', async () => {
    const h = makeHarness();
    const raw = '{"providerRef":"mock_pay_1","status":"paid"}';
    const sig = createHmac('sha256', 'secret').update(raw).digest('hex');
    await h.service.handleWebhook(raw, sig, { providerRef: 'mock_pay_1', status: 'paid' });
    expect(h.prisma.subscription.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: 'active' }) }));
  });
});
