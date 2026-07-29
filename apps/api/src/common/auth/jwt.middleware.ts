import { Injectable, type NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { SessionService } from '../../modules/auth/session.service.js';
import type { AuthenticatedUser } from './authenticated-user.js';

/**
 * `Authorization: Bearer <token>` толгойг задалж `request.user`-д тавина.
 *
 * ⚠️ Энэ middleware токен байхгүй бол ХҮСЭЛТИЙГ УНАГААХГҮЙ — зөвхөн
 *    `request.user`-ыг хоосон үлдээнэ. Хандалтыг хаах шийдвэрийг
 *    `RolesGuard` гаргана (default-deny). Ингэснээр `@Public()` endpoint-ууд
 *    ажиллах боломжтой хэвээр үлдэнэ.
 */
@Injectable()
export class JwtMiddleware implements NestMiddleware {
  constructor(private readonly sessions: SessionService) {}

  async use(request: Request, _response: Response, next: NextFunction): Promise<void> {
    const header = request.headers.authorization;

    if (!header?.startsWith('Bearer ')) {
      next();
      return;
    }

    const token = header.slice('Bearer '.length).trim();

    try {
      const payload = await this.sessions.verifyAccessToken(token);
      const user: AuthenticatedUser = {
        id: payload.sub,
        role: payload.role,
        plan: payload.plan,
        crossBorderConsent: payload.consent,
        sessionId: payload.sid,
      };
      request.user = user;
    } catch {
      // Токен хүчингүй — хэрэглэгчгүй үргэлжилнэ. RolesGuard шийднэ.
      // Энд алдаа шидвэл @Public() endpoint-ууд хугацаа дууссан токентой
      // хэрэглэгчид хүрэхгүй болно.
    }

    next();
  }
}
