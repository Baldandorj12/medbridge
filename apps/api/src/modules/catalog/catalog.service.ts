import { Injectable, NotFoundException } from '@nestjs/common';
import type { BodyRegion, HitArea } from '@hospital/shared';
import { PrismaService } from '../../common/prisma/prisma.service.js';

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async bodyRegions(view?: string): Promise<BodyRegion[]> {
    const rows = await this.prisma.bodyRegion.findMany({
      where: view ? { view } : undefined,
      orderBy: [{ sortOrder: 'asc' }, { nameMn: 'asc' }],
    });

    const byId = new Map<string, BodyRegion>();
    for (const row of rows) {
      byId.set(row.id, {
        id: row.id,
        parentId: row.parentId,
        view: row.view as BodyRegion['view'],
        nameMn: row.nameMn,
        nameCn: row.nameCn,
        nameLatin: row.nameLatin,
        a11yLabel: row.a11yLabel,
        hitArea: row.hitArea as HitArea | null,
        children: [],
      });
    }

    const roots: BodyRegion[] = [];
    for (const region of byId.values()) {
      if (region.parentId && byId.has(region.parentId)) {
        byId.get(region.parentId)?.children?.push(region);
      } else {
        roots.push(region);
      }
    }

    return roots;
  }

  async symptoms(regionId: string) {
    const exists = await this.prisma.bodyRegion.findUnique({
      where: { id: regionId },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException({
        error: { code: 'NOT_FOUND', message: 'Биеийн бүс олдсонгүй.' },
      });
    }

    return this.prisma.symptom.findMany({
      where: { regions: { some: { id: regionId } } },
      orderBy: [{ sortOrder: 'asc' }, { nameMn: 'asc' }],
      select: {
        id: true,
        nameMn: true,
        nameCn: true,
        descMn: true,
        redFlagWeight: true,
        concepts: true,
      },
    });
  }

  async plans() {
    return this.prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { rank: 'asc' },
      include: { features: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async tripOptions() {
    return this.prisma.tripOption.findMany({
      where: { isActive: true },
      orderBy: [{ kind: 'asc' }, { sortOrder: 'asc' }],
    });
  }

  async phrases(category?: string) {
    return this.prisma.phrase.findMany({
      where: category ? { category } : undefined,
      orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
    });
  }
}
