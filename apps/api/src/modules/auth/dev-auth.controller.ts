import { Controller, ForbiddenException, HttpCode, HttpStatus, Logger, Post, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { z } from 'zod';
import { Public } from '../../common/auth/auth.decorators.js';
import { PrismaService } from '../../common/prisma/prisma.service.js';
import { ZodBody } from '../../common/validation/zod.pipe.js';
import { SessionService } from './session.service.js';

const devLoginSchema = z.object({
  /** Хоосон бол dev-ийн үндсэн дугаар ашиглана */
  phone: z
    .string()
    .regex(/^\+976\d{8}$/)
    .optional(),
  role: z.enum(['patient', 'doctor', 'coordinator', 'admin']).default('patient'),
  /** Нэвтрэхээс өмнөх зовиурыг холбоно */
  anonymousSessionId: z.string().uuid().optional(),
});

/** Үүрэг тус бүрд тогтмол дугаар — дахин нэвтрэхэд ижил данс руу орно. */
const DEV_PHONES: Record<string, string> = {
  patient: '+97699000001',
  doctor: '+97699000002',
  coordinator: '+97699000003',
  admin: '+97699000004',
};

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  ЗӨВХӨН ХӨГЖҮҮЛЭЛТИЙН ХЭРЭГСЭЛ — OTP-гүй шууд нэвтрэх
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Яагаад хэрэгтэй вэ: SMS провайдер холбогдоогүй тул OTP код зөвхөн
 *  серверийн лог дээр гардаг. Урсгалыг туршихад тав тухгүй, мөн
 *  админ панелд хандах coordinator/doctor токен авах арга байхгүй.
 *
 *  ⚠️ ХАМГААЛАЛТ — ГУРВАН ДАВХАР:
 *   1. `NODE_ENV=production` үед модульд бүртгэгдэхгүй
 *   2. Ажиллах үед дахин шалгаж 403 өгнө
 *   3. `SMS_PROVIDER` нь `mock` биш бол ажиллахгүй (бодит орчны дохио)
 *
 *  ⚠️ Энэ endpoint нь сессийн логикийг ТОЙРОХГҮЙ. Ердийн `SessionService`
 *     ашиглан токен олгоно — ротаци, хулгайлалт илрүүлэх бүгд хэвээр.
 * ═══════════════════════════════════════════════════════════════════════════
 */
@Controller('auth/dev')
export class DevAuthController {
  private readonly logger = new Logger(DevAuthController.name);

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly sessions: SessionService,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @ZodBody(devLoginSchema) body: z.infer<typeof devLoginSchema>,
    @Req() request: Request,
  ) {
    this.assertDevOnly();

    const phone = body.phone ?? DEV_PHONES[body.role] ?? DEV_PHONES.patient!;

    const user = await this.prisma.user.upsert({
      where: { phone },
      create: {
        phone,
        phoneVerified: true,
        role: body.role,
        // Dev горимд зөвшөөрлийг урьдчилж өгнө — эс тэгвэл Board урсгал
        // хилээр дамжуулах зөвшөөрөл шаардаж тасарна.
        termsAcceptedAt: new Date(),
        crossBorderConsentAt: new Date(),
      },
      update: { role: body.role, phoneVerified: true },
    });

    if (user.disabledAt) {
      throw new ForbiddenException({
        error: { code: 'FORBIDDEN', message: 'Энэ данс идэвхгүй байна.' },
      });
    }

    if (body.anonymousSessionId) {
      await this.claimAnonymous(user.id, body.anonymousSessionId);
    }

    const forwarded = request.headers['x-forwarded-for'];
    const tokens = await this.sessions.issue(user.id, {
      userAgent: request.headers['user-agent'],
      ip: typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : request.ip,
    });

    this.logger.warn(`[DEV] OTP-гүй нэвтрэлт: ${phone} (${body.role})`);

    return {
      ...tokens,
      user: { id: user.id, phone: user.phone, role: user.role },
      devMode: true,
    };
  }

  /** Нэвтрэхээс өмнөх эзэнгүй зовиурыг хэрэглэгчид холбоно (PRD F-4.4). */
  private async claimAnonymous(userId: string, anonymousSessionId: string): Promise<void> {
    const orphans = await this.prisma.consultation.findMany({
      where: { anonymousSessionId, patientId: null },
      select: { id: true },
    });
    if (orphans.length === 0) return;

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
  }

  private assertDevOnly(): void {
    const isProduction = this.config.get('NODE_ENV') === 'production';
    const smsProvider = this.config.get<string>('SMS_PROVIDER') ?? 'mock';

    if (isProduction || smsProvider !== 'mock') {
      this.logger.error('[SECURITY] Dev нэвтрэлтэд production орчноос хандах оролдлого.');
      throw new ForbiddenException({
        error: { code: 'FORBIDDEN', message: 'Энэ үйлдэл боломжгүй.' },
      });
    }
  }
}
