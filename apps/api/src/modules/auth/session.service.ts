import { createHash, randomBytes } from 'node:crypto';
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { PlanId, Role } from '@hospital/shared';
import { PrismaService } from '../../common/prisma/prisma.service.js';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  СЕСС — access + refresh токен
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  • Access token: 15 минут, JWT, серверт хадгалагдахгүй
 *  • Refresh token: 30 хоног, санамсаргүй 32 байт, DB-д ЗӨВХӨН ХЭШ хадгална
 *  • РОТАЦИ: refresh ашиглах бүрд шинэ хос гарч, хуучин нь цуцлагдана
 *  • ДАХИН АШИГЛАЛТ ИЛРҮҮЛЭХ: цуцлагдсан refresh дахин ирвэл токен хулгайлагдсан
 *    гэж үзэж тухайн хэрэглэгчийн БҮХ сессийг цуцална
 *
 *  Сүүлийн заалт нь чухал: халдагч refresh хулгайлаад ашиглавал жинхэнэ
 *  хэрэглэгч дараагийн удаа сэргээхэд илэрч, хоёуланг нь гаргана. Ингэснээр
 *  хулгай удаан хугацаанд илрэлгүй үргэлжлэхгүй.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresInSec: number;
}

export interface AccessTokenPayload {
  sub: string;
  role: Role;
  plan: PlanId | null;
  consent: boolean;
  sid: string;
}

const REFRESH_BYTES = 32;

@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);
  private readonly refreshTtlMs: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {
    this.refreshTtlMs = this.parseDuration(this.config.get('JWT_REFRESH_TTL') ?? '30d');
  }

  async issue(
    userId: string,
    context: { userAgent?: string; ip?: string } = {},
  ): Promise<TokenPair> {
    const refreshToken = randomBytes(REFRESH_BYTES).toString('base64url');

    const session = await this.prisma.session.create({
      data: {
        userId,
        refreshTokenHash: this.hash(refreshToken),
        userAgent: context.userAgent ?? null,
        ip: context.ip ?? null,
        expiresAt: new Date(Date.now() + this.refreshTtlMs),
      },
    });

    const accessToken = await this.signAccessToken(userId, session.id);

    return {
      accessToken,
      refreshToken,
      expiresInSec: Math.floor(this.parseDuration(this.config.get('JWT_ACCESS_TTL') ?? '15m') / 1000),
    };
  }

  /** Refresh токеныг ротацилна. Дахин ашиглалт илэрвэл бүх сессийг цуцална. */
  async rotate(
    refreshToken: string,
    context: { userAgent?: string; ip?: string } = {},
  ): Promise<TokenPair> {
    const hash = this.hash(refreshToken);
    const session = await this.prisma.session.findUnique({ where: { refreshTokenHash: hash } });

    if (!session) {
      throw new UnauthorizedException({
        error: { code: 'UNAUTHENTICATED', message: 'Сесс хүчингүй байна. Дахин нэвтэрнэ үү.' },
      });
    }

    // ── Дахин ашиглалт илрүүлэх ──
    if (session.revokedAt) {
      this.logger.error(
        `Цуцлагдсан refresh токен дахин ашиглагдлаа — токен хулгайлагдсан байж ` +
          `магадгүй. Хэрэглэгчийн бүх сессийг цуцаллаа: user=${session.userId}`,
      );
      await this.revokeAll(session.userId);
      throw new UnauthorizedException({
        error: {
          code: 'UNAUTHENTICATED',
          message: 'Аюулгүй байдлын шалтгаанаар бүх сесс цуцлагдлаа. Дахин нэвтэрнэ үү.',
        },
      });
    }

    if (session.expiresAt < new Date()) {
      throw new UnauthorizedException({
        error: { code: 'UNAUTHENTICATED', message: 'Сессийн хугацаа дууссан. Дахин нэвтэрнэ үү.' },
      });
    }

    await this.prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });

    return this.issue(session.userId, context);
  }

  async revoke(sessionId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAll(userId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /**
   * Access токеныг шалгаж, сесс идэвхтэй эсэхийг DB-ээс баталгаажуулна.
   *
   * ⚠️ JWT гарын үсэг зөв байх нь ХАНГАЛТГҮЙ — сесс цуцлагдсан байж болно
   *    (гарсан, токен хулгайлагдсан, эрх хасагдсан). Тиймээс DB шалгана.
   */
  async verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    let payload: AccessTokenPayload;
    try {
      payload = await this.jwt.verifyAsync<AccessTokenPayload>(token, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      });
    } catch {
      throw new UnauthorizedException({
        error: { code: 'UNAUTHENTICATED', message: 'Токен хүчингүй байна.' },
      });
    }

    const session = await this.prisma.session.findUnique({
      where: { id: payload.sid },
      select: { revokedAt: true, expiresAt: true },
    });

    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      throw new UnauthorizedException({
        error: { code: 'UNAUTHENTICATED', message: 'Сесс идэвхгүй байна. Дахин нэвтэрнэ үү.' },
      });
    }

    return payload;
  }

  // ── Дотоод ────────────────────────────────────────────────────────────────

  private async signAccessToken(userId: string, sessionId: string): Promise<string> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        role: true,
        crossBorderConsentAt: true,
        subscriptions: {
          where: { status: 'active' },
          orderBy: { plan: { rank: 'desc' } },
          take: 1,
          select: { planId: true },
        },
      },
    });

    const payload: AccessTokenPayload = {
      sub: userId,
      role: user.role,
      plan: user.subscriptions[0]?.planId ?? null,
      consent: user.crossBorderConsentAt !== null,
      sid: sessionId,
    };

    return this.jwt.signAsync(payload, {
      secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      expiresIn: this.config.get('JWT_ACCESS_TTL') ?? '15m',
    });
  }

  private hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  /** '15m', '30d', '1h' → миллисекунд */
  private parseDuration(value: string): number {
    const match = /^(\d+)([smhd])$/.exec(value.trim());
    if (!match) throw new Error(`Хугацааны формат буруу: '${value}'. Жишээ: 15m, 30d`);

    const amount = Number(match[1]);
    const unit = match[2] as 's' | 'm' | 'h' | 'd';
    const MS = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
    return amount * MS[unit];
  }
}
