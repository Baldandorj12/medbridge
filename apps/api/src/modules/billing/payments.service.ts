import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service.js';
import { MockPaymentProvider } from './providers/mock.provider.js';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly provider: MockPaymentProvider,
  ) {}

  async create(userId: string, input: { subscriptionId: string; provider: 'qpay' | 'card' | 'bankTransfer' }, idempotencyKey?: string) {
    if (!idempotencyKey) {
      throw new BadRequestException({
        error: { code: 'VALIDATION_FAILED', message: 'Idempotency-Key шаардлагатай.' },
      });
    }

    const existing = await this.prisma.payment.findUnique({ where: { idempotencyKey } });
    if (existing) return existing;

    const subscription = await this.prisma.subscription.findFirst({
      where: { id: input.subscriptionId, userId },
      include: { plan: true },
    });
    if (!subscription) {
      throw new NotFoundException({ error: { code: 'NOT_FOUND', message: 'Subscription олдсонгүй.' } });
    }

    const payment = await this.prisma.payment.create({
      data: {
        userId,
        subscriptionId: subscription.id,
        provider: input.provider,
        amountMnt: subscription.plan.priceMnt,
        idempotencyKey,
      },
    });
    const invoice = await this.provider.createInvoice({
      paymentId: payment.id,
      amountMnt: payment.amountMnt,
    });

    return this.prisma.payment.update({
      where: { id: payment.id },
      data: { providerRef: invoice.providerRef, rawWebhook: { invoiceUrl: invoice.invoiceUrl } },
    });
  }

  async handleWebhook(rawBody: string, signature: string | undefined, payload: { providerRef: string; status: 'paid' | 'failed' }) {
    if (!this.provider.verifyWebhookSignature(rawBody, signature)) {
      throw new BadRequestException({
        error: { code: 'FORBIDDEN', message: 'Webhook гарын үсэг буруу.' },
      });
    }

    const payment = await this.prisma.payment.findFirst({
      where: { providerRef: payload.providerRef },
      include: { subscription: true },
    });
    if (!payment) {
      throw new NotFoundException({ error: { code: 'NOT_FOUND', message: 'Payment олдсонгүй.' } });
    }
    if (payment.status === 'paid') return payment;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: payload.status,
          paidAt: payload.status === 'paid' ? new Date() : null,
          rawWebhook: JSON.parse(rawBody) as any,
        },
      });
      if (payload.status === 'paid' && payment.subscriptionId) {
        await tx.subscription.update({
          where: { id: payment.subscriptionId },
          data: { status: 'active', startsAt: new Date() },
        });
      }
      return updated;
    });
  }
}
