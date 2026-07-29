import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import type { OtpVerifyInput } from '@hospital/shared';
import { PrismaService } from '../../common/prisma/prisma.service.js';
import { OtpService } from './otp.service.js';
import { SessionService, type TokenPair } from './session.service.js';

export interface LoginContext {
  userAgent?: string;
  ip?: string;
}

export interface LoginResult extends TokenPair {
  user: { id: string; phone: string; role: string; isNewUser: boolean };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly otp: OtpService,
    private readonly sessions: SessionService,
  ) {}

  async requestOtp(phone: string): Promise<{ expiresInSec: number }> {
    // ⚠️ Дугаар бүртгэлтэй эсэхийг ШАЛГАХГҮЙ. Бүртгэлгүй бол нэвтрэх үедээ
    //    данс үүснэ. Ингэснээр халдагч ямар дугаар бүртгэлтэйг тоолж чадахгүй.
    return this.otp.request(phone);
  }

  /**
   * OTP шалгаад нэвтрүүлнэ. Данс байхгүй бол шинээр үүсгэнэ.
   *
   * Нэвтрэхээс өмнө үүсгэсэн зөвлөгөөний мөчлөгийг (`anonymousSessionId`)
   * шинэ хэрэглэгчийн профайлд холбоно — PRD F-4.4.
   */
  async verifyOtp(input: OtpVerifyInput, context: LoginContext): Promise<LoginResult> {
    const valid = await this.otp.verify(input.phone, input.code);

    if (!valid) {
      throw new UnauthorizedException({
        error: { code: 'UNAUTHENTICATED', message: 'Код буруу байна.' },
      });
    }

    const existing = await this.prisma.user.findUnique({ where: { phone: input.phone } });

    if (existing?.disabledAt) {
      throw new UnauthorizedException({
        error: { code: 'FORBIDDEN', message: 'Энэ данс идэвхгүй болсон байна.' },
      });
    }

    const user =
      existing ??
      (await this.prisma.user.create({
        data: { phone: input.phone, phoneVerified: true },
      }));

    if (existing && !existing.phoneVerified) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { phoneVerified: true },
      });
    }

    if (input.anonymousSessionId) {
      await this.claimAnonymousConsultations(user.id, input.anonymousSessionId);
    }

    const tokens = await this.sessions.issue(user.id, context);

    return {
      ...tokens,
      user: {
        id: user.id,
        phone: user.phone,
        role: user.role,
        isNewUser: !existing,
      },
    };
  }

  async refresh(refreshToken: string, context: LoginContext): Promise<TokenPair> {
    return this.sessions.rotate(refreshToken, context);
  }

  async logout(sessionId: string): Promise<void> {
    await this.sessions.revoke(sessionId);
  }

  /**
   * Хятад эмчид өгөгдөл дамжуулах зөвшөөрөл (PRD §4.1).
   * Үйлчилгээний нөхцөлөөс ТУСДАА, тодорхой зөвшөөрөл байх ёстой.
   */
  async recordConsent(
    userId: string,
    consent: { terms?: boolean; crossBorder?: boolean },
  ): Promise<void> {
    const now = new Date();
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(consent.terms === true ? { termsAcceptedAt: now } : {}),
        // Зөвшөөрлийг буцаах боломжтой — null болгоно.
        ...(consent.crossBorder === true ? { crossBorderConsentAt: now } : {}),
        ...(consent.crossBorder === false ? { crossBorderConsentAt: null } : {}),
      },
    });
  }

  /**
   * Нэвтрэхээс өмнөх сессийн зөвлөгөөг хэрэглэгчид холбоно.
   *
   * ⚠️ Аюулгүй байдал: `anonymousSessionId` бол таамаглах боломжгүй UUID.
   *    Аль хэдийн эзэнтэй болсон мөчлөгийг дахин холбохгүй — эс тэгвэл
   *    халдагч бусдын зовиурыг өөрийн данс руу татаж авах эрсдэлтэй.
   */
  private async claimAnonymousConsultations(
    userId: string,
    anonymousSessionId: string,
  ): Promise<void> {
    // Зөвхөн ЭЗЭНГҮЙ мөчлөгийг холбоно (`patientId: null`).
    // Аль хэдийн эзэнтэй болсныг дахин холбовол халдагч бусдын зовиурыг
    // өөрийн данс руу татах эрсдэлтэй.
    const orphans = await this.prisma.consultation.findMany({
      where: { anonymousSessionId, patientId: null },
      select: { id: true },
    });

    if (orphans.length === 0) return;

    // Байгаа "Өөрөө" профайлыг ашиглана, байхгүй бол шинээр үүсгэнэ.
    const patient =
      (await this.prisma.patient.findFirst({
        where: { userId, relation: 'self', deletedAt: null },
      })) ??
      (await this.prisma.patient.create({
        data: { userId, relation: 'self', name: 'Өөрөө' },
      }));

    await this.prisma.consultation.updateMany({
      where: { id: { in: orphans.map((o) => o.id) } },
      data: { patientId: patient.id, anonymousSessionId: null },
    });

    this.logger.log(`${orphans.length} зөвлөгөө хэрэглэгчид холбогдлоо: user=${userId}`);
  }
}
