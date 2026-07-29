import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { PatientsService } from '../patients.service.js';

function makeService(patient: { userId: string; deletedAt: Date | null } | null = { userId: 'u1', deletedAt: null }) {
  const prisma = {
    patient: {
      findMany: vi.fn(async () => []),
      create: vi.fn(async ({ data }: any) => ({ id: 'p1', ...data })),
      findUnique: vi.fn(async () => patient),
      update: vi.fn(async ({ data }: any) => ({ id: 'p1', ...data })),
    },
  };
  return { prisma, service: new PatientsService(prisma as any) };
}

describe('PatientsService', () => {
  it('өөрийн хэрэглэгчийн profile үүсгэнэ', async () => {
    const h = makeService();
    await h.service.create('u1', { relation: 'parent', name: 'Ээж' });
    expect(h.prisma.patient.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ userId: 'u1', name: 'Ээж' }) }),
    );
  });

  it('өөр хүний profile засахыг хориглоно', async () => {
    const h = makeService({ userId: 'u2', deletedAt: null });
    await expect(h.service.update('u1', 'p1', { name: 'Test' })).rejects.toThrow(ForbiddenException);
    expect(h.prisma.patient.update).not.toHaveBeenCalled();
  });

  it('deleted profile дээр 404 өгнө', async () => {
    const h = makeService({ userId: 'u1', deletedAt: new Date() });
    await expect(h.service.remove('u1', 'p1')).rejects.toThrow(NotFoundException);
  });
});
