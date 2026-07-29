import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { PlanId } from '@hospital/shared';
import { RedFlagGuardService } from '../../common/guards/red-flag.guard.js';
import { PrismaService } from '../../common/prisma/prisma.service.js';

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redFlagGuard: RedFlagGuardService,
  ) {}

  async create(userId: string, input: { planId: PlanId; consultationId?: string }) {
    const plan = await this.prisma.plan.findFirst({
      where: { id: input.planId, isActive: true },
      select: { id: true },
    });
    if (!plan) {
      throw new NotFoundException({ error: { code: 'NOT_FOUND', message: 'Багц олдсонгүй.' } });
    }

    if (input.consultationId) {
      const allowed = await this.prisma.consultation.findFirst({
        where: { id: input.consultationId, patient: { userId } },
        select: { id: true },
      });
      if (!allowed) {
        throw new ForbiddenException({
          error: { code: 'FORBIDDEN', message: 'Энэ зөвлөгөөнд багц холбох эрхгүй.' },
        });
      }
    }

    await this.redFlagGuard.assertNotBlocked(input.consultationId);

    return this.prisma.subscription.create({
      data: {
        userId,
        planId: input.planId,
        consultationId: input.consultationId,
        status: 'pendingPayment',
      },
    });
  }
}
