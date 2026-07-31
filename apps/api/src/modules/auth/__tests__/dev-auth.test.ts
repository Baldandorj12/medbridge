import { ForbiddenException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DevAuthController } from '../dev-auth.controller.js';

function makeHarness(env: Record<string, string> = {}) {
  const config = { get: (key: string) => ({ SMS_PROVIDER: 'mock', ...env })[key] };

  const users: any[] = [];
  const prisma = {
    user: {
      upsert: vi.fn(async ({ where, create, update }: any) => {
        const existing = users.find((u) => u.phone === where.phone);
        if (existing) {
          Object.assign(existing, update);
          return existing;
        }
        const row = { id: `u${users.length + 1}`, disabledAt: null, ...create };
        users.push(row);
        return row;
      }),
    },
    consultation: { findMany: vi.fn(async () => []), updateMany: vi.fn(async () => ({ count: 0 })) },
    patient: { findFirst: vi.fn(async () => null), create: vi.fn(async () => ({ id: 'p1' })) },
  };

  const sessions = {
    issue: vi.fn(async (userId: string) => ({
      accessToken: `access_${userId}`,
      refreshToken: `refresh_${userId}`,
      expiresInSec: 900,
    })),
  };

  return {
    controller: new DevAuthController(config as any, prisma as any, sessions as any),
    users,
    sessions,
    prisma,
  };
}

const REQ = { headers: {}, ip: '127.0.0.1' } as any;

describe('DevAuthController — хамгаалалт', () => {
  it('production орчинд татгалзана', async () => {
    const h = makeHarness({ NODE_ENV: 'production' });
    await expect(h.controller.login({ role: 'admin' } as any, REQ)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('бодит SMS провайдертай үед татгалзана', async () => {
    const h = makeHarness({ SMS_PROVIDER: 'messagepro' });
    await expect(h.controller.login({ role: 'patient' } as any, REQ)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('татгалзсан үед токен олгогдохгүй', async () => {
    const h = makeHarness({ NODE_ENV: 'production' });
    await h.controller.login({ role: 'admin' } as any, REQ).catch(() => {});
    expect(h.sessions.issue).not.toHaveBeenCalled();
  });
});

describe('DevAuthController — нэвтрэлт', () => {
  let h: ReturnType<typeof makeHarness>;
  beforeEach(() => {
    h = makeHarness();
  });

  it('токен олгоно', async () => {
    const result = await h.controller.login({ role: 'patient' } as any, REQ);
    expect(result.accessToken).toBeTruthy();
    expect(result.devMode).toBe(true);
  });

  it('үүрэг тус бүрд өөр данс үүснэ', async () => {
    await h.controller.login({ role: 'patient' } as any, REQ);
    await h.controller.login({ role: 'coordinator' } as any, REQ);
    await h.controller.login({ role: 'doctor' } as any, REQ);
    expect(new Set(h.users.map((u) => u.phone)).size).toBe(3);
  });

  it('ижил үүргээр дахин нэвтрэхэд ижил данс', async () => {
    const first = await h.controller.login({ role: 'admin' } as any, REQ);
    const second = await h.controller.login({ role: 'admin' } as any, REQ);
    expect(first.user.id).toBe(second.user.id);
    expect(h.users).toHaveLength(1);
  });

  it('сонгосон үүрэг тохирно', async () => {
    const result = await h.controller.login({ role: 'coordinator' } as any, REQ);
    expect(result.user.role).toBe('coordinator');
  });

  it('ЖИНХЭНЭ сессийн үйлчилгээгээр токен олгоно', async () => {
    // Симуляц нь сессийн логикийг тойрохгүй — ротаци, хулгайлалт
    // илрүүлэх бүх хамгаалалт хэвээр ажиллана.
    await h.controller.login({ role: 'patient' } as any, REQ);
    expect(h.sessions.issue).toHaveBeenCalledOnce();
  });

  it('идэвхгүй дансыг татгалзана', async () => {
    h.prisma.user.upsert = vi.fn(async () => ({
      id: 'u1',
      phone: '+97699000001',
      role: 'patient',
      disabledAt: new Date(),
    })) as any;
    await expect(h.controller.login({ role: 'patient' } as any, REQ)).rejects.toThrow(
      ForbiddenException,
    );
  });
});
