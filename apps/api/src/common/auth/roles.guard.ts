import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { Feature, Role } from '@hospital/shared';
import { can, requiredPlanFor } from '@hospital/domain';
import { IS_PUBLIC, REQUIRED_FEATURE, REQUIRED_ROLES } from './auth.decorators.js';
import type { AuthenticatedUser } from './authenticated-user.js';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  ЭРХИЙН ХЯНАЛТ — үүрэг (RBAC) + багцын эрх
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  ЗАРЧИМ: DEFAULT-DENY. `@Public()` эсвэл `@Roles()` заагаагүй endpoint
 *  нэвтэрсэн хэрэглэгч шаардана. Хамгаалалт мартагдвал хаалттай байх нь
 *  нээлттэй байхаас аюулгүй.
 *
 *  ⚠️ Багцын эрхийн шалгалт ЭНД байгаа нь эрх мэдлийн эх сурвалж.
 *     Клиент дээрх ижил шалгалт зөвхөн UX-ийн төлөө (түгжээний дүрс).
 * ═══════════════════════════════════════════════════════════════════════════
 */
@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException({
        error: { code: 'UNAUTHENTICATED', message: 'Нэвтэрч орно уу.' },
      });
    }

    // ── Үүргийн шалгалт ──
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(REQUIRED_ROLES, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (roles && roles.length > 0 && !roles.includes(user.role)) {
      this.logSecurityEvent(request, user, `role '${user.role}' ∉ [${roles.join(', ')}]`);
      throw new ForbiddenException({
        error: { code: 'FORBIDDEN', message: 'Энэ үйлдлийг гүйцэтгэх эрх байхгүй байна.' },
      });
    }

    // ── Багцын эрхийн шалгалт ──
    const feature = this.reflector.getAllAndOverride<Feature | undefined>(REQUIRED_FEATURE, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (feature) {
      // Дотоод ажилтан багцын хязгаарлалтад захирагдахгүй
      const isInternal = user.role !== 'patient';
      if (!isInternal && !can(user.plan, feature)) {
        const requiredPlan = requiredPlanFor(feature);
        throw new ForbiddenException({
          error: {
            code: 'PLAN_REQUIRED',
            message: 'Энэ боломжийг ашиглахад багц шаардлагатай.',
            details: { requiredPlan, currentPlan: user.plan, feature },
          },
        });
      }
    }

    return true;
  }

  /**
   * Эрх зөрчих оролдлогыг тусад нь бүртгэнэ.
   * Аудит лог нь амжилттай хандалтыг барьдаг; энэ нь амжилтгүйг барина.
   */
  private logSecurityEvent(request: Request, user: AuthenticatedUser, reason: string): void {
    this.logger.warn(
      `Эрх зөрчих оролдлого: user=${user.id} ${request.method} ${request.path} — ${reason}`,
    );
  }
}
