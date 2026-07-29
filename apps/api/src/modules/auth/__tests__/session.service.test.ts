import { createHash } from 'node:crypto';
import { UnauthorizedException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SessionService } from '../session.service.js';

interface Session {
  id: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
}

const CONFIG: Record<string, string> = {
  JWT_ACCESS_SECRET: 'a'.repeat(48),
  JWT_ACCESS_TTL: '15m',
  JWT_REFRESH_TTL: '30d',
};

function makeHarness() {
  const sessions: Session[] = [];
  let nextId = 1;

  const prisma = {
    session: {
      create: vi.fn(async ({ data }: any) => {
        const row: Session = {
          id: `s${nextId++}`,
          userId: data.userId,
          refreshTokenHash: data.refreshTokenHash,
          expiresAt: data.expiresAt,
          revokedAt: null,
        };
        sessions.push(row);
        return row;
      }),
      findUnique: vi.fn(async ({ where }: any) => {
        if (where.id) return sessions.find((s) => s.id === where.id) ?? null;
        return sessions.find((s) => s.refreshTokenHash === where.refreshTokenHash) ?? null;
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const row = sessions.find((s) => s.id === where.id)!;
        Object.assign(row, data);
        return row;
      }),
      updateMany: vi.fn(async ({ where, data }: any) => {
        let count = 0;
        for (const row of sessions) {
          if (where.userId && row.userId !== where.userId) continue;
          if (where.id && row.id !== where.id) continue;
          if (where.revokedAt === null && row.revokedAt !== null) continue;
          Object.assign(row, data);
          count++;
        }
        return { count };
      }),
    },
    user: {
      findUniqueOrThrow: vi.fn(async () => ({
        role: 'patient',
        crossBorderConsentAt: null,
        subscriptions: [{ planId: 'board' }],
      })),
    },
  };

  const jwt = {
    signAsync: vi.fn(async (payload: any) => `signed.${JSON.stringify(payload)}`),
    verifyAsync: vi.fn(async (token: string) => {
      if (!token.startsWith('signed.')) throw new Error('invalid');
      return JSON.parse(token.slice('signed.'.length));
    }),
  };

  const config = {
    get: (key: string) => CONFIG[key],
    getOrThrow: (key: string) => {
      const value = CONFIG[key];
      if (!value) throw new Error(`${key} байхгүй`);
      return value;
    },
  };

  return {
    service: new SessionService(prisma as any, jwt as any, config as any),
    sessions,
    hash: (token: string) => createHash('sha256').update(token).digest('hex'),
  };
}

describe('SessionService — токен олгох', () => {
  let h: ReturnType<typeof makeHarness>;
  beforeEach(() => {
    h = makeHarness();
  });

  it('access ба refresh хос буцаана', async () => {
    const pair = await h.service.issue('u1');
    expect(pair.accessToken).toBeTruthy();
    expect(pair.refreshToken).toBeTruthy();
    expect(pair.expiresInSec).toBe(900);
  });

  it('refresh токен ЗАДГАЙ хадгалагдахгүй — зөвхөн хэш', async () => {
    const pair = await h.service.issue('u1');
    expect(h.sessions[0]!.refreshTokenHash).not.toBe(pair.refreshToken);
    expect(h.sessions[0]!.refreshTokenHash).toBe(h.hash(pair.refreshToken));
  });

  it('токен бүр давтагдашгүй', async () => {
    const a = await h.service.issue('u1');
    const b = await h.service.issue('u1');
    expect(a.refreshToken).not.toBe(b.refreshToken);
  });

  it('access токенд идэвхтэй багц орно', async () => {
    const pair = await h.service.issue('u1');
    expect(pair.accessToken).toContain('"plan":"board"');
  });
});

describe('SessionService — ротаци', () => {
  let h: ReturnType<typeof makeHarness>;
  beforeEach(() => {
    h = makeHarness();
  });

  it('шинэ хос олгож хуучныг цуцална', async () => {
    const first = await h.service.issue('u1');
    const second = await h.service.rotate(first.refreshToken);

    expect(second.refreshToken).not.toBe(first.refreshToken);
    expect(h.sessions[0]!.revokedAt).not.toBeNull();
    expect(h.sessions[1]!.revokedAt).toBeNull();
  });

  it('танигдахгүй токеныг татгалзана', async () => {
    await expect(h.service.rotate('хуурамч-токен')).rejects.toThrow(UnauthorizedException);
  });

  it('хугацаа дууссан токеныг татгалзана', async () => {
    const pair = await h.service.issue('u1');
    h.sessions[0]!.expiresAt = new Date(Date.now() - 1000);
    await expect(h.service.rotate(pair.refreshToken)).rejects.toThrow(UnauthorizedException);
  });
});

describe('SessionService — токен хулгайлалт илрүүлэх', () => {
  let h: ReturnType<typeof makeHarness>;
  beforeEach(() => {
    h = makeHarness();
  });

  it('цуцлагдсан refresh дахин ирвэл БҮХ сессийг цуцална', async () => {
    const first = await h.service.issue('u1');
    await h.service.rotate(first.refreshToken); // хууль ёсны ротаци

    // Халдагч хуучин токеныг дахин ашиглав
    await expect(h.service.rotate(first.refreshToken)).rejects.toThrow(UnauthorizedException);

    // Хоёулаа гарсан байх ёстой
    expect(h.sessions.every((s) => s.revokedAt !== null)).toBe(true);
  });

  it('өөр хэрэглэгчийн сесс хөндөгдөхгүй', async () => {
    const victim = await h.service.issue('u1');
    await h.service.issue('u2');
    await h.service.rotate(victim.refreshToken);
    await h.service.rotate(victim.refreshToken).catch(() => {});

    const other = h.sessions.find((s) => s.userId === 'u2')!;
    expect(other.revokedAt).toBeNull();
  });
});

describe('SessionService — access токен шалгах', () => {
  let h: ReturnType<typeof makeHarness>;
  beforeEach(() => {
    h = makeHarness();
  });

  it('хүчинтэй токеныг хүлээн авна', async () => {
    const pair = await h.service.issue('u1');
    const payload = await h.service.verifyAccessToken(pair.accessToken);
    expect(payload.sub).toBe('u1');
    expect(payload.plan).toBe('board');
  });

  it('гарын үсэг буруу токеныг татгалзана', async () => {
    await expect(h.service.verifyAccessToken('хуурамч')).rejects.toThrow(UnauthorizedException);
  });

  it('ГАРЫН ҮСЭГ ЗӨВ ч сесс цуцлагдсан бол татгалзана', async () => {
    const pair = await h.service.issue('u1');
    await h.service.revoke('s1');

    // Энэ бол гол баталгаа: JWT хүчинтэй хэвээр ч DB шалгалт хаана.
    await expect(h.service.verifyAccessToken(pair.accessToken)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('logout хийсний дараа токен ажиллахгүй', async () => {
    const pair = await h.service.issue('u1');
    await h.service.revokeAll('u1');
    await expect(h.service.verifyAccessToken(pair.accessToken)).rejects.toThrow(
      UnauthorizedException,
    );
  });
});

describe('SessionService — хугацааны формат', () => {
  it('буруу форматыг эрт илрүүлнэ', () => {
    const bad: Record<string, string> = { ...CONFIG, JWT_REFRESH_TTL: '30 хоног' };
    expect(
      () =>
        new SessionService(
          {} as any,
          {} as any,
          { get: (k: string) => bad[k], getOrThrow: (k: string) => bad[k] } as any,
        ),
    ).toThrow(/Хугацааны формат/);
  });
});
