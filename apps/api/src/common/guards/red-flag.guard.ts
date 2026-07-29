import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

/**
 * Яаралтай шинж илэрсэн зөвлөгөөнд захиалга, багц, аялал хориглоно.
 *
 * Энэ бол эрх мэдлийн эх сурвалж. Клиент дээрх түгжээ зөвхөн UX-ийн төлөө.
 * PRD F-2.2: хэрэглэгч анхааруулгыг хаасан ч түгжээ хэвээр үлдэнэ.
 */
@Injectable()
export class RedFlagGuardService {
  constructor(private readonly prisma: PrismaService) {}

  async assertNotBlocked(consultationId: string | undefined): Promise<void> {
    if (!consultationId) return;

    const consultation = await this.prisma.consultation.findUnique({
      where: { id: consultationId },
      select: { hasRedFlag: true },
    });

    if (consultation?.hasRedFlag) {
      throw new ForbiddenException({
        error: {
          code: 'FORBIDDEN',
          message:
            'Яаралтай шинж илэрсэн тул захиалга түгжигдсэн. Одоо байгаа газартаа ' +
            'яаралтай тусламж авна уу.',
          details: { reason: 'RED_FLAG_EMERGENCY' },
        },
      });
    }
  }
}
