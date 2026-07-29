import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { CreatePatientInput } from '@hospital/shared';
import { PrismaService } from '../../common/prisma/prisma.service.js';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.patient.findMany({
      where: { userId, deletedAt: null },
      orderBy: [{ relation: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        relation: true,
        name: true,
        birthYear: true,
        sex: true,
        phone: true,
        createdAt: true,
      },
    });
  }

  create(userId: string, input: CreatePatientInput) {
    return this.prisma.patient.create({
      data: {
        userId,
        relation: input.relation,
        name: input.name,
        birthYear: input.birthYear,
        sex: input.sex,
        phone: input.phone,
      },
      select: {
        id: true,
        relation: true,
        name: true,
        birthYear: true,
        sex: true,
        phone: true,
      },
    });
  }

  async update(userId: string, id: string, input: Partial<CreatePatientInput>) {
    await this.assertOwner(userId, id);
    return this.prisma.patient.update({
      where: { id },
      data: {
        relation: input.relation,
        name: input.name,
        birthYear: input.birthYear,
        sex: input.sex,
        phone: input.phone,
      },
      select: {
        id: true,
        relation: true,
        name: true,
        birthYear: true,
        sex: true,
        phone: true,
      },
    });
  }

  async remove(userId: string, id: string): Promise<void> {
    await this.assertOwner(userId, id);
    await this.prisma.patient.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  private async assertOwner(userId: string, id: string): Promise<void> {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      select: { userId: true, deletedAt: true },
    });
    if (!patient || patient.deletedAt) {
      throw new NotFoundException({ error: { code: 'NOT_FOUND', message: 'Профайл олдсонгүй.' } });
    }
    if (patient.userId !== userId) {
      throw new ForbiddenException({ error: { code: 'FORBIDDEN', message: 'Профайлд хандах эрхгүй.' } });
    }
  }
}
