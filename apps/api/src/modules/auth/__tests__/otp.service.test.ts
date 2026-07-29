import { createHash } from 'node:crypto';
import { BadRequestException, HttpException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OtpService } from '../otp.service.js';
import type { ISmsProvider } from '../sms/sms.provider.js';

/** Санах ойн OtpChallenge хүснэгт — Prisma-г орлоно. */
interface Challenge {
  id: string;
  phone: string;
  codeHash: string;
  attempts: number;
  consumedAt: Date | null;
  expiresAt: Date;
  createdAt: Date;
}

function makeHarness(options: { smsFails?: boolean } = {}) {
  const rows: Challenge[] = [];
  let nextId = 1;

  const matches = (row: Challenge, where: Record<string, any>): boolean => {
    if (where.phone && row.phone !== where.phone) return false;
    if (where.consumedAt === null && row.consumedAt !== null) return false;
    if (where.expiresAt?.gt && row.expiresAt <= where.expiresAt.gt) return false;
    if (where.createdAt?.gt && row.createdAt <= where.createdAt.gt) return false;
    if (where.id && row.id !== where.id) return false;
    return true;
  };

  const prisma = {
    otpChallenge: {
      create: vi.fn(async ({ data }: any) => {
        const row: Challenge = {
          id: String(nextId++),
          phone: data.phone,
          codeHash: data.codeHash,
          attempts: 0,
          consumedAt: null,
          expiresAt: data.expiresAt,
          createdAt: new Date(),
        };
        rows.push(row);
        return row;
      }),
      findFirst: vi.fn(async ({ where }: any) => {
        const found = rows.filter((row) => matches(row, where));
        found.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return found[0] ?? null;
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const row = rows.find((r) => r.id === where.id)!;
        if (data.consumedAt) row.consumedAt = data.consumedAt;
        if (data.attempts?.increment) row.attempts += data.attempts.increment;
        return row;
      }),
      updateMany: vi.fn(async ({ where, data }: any) => {
        let count = 0;
        for (const row of rows.filter((r) => matches(r, where))) {
          if (data.consumedAt) row.consumedAt = data.consumedAt;
          count++;
        }
        return { count };
      }),
    },
  };

  const sent: string[] = [];
  const sms: ISmsProvider = {
    send: vi.fn(async (_phone: string, message: string) => {
      if (options.smsFails) throw new Error('gateway доголдол');
      sent.push(message);
    }),
  };

  const service = new OtpService(prisma as any, sms);

  return {
    service,
    rows,
    sent,
    /** Илгээсэн мессежээс кодыг гаргаж авна */
    lastCode: () => /\d{4}/.exec(sent[sent.length - 1] ?? '')?.[0] ?? '',
    /** Хүлээх хугацааг тойрохын тулд бүртгэлийн цагийг ухраана */
    rewind: (ms: number) => {
      for (const row of rows) row.createdAt = new Date(row.createdAt.getTime() - ms);
    },
  };
}

const PHONE = '+97699112233';

describe('OtpService — код үүсгэх', () => {
  let h: ReturnType<typeof makeHarness>;
  beforeEach(() => {
    h = makeHarness();
  });

  it('код илгээж хугацааг буцаана', async () => {
    const result = await h.service.request(PHONE);
    expect(result.expiresInSec).toBe(300);
    expect(h.sent).toHaveLength(1);
  });

  it('код нь 4 оронтой', async () => {
    await h.service.request(PHONE);
    expect(h.lastCode()).toMatch(/^\d{4}$/);
  });

  it('код ЗАДГАЙ хадгалагдахгүй — зөвхөн хэш', async () => {
    await h.service.request(PHONE);
    const code = h.lastCode();
    expect(h.rows[0]!.codeHash).not.toBe(code);
    expect(h.rows[0]!.codeHash).toBe(createHash('sha256').update(code).digest('hex'));
  });

  it('шинэ код авахад хуучин нь хүчингүй болно', async () => {
    await h.service.request(PHONE);
    const first = h.rows[0]!;
    h.rewind(61_000);
    await h.service.request(PHONE);

    expect(first.consumedAt).not.toBeNull();
    expect(h.rows[1]!.consumedAt).toBeNull();
  });
});

describe('OtpService — давтамжийн хязгаар', () => {
  let h: ReturnType<typeof makeHarness>;
  beforeEach(() => {
    h = makeHarness();
  });

  it('60 секундийн дотор дахин код авахыг татгалзана', async () => {
    await h.service.request(PHONE);
    await expect(h.service.request(PHONE)).rejects.toThrow(HttpException);
  });

  it('хэдэн секунд хүлээхийг мэдээлнэ', async () => {
    await h.service.request(PHONE);
    try {
      await h.service.request(PHONE);
      expect.unreachable();
    } catch (error) {
      const body = (error as HttpException).getResponse() as any;
      expect(body.error.code).toBe('RATE_LIMITED');
      expect(body.error.details.retryAfterSec).toBeGreaterThan(0);
      expect(body.error.details.retryAfterSec).toBeLessThanOrEqual(60);
    }
  });

  it('60 секунд өнгөрсний дараа зөвшөөрнө', async () => {
    await h.service.request(PHONE);
    h.rewind(61_000);
    await expect(h.service.request(PHONE)).resolves.toBeDefined();
  });

  it('өөр дугаар хязгаарлагдахгүй', async () => {
    await h.service.request(PHONE);
    await expect(h.service.request('+97699445566')).resolves.toBeDefined();
  });
});

describe('OtpService — шалгах', () => {
  let h: ReturnType<typeof makeHarness>;
  beforeEach(() => {
    h = makeHarness();
  });

  it('зөв код амжилттай', async () => {
    await h.service.request(PHONE);
    expect(await h.service.verify(PHONE, h.lastCode())).toBe(true);
  });

  it('буруу код амжилтгүй', async () => {
    await h.service.request(PHONE);
    const wrong = h.lastCode() === '0000' ? '1111' : '0000';
    expect(await h.service.verify(PHONE, wrong)).toBe(false);
  });

  it('амжилттай шалгасан код дахин ажиллахгүй', async () => {
    await h.service.request(PHONE);
    const code = h.lastCode();
    expect(await h.service.verify(PHONE, code)).toBe(true);
    await expect(h.service.verify(PHONE, code)).rejects.toThrow(BadRequestException);
  });

  it('хугацаа дууссан код ажиллахгүй', async () => {
    await h.service.request(PHONE);
    h.rows[0]!.expiresAt = new Date(Date.now() - 1000);
    await expect(h.service.verify(PHONE, h.lastCode())).rejects.toThrow(BadRequestException);
  });

  it('код авалгүй шалгахыг татгалзана', async () => {
    await expect(h.service.verify(PHONE, '1234')).rejects.toThrow(BadRequestException);
  });

  it('өөр дугаарын кодоор нэвтэрч болохгүй', async () => {
    await h.service.request(PHONE);
    await expect(h.service.verify('+97699445566', h.lastCode())).rejects.toThrow(
      BadRequestException,
    );
  });
});

describe('OtpService — brute force хамгаалалт', () => {
  let h: ReturnType<typeof makeHarness>;
  beforeEach(() => {
    h = makeHarness();
  });

  it('буруу оролдлого тоологдоно', async () => {
    await h.service.request(PHONE);
    const wrong = h.lastCode() === '0000' ? '1111' : '0000';

    await h.service.verify(PHONE, wrong);
    await h.service.verify(PHONE, wrong);
    expect(h.rows[0]!.attempts).toBe(2);
  });

  it('5 удаа буруу оруулбал код шатна', async () => {
    await h.service.request(PHONE);
    const code = h.lastCode();
    const wrong = code === '0000' ? '1111' : '0000';

    for (let i = 0; i < 5; i++) await h.service.verify(PHONE, wrong);

    // 6 дахь удаад — зөв код байсан ч татгалзана
    await expect(h.service.verify(PHONE, code)).rejects.toThrow(BadRequestException);
    expect(h.rows[0]!.consumedAt).not.toBeNull();
  });

  it('хязгаарт хүрэхээс өмнө зөв код ажиллана', async () => {
    await h.service.request(PHONE);
    const code = h.lastCode();
    const wrong = code === '0000' ? '1111' : '0000';

    for (let i = 0; i < 4; i++) await h.service.verify(PHONE, wrong);
    expect(await h.service.verify(PHONE, code)).toBe(true);
  });
});

describe('OtpService — SMS алдаа', () => {
  it('SMS унавал 503 буцаана', async () => {
    const h = makeHarness({ smsFails: true });
    await expect(h.service.request(PHONE)).rejects.toThrow(HttpException);
  });
});
