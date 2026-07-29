import { SetMetadata, createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { Feature, Role } from '@hospital/shared';
import type { AuthenticatedUser } from './authenticated-user.js';

export const IS_PUBLIC = 'auth:public';
export const REQUIRED_ROLES = 'auth:roles';
export const REQUIRED_FEATURE = 'auth:feature';

/**
 * Нэвтрэлт шаардахгүй endpoint.
 * ⚠️ Болгоомжтой хэрэглэнэ — эрүүл мэндийн өгөгдөл буцаадаг endpoint-д ХЭЗЭЭ Ч биш.
 */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** Зөвшөөрөгдөх үүргүүд. Заагаагүй бол ямар ч нэвтэрсэн хэрэглэгч. */
export const Roles = (...roles: Role[]) => SetMetadata(REQUIRED_ROLES, roles);

/**
 * Багцаар хамгаалагдсан боломж.
 * Дотоод ажилтан (doctor/coordinator/admin) энэ шалгалтад захирагдахгүй.
 */
export const RequiresFeature = (feature: Feature) => SetMetadata(REQUIRED_FEATURE, feature);

/** Одоогийн хэрэглэгчийг controller-т дамжуулна. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser => {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    if (!request.user) {
      // RolesGuard-аас өмнө ажиллах ёсгүй — энэ нь програмчлалын алдаа.
      throw new Error('CurrentUser нь нэвтрэлтгүй хүсэлтэд ашиглагдлаа.');
    }
    return request.user;
  },
);
