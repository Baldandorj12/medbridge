import { createHmac, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { IPaymentProvider, PaymentInvoice } from './payment.provider.js';

@Injectable()
export class MockPaymentProvider implements IPaymentProvider {
  constructor(private readonly config: ConfigService) {}

  async createInvoice(input: { paymentId: string; amountMnt: number }): Promise<PaymentInvoice> {
    return {
      providerRef: `mock_${input.paymentId}`,
      invoiceUrl: `mock://pay/${input.paymentId}?amount=${input.amountMnt}`,
    };
  }

  verifyWebhookSignature(rawBody: string, signature: string | undefined): boolean {
    if (!signature) return false;
    const secret = this.config.get<string>('QPAY_WEBHOOK_SECRET') || 'dev_mock_webhook_secret';
    const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  }
}
