import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { computeBudget, isTripUnlocked } from '@hospital/domain';
import type { TripSelections } from '@hospital/shared';
import { RedFlagGuardService } from '../../common/guards/red-flag.guard.js';
import { PrismaService } from '../../common/prisma/prisma.service.js';

@Injectable()
export class TripsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redFlagGuard: RedFlagGuardService,
  ) {}

  async get(userId: string, consultationId: string) {
    await this.redFlagGuard.assertNotBlocked(consultationId);
    await this.assertUnlocked(userId, consultationId);
    return this.prisma.tripPlan.upsert({
      where: { consultationId },
      create: { consultationId, unlockedAt: new Date() },
      update: {},
      include: { selections: { include: { option: true } } },
    });
  }

  async update(userId: string, consultationId: string, input: { arrivalDate?: string; nights?: number; selections?: Array<{ kind: keyof TripSelections; optionId: string }>; visaChecklist?: boolean[] }) {
    await this.redFlagGuard.assertNotBlocked(consultationId);
    await this.assertUnlocked(userId, consultationId);
    const plan = await this.prisma.tripPlan.upsert({
      where: { consultationId },
      create: {
        consultationId,
        unlockedAt: new Date(),
        arrivalDate: input.arrivalDate ? new Date(input.arrivalDate) : undefined,
        nights: input.nights ?? 4,
        visaChecklist: input.visaChecklist,
      },
      update: {
        arrivalDate: input.arrivalDate ? new Date(input.arrivalDate) : undefined,
        nights: input.nights,
        visaChecklist: input.visaChecklist,
      },
    });
    if (input.selections) {
      for (const selection of input.selections) {
        const option = await this.prisma.tripOption.findUnique({ where: { id: selection.optionId } });
        if (!option) throw new NotFoundException({ error: { code: 'NOT_FOUND', message: 'Аяллын сонголт олдсонгүй.' } });
        await this.prisma.tripSelection.upsert({
          where: { tripPlanId_kind: { tripPlanId: plan.id, kind: selection.kind } },
          create: { tripPlanId: plan.id, kind: selection.kind, optionId: option.id, priceMnt: option.priceMnt },
          update: { optionId: option.id, priceMnt: option.priceMnt },
        });
      }
    }
    return this.get(userId, consultationId);
  }

  async budget(userId: string, consultationId: string) {
    await this.assertUnlocked(userId, consultationId);
    const [trip, subscription, options, recommendation] = await Promise.all([
      this.prisma.tripPlan.findUnique({ where: { consultationId }, include: { selections: true } }),
      this.prisma.subscription.findFirst({ where: { userId, consultationId, status: 'active' }, include: { plan: true }, orderBy: { createdAt: 'desc' } }),
      this.prisma.tripOption.findMany({ where: { isActive: true } }),
      this.prisma.hospitalRecommendation.findFirst({ where: { consultationId }, include: { hospital: true }, orderBy: { rank: 'asc' } }),
    ]);
    const selections = Object.fromEntries((trip?.selections ?? []).map((s) => [s.kind, s.optionId])) as TripSelections;
    return computeBudget({
      plan: subscription?.planId ?? null,
      planPriceMnt: subscription?.plan.priceMnt ?? 0,
      planLabelMn: subscription?.plan.nameMn ?? 'Багц',
      nights: trip?.nights ?? 4,
      selections,
      options,
      hospital: recommendation?.hospital ?? null,
      fxRate: Number(process.env.CNY_TO_MNT_RATE ?? 490),
      fxAsOf: new Date().toISOString(),
    });
  }

  private async assertUnlocked(userId: string, consultationId: string) {
    const subscription = await this.prisma.subscription.findFirst({
      where: { userId, consultationId, status: 'active' },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });
    const outcome = await this.prisma.boardOutcome.findFirst({
      where: { boardRequest: { consultationId } },
      select: { type: true },
    });
    if (!isTripUnlocked({ plan: subscription?.planId ?? null, boardOutcome: outcome?.type ?? null })) {
      throw new ForbiddenException({
        error: {
          code: 'TRIP_LOCKED',
          message: outcome && outcome.type !== 'come'
            ? 'Эмчийн дүгнэлтээр одоогоор ирэх шаардлагагүй байна.'
            : 'Аяллын төлөвлөлтөд Care багц болон ирэх дүгнэлт шаардлагатай.',
        },
      });
    }
  }
}
