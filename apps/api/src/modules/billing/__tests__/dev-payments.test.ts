import { createHmac } from 'node:crypto';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DevPaymentsController } from '../dev-payments.controller.js';
import type { AuthenticatedUser } from '../../../common/auth/authenticated-user.js';

const USER: AuthenticatedUser = {
  id: 'u1',
  role: 'patient',
  plan: 'board',
  crossBorderConsent: false,
  sessionId: 's1',
};

function makeHarness(env: Record<string, string> = {}) {
  const config = {
    get: (key: string) => ({ PAYMENT_PROVIDER: 'mock', ...env })[key],
  };

  const prisma = {
    payment: {
      findFirst: vi.fn(async ({ where }: any) =>
        where.id === 'payment_00000000000000000' && where.userId === 'u1'
          ? { id: where.id, providerRef: 'mock_ref_1', status: 'created' }
          : null,
      ),
    },
  };

  const payments = {
    handleWebhook: vi.fn(async (rawBody: string, signature: string) => {
      const secret = 'dev_mock_webhook_secret';
      const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
      if (signature !== expected) throw new Error('гарын үсэг буруу');
      return { id: 'payment_00000000000000000', status: JSON.parse(rawBody).status };
    }),
  };

  return {
    controller: new DevPaymentsController(config as any, prisma as any, payments as any),
    payments,
    prisma,
  };
}

const VALID_ID = 'payment_00000000000000000';

describe('DevPaymentsController — хамгаалалт', () => {
  it('production орчинд татгалзана', async () => {
    const h = makeHarness({ NODE_ENV: 'production' });
    await expect(
      h.controller.simulate(USER, { paymentId: VALID_ID, outcome: 'paid' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('бодит төлбөрийн провайдертай үед татгалзана', async () => {
    const h = makeHarness({ PAYMENT_PROVIDER: 'qpay' });
    await expect(
      h.controller.simulate(USER, { paymentId: VALID_ID, outcome: 'paid' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('татгалзсан үед вэбхүүк дуудагдахгүй', async () => {
    const h = makeHarness({ NODE_ENV: 'production' });
    await h.controller
      .simulate(USER, { paymentId: VALID_ID, outcome: 'paid' })
      .catch(() => {});
    expect(h.payments.handleWebhook).not.toHaveBeenCalled();
  });
});

describe('DevPaymentsController — эзэмшлийн шалгалт', () => {
  it('өөрийн бус төлбөрийг олохгүй', async () => {
    const h = makeHarness();
    const other = { ...USER, id: 'u2' };
    await expect(
      h.controller.simulate(other, { paymentId: VALID_ID, outcome: 'paid' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('байхгүй төлбөрт 404', async () => {
    const h = makeHarness();
    await expect(
      h.controller.simulate(USER, { paymentId: 'payment_11111111111111111', outcome: 'paid' }),
    ).rejects.toThrow(NotFoundException);
  });
});

describe('DevPaymentsController — симуляц', () => {
  let h: ReturnType<typeof makeHarness>;
  beforeEach(() => {
    h = makeHarness();
  });

  it('төлбөрийг paid болгоно', async () => {
    const result = await h.controller.simulate(USER, { paymentId: VALID_ID, outcome: 'paid' });
    expect(result.simulated).toBe(true);
    expect(result.payment.status).toBe('paid');
  });

  it('failed симуляц хийж болно', async () => {
    const result = await h.controller.simulate(USER, { paymentId: VALID_ID, outcome: 'failed' });
    expect(result.payment.status).toBe('failed');
  });

  it('БОДИТ вэбхүүкийн замаар явна — гарын үсэг зөв байна', async () => {
    // Энэ бол гол баталгаа: симуляц нь төлбөрийн логикийг тойрохгүй,
    // production дээр ажиллах ижил кодыг дуудна.
    await h.controller.simulate(USER, { paymentId: VALID_ID, outcome: 'paid' });
    expect(h.payments.handleWebhook).toHaveBeenCalledOnce();

    const [rawBody, signature] = h.payments.handleWebhook.mock.calls[0]!;
    const expected = createHmac('sha256', 'dev_mock_webhook_secret')
      .update(rawBody as string)
      .digest('hex');
    expect(signature).toBe(expected);
  });

  it('вэбхүүкийн агуулгад симуляц гэж тэмдэглэгдэнэ', async () => {
    await h.controller.simulate(USER, { paymentId: VALID_ID, outcome: 'paid' });
    const [rawBody] = h.payments.handleWebhook.mock.calls[0]!;
    expect(JSON.parse(rawBody as string).simulated).toBe(true);
  });
});
