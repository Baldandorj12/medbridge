import { createHmac } from 'node:crypto';
import {
  Controller,
  ForbiddenException,
  NotFoundException,
  Logger,
  Post,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import { Audit } from '../../common/audit/audit.decorator.js';
import { CurrentUser } from '../../common/auth/auth.decorators.js';
import type { AuthenticatedUser } from '../../common/auth/authenticated-user.js';
import { PrismaService } from '../../common/prisma/prisma.service.js';
import { ZodBody } from '../../common/validation/zod.pipe.js';
import { PaymentsService } from './payments.service.js';

const simulateSchema = z.object({
  paymentId: z.string().min(20),
  outcome: z.enum(['paid', 'failed']).default('paid'),
});

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  ЗӨВХӨН ХӨГЖҮҮЛЭЛТИЙН ХЭРЭГСЭЛ — төлбөр төлөгдсөн болгож дүр эсгэнэ
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Яагаад хэрэгтэй вэ: бодит QPay холбогдоогүй байхад Board, аялал зэрэг
 *  төлбөрийн ард байгаа урсгалыг туршиж үзэх боломжгүй.
 *
 *  ⚠️ ХАМГААЛАЛТ — ГУРВАН ДАВХАР:
 *   1. `NODE_ENV=production` үед controller модульд бүртгэгдэхгүй
 *   2. Бүртгэгдсэн ч ажиллах үед дахин шалгаж 403 өгнө
 *   3. `PAYMENT_PROVIDER` нь `mock` биш бол ажиллахгүй
 *
 *  ⚠️ Энэ endpoint нь төлбөрийн урсгалыг ТОЙРОХГҮЙ. Бодит вэбхүүкийн замаар
 *     явж, гарын үсэг шалгагдаж, `handleWebhook` дуудагдана. Ингэснээр
 *     production дээр ажиллах логик яг ижилээр туршигдана.
 * ═══════════════════════════════════════════════════════════════════════════
 */
@Controller('billing/dev')
export class DevPaymentsController {
  private readonly logger = new Logger(DevPaymentsController.name);

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly payments: PaymentsService,
  ) {}

  @Post('simulate-payment')
  @Audit({ action: 'billing.dev_simulate_payment', resourceType: 'Payment' })
  async simulate(
    @CurrentUser() user: AuthenticatedUser,
    @ZodBody(simulateSchema) body: z.infer<typeof simulateSchema>,
  ) {
    this.assertDevOnly();

    // Зөвхөн ӨӨРИЙН төлбөрийг симуляц хийнэ — хөгжүүлэлтийн орчинд ч
    // бусдын төлбөрт хүрэхийг зөвшөөрөхгүй.
    const payment = await this.prisma.payment.findFirst({
      where: { id: body.paymentId, userId: user.id },
      select: { id: true, providerRef: true, status: true },
    });

    if (!payment) {
      throw new NotFoundException({
        error: { code: 'NOT_FOUND', message: 'Төлбөр олдсонгүй.' },
      });
    }
    if (!payment.providerRef) {
      throw new NotFoundException({
        error: { code: 'NOT_FOUND', message: 'Төлбөрт providerRef байхгүй байна.' },
      });
    }

    const rawBody = JSON.stringify({
      providerRef: payment.providerRef,
      status: body.outcome,
      simulated: true,
      at: new Date().toISOString(),
    });

    const secret = this.config.get<string>('QPAY_WEBHOOK_SECRET') || 'dev_mock_webhook_secret';
    const signature = createHmac('sha256', secret).update(rawBody).digest('hex');

    this.logger.warn(
      `[DEV] Төлбөр симуляц: payment=${payment.id} outcome=${body.outcome} user=${user.id}`,
    );

    const result = await this.payments.handleWebhook(rawBody, signature, {
      providerRef: payment.providerRef,
      status: body.outcome,
    });

    return { simulated: true, payment: result };
  }

  private assertDevOnly(): void {
    const isProduction = this.config.get('NODE_ENV') === 'production';
    const provider = this.config.get<string>('PAYMENT_PROVIDER') ?? 'mock';

    if (isProduction || provider !== 'mock') {
      // Аюулгүй байдлын үйл явдал — production дээр хүрэх оролдлого гарвал мэдэгдэнэ.
      this.logger.error('[SECURITY] Dev төлбөрийн симуляцид production орчноос хандах оролдлого.');
      throw new ForbiddenException({
        error: { code: 'FORBIDDEN', message: 'Энэ үйлдэл боломжгүй.' },
      });
    }
  }
}
