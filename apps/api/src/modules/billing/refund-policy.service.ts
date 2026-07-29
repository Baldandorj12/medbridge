import { Injectable } from '@nestjs/common';
import type { BoardOutcomeType } from '@hospital/shared';
import { PrismaService } from '../../common/prisma/prisma.service.js';

const REFUNDABLE_OUTCOMES = new Set<BoardOutcomeType>(['tests', 'watch', 'emergency']);

@Injectable()
export class RefundPolicyService {
  constructor(private readonly prisma: PrismaService) {}

  async refundCareIfTravelLocked(consultationId: string, outcome: BoardOutcomeType) {
    if (!REFUNDABLE_OUTCOMES.has(outcome)) {
      return { refundedSubscriptions: 0, refundedPayments: 0 };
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
      return { refundedSubscriptions: 0, refundedPayments: 0 };
    }

    return this.prisma.$transaction(async (tx) => {
      const payments = await tx.payment.updateMany({
        where: {
          subscriptionId: { in: subscriptionIds },
          status: { in: ['paid', 'pending', 'created'] },
        },
        data: { status: 'refunded', refundedAt: now },
      });
      const updatedSubscriptions = await tx.subscription.updateMany({
        where: { id: { in: subscriptionIds } },
        data: { status: 'refunded' },
      });

      return {
        refundedSubscriptions: updatedSubscriptions.count,
        refundedPayments: payments.count,
      };
    });
  }
}
