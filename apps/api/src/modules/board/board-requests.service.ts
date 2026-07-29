import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { BoardChannel } from '@hospital/shared';
import { RedFlagGuardService } from '../../common/guards/red-flag.guard.js';
import { PrismaService } from '../../common/prisma/prisma.service.js';

@Injectable()
export class BoardRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redFlagGuard: RedFlagGuardService,
  ) {}

  async create(userId: string, input: { consultationId: string; channel?: BoardChannel; requestedSlot?: string }) {
    const subscription = await this.prisma.subscription.findFirst({
      where: {
        userId,
        consultationId: input.consultationId,
        status: 'active',
        plan: { rank: { gte: 3 } },
      },
      select: { id: true },
    });
    if (!subscription) {
      throw new ForbiddenException({
        error: { code: 'PLAN_REQUIRED', message: 'Doctor Board багц шаардлагатай.' },
      });
    }

    await this.redFlagGuard.assertNotBlocked(input.consultationId);

    return this.prisma.boardRequest.create({
      data: {
        consultationId: input.consultationId,
        channel: input.channel,
        requestedSlot: input.requestedSlot ? new Date(input.requestedSlot) : undefined,
      },
    });
  }

  async mine(userId: string) {
    return this.prisma.boardRequest.findMany({
      where: { consultation: { patient: { userId } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async one(userId: string, id: string) {
    const request = await this.prisma.boardRequest.findFirst({
      where: { id, consultation: { patient: { userId } } },
      include: { outcome: true, statusEvents: { orderBy: { createdAt: 'asc' } } },
    });
    if (!request) {
      throw new NotFoundException({ error: { code: 'NOT_FOUND', message: 'Board хүсэлт олдсонгүй.' } });
    }
    return request;
  }
}
