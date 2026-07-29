import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service.js';
import { SMS_PROVIDER, type ISmsProvider } from './sms/sms.provider.js';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  OTP — нэг удаагийн код
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Аюулгүй байдлын шийдвэрүүд:
 *   • Код нь ХЭЗЭЭ Ч задгай хадгалагдахгүй — зөвхөн SHA-256 хэш
 *   • Харьцуулалт тогтмол хугацаанд (timing attack)
 *   • Дугаар тутамд 60 секундэд 1 удаа (SMS үер, зардлаас хамгаална)
 *   • Кодыг 5 удаа буруу оруулбал хүчингүй болно (brute force)
 *   • 4 оронтой код = 10,000 хувилбар → оролдлогын хязгаар ЗААВАЛ хэрэгтэй
 *   • Дугаар бүртгэлтэй эсэхийг задруулахгүй (хэрэглэгч тоолох халдлага)
 * ═══════════════════════════════════════════════════════════════════════════
 */

const CODE_LENGTH = 4;
const CODE_TTL_MS = 5 * 60 * 1000; // 5 минут
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 секунд
const MAX_ATTEMPTS = 5;

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(SMS_PROVIDER) private readonly sms: ISmsProvider,
  ) {}

  /**
   * Код үүсгэж SMS-ээр илгээнэ.
   *
   * ⚠️ Дугаар бүртгэлтэй эсэхээс үл хамааран ижил хариу буцаана —
   *    эс тэгвэл халдагч ямар дугаар бүртгэлтэйг тоолж чадна.
   */
  async request(phone: string): Promise<{ expiresInSec: number }> {
    await this.assertNotThrottled(phone);

    const code = this.generateCode();
    const expiresAt = new Date(Date.now() + CODE_TTL_MS);

    // Өмнөх идэвхтэй кодуудыг хүчингүй болгоно — зэрэг олон код байхгүй.
    await this.prisma.otpChallenge.updateMany({
      where: { phone, consumedAt: null, expiresAt: { gt: new Date() } },
      data: { consumedAt: new Date() },
    });

    await this.prisma.otpChallenge.create({
      data: { phone, codeHash: this.hash(code), expiresAt },
    });

    try {
      await this.sms.send(phone, `Таны баталгаажуулах код: ${code}. 5 минут хүчинтэй.`);
    } catch (error) {
      this.logger.error(`SMS илгээхэд алдаа гарлаа: ${(error as Error).message}`);
      throw new HttpException(
        {
          error: {
            code: 'INTERNAL',
            message: 'Код илгээхэд алдаа гарлаа. Түр хүлээгээд дахин оролдоно уу.',
          },
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    return { expiresInSec: Math.floor(CODE_TTL_MS / 1000) };
  }

  /**
   * Кодыг шалгана. Амжилттай бол код хэрэглэгдсэн болж тэмдэглэгдэнэ.
   * @returns шалгалт амжилттай эсэх
   */
  async verify(phone: string, code: string): Promise<boolean> {
    const challenge = await this.prisma.otpChallenge.findFirst({
      where: { phone, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });

    if (!challenge) {
      throw new BadRequestException({
        error: {
          code: 'VALIDATION_FAILED',
          message: 'Код хүчингүй эсвэл хугацаа нь дууссан байна. Дахин код авна уу.',
        },
      });
    }

    if (challenge.attempts >= MAX_ATTEMPTS) {
      // Хязгаарт хүрсэн кодыг шатаана — цаашид ашиглах боломжгүй.
      await this.prisma.otpChallenge.update({
        where: { id: challenge.id },
        data: { consumedAt: new Date() },
      });
      this.logger.warn(`OTP оролдлогын хязгаарт хүрлээ: ${this.mask(phone)}`);
      throw new BadRequestException({
        error: {
          code: 'VALIDATION_FAILED',
          message: 'Хэт олон удаа буруу оруулсан байна. Дахин код авна уу.',
        },
      });
    }

    const matches = this.safeCompare(this.hash(code), challenge.codeHash);

    if (!matches) {
      await this.prisma.otpChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      return false;
    }

    await this.prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { consumedAt: new Date() },
    });
    return true;
  }

  // ── Дотоод ────────────────────────────────────────────────────────────────

  /** `Math.random` биш — криптографийн санамсаргүй эх сурвалж. */
  private generateCode(): string {
    const max = 10 ** CODE_LENGTH;
    return String(randomInt(0, max)).padStart(CODE_LENGTH, '0');
  }

  private hash(code: string): string {
    return createHash('sha256').update(code).digest('hex');
  }

  /** Тогтмол хугацааны харьцуулалт — timing attack-аас хамгаална. */
  private safeCompare(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return timingSafeEqual(bufA, bufB);
  }

  private async assertNotThrottled(phone: string): Promise<void> {
    const recent = await this.prisma.otpChallenge.findFirst({
      where: { phone, createdAt: { gt: new Date(Date.now() - RESEND_COOLDOWN_MS) } },
      orderBy: { createdAt: 'desc' },
    });

    if (!recent) return;

    const retryAfterSec = Math.max(
      1,
      Math.ceil((recent.createdAt.getTime() + RESEND_COOLDOWN_MS - Date.now()) / 1000),
    );

    throw new HttpException(
      {
        error: {
          code: 'RATE_LIMITED',
          message: `Дахин код авахад ${retryAfterSec} секунд хүлээнэ үү.`,
          details: { retryAfterSec },
        },
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }

  private mask(phone: string): string {
    return phone.slice(0, 8) + '••••';
  }
}
