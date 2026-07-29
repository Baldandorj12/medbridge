import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { BoardOutcomeType } from '@hospital/shared';
import { PrismaService } from '../../common/prisma/prisma.service.js';
import { MockPaymentProvider } from './providers/mock.provider.js';

const REFUNDABLE_OUTCOMES = new Set<BoardOutcomeType>(['tests', 'watch', 'emergency']);

@Injectable()
export class RefundPolicyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly paymentProvider: MockPaymentProvider,
  ) {}

  async refundCareIfTravelLocked(consultationId: string, outcome: BoardOutcomeType) {
    if (!REFUNDABLE_OUTCOMES.has(outcome)) {
      return { refundedSubscriptions: 0, refundedPayments: 0, cancelledPayments: 0 };
    }

    const now = new Date();
    const subscriptions = await this.prisma.subscription.findMany({
      where: {
        consultationId,
        planId: 'care',
        status: { in: ['active', 'pendingPayment'] },
      },
      select: { id: true },
    });
    const subscriptionIds = subscriptions.map((subscription) => subscription.id);
    if (subscriptionIds.length === 0) {
      return { refundedSubscriptions: 0, refundedPayments: 0, cancelledPayments: 0 };
    }

    const paidPayments = await this.prisma.payment.findMany({
      where: {
        subscriptionId: { in: subscriptionIds },
        status: 'paid',
        refundedAt: null,
      },
      select: { id: true, providerRef: true, amountMnt: true },
    });

    const providerRefunds: Array<{
      paymentId: string;
      refund: { providerRefundRef: string; raw?: Record<string, unknown> };
    }> = [];
    for (const payment of paidPayments) {
      if (!payment.providerRef) {
        throw new Error(`Paid payment providerRef-гүй байна: ${payment.id}`);
      }
      providerRefunds.push({
        paymentId: payment.id,
        refund: await this.paymentProvider.refundPayment({
          paymentId: payment.id,
          providerRef: payment.providerRef,
          amountMnt: payment.amountMnt,
          reason: `Board outcome ${outcome}: travel locked`,
        }),
      });
    }

    return this.prisma.$transaction(async (tx) => {
      let refundedPayments = 0;
      for (const item of providerRefunds) {
        await tx.payment.update({
          where: { id: item.paymentId },
          data: {
            status: 'refunded',
            refundedAt: now,
            rawWebhook: (item.refund.raw ?? {
              providerRefundRef: item.refund.providerRefundRef,
            }) as Prisma.InputJsonValue,
          },
        });
        refundedPayments++;
      }

      const cancelledPayments = await tx.payment.updateMany({
        where: {
          subscriptionId: { in: subscriptionIds },
          status: { in: ['pending', 'created'] },
        },
        data: { status: 'cancelled' },
      });
      const updatedSubscriptions = await tx.subscription.updateMany({
        where: { id: { in: subscriptionIds } },
        data: { status: 'refunded' },
      });

      return {
        refundedSubscriptions: updatedSubscriptions.count,
        refundedPayments,
        cancelledPayments: cancelledPayments.count,
      };
    });
  }
}
