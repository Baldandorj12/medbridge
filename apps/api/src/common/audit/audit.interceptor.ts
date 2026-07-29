import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { Observable, tap } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { AUDIT_METADATA, type AuditMetadata } from './audit.decorator.js';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  АУДИТ ЛОГ — эрүүл мэндийн өгөгдлийн хандалт бүрийг бүртгэнэ
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  PRD §4.1: "хэн, хэзээ, юунд хандсаныг өөрчлөгдөшгүйгээр бүртгэнэ"
 *
 *  Interceptor-оор автомат бүртгэнэ — endpoint бүрд гараар бичихийг найдахгүй.
 *  Мартах эрсдэлийг арилгах нь эмнэлгийн системд заавал шаардлагатай.
 *
 *  ⚠️ Аудит бичихэд алдаа гарвал ХҮСЭЛТ УНАХГҮЙ (өвчтөнд үйлчилгээ тасрахгүй),
 *     харин алдааг тусдаа мэдээлнэ. Гэхдээ энэ нь чимээгүй өнгөрөх ёсгүй тул
 *     `logger.error` + мониторингийн дохио өгнө.
 * ═══════════════════════════════════════════════════════════════════════════
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const metadata = this.reflector.getAllAndOverride<AuditMetadata | undefined>(AUDIT_METADATA, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!metadata) return next.handle();

    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();

    return next.handle().pipe(
      // Зөвхөн АМЖИЛТТАЙ хандалтыг бүртгэнэ. Амжилтгүй оролдлогыг
      // аюулгүй байдлын лог тусад нь барина (RolesGuard).
      tap((response) => {
        void this.write(metadata, request, response);
      }),
    );
  }

  private async write(
    metadata: AuditMetadata,
    request: Request & { user?: AuthenticatedUser },
    response: unknown,
  ): Promise<void> {
    try {
      const params = (request.params ?? {}) as Record<string, string>;
      const query = (request.query ?? {}) as Record<string, unknown>;

      const resourceId = metadata.resourceIdParam
        ? params[metadata.resourceIdParam]
        : (params.id ?? undefined);

      const consultationId =
        params.consultationId ??
        (typeof query.consultationId === 'string' ? query.consultationId : undefined) ??
        (this.isRecord(response) && typeof response.consultationId === 'string'
          ? response.consultationId
          : undefined);

      await this.prisma.auditLog.create({
        data: {
          actorId: request.user?.id ?? null,
          actorRole: request.user?.role ?? null,
          action: metadata.action,
          resourceType: metadata.resourceType,
          resourceId: resourceId ?? null,
          consultationId: consultationId ?? null,
          ip: this.clientIp(request),
          userAgent: request.headers['user-agent'] ?? null,
          metadata: metadata.includeQuery ? (this.safeQuery(query) as any) : undefined,
        },
      });
    } catch (error) {
      // Аудит унасан ч хэрэглэгчийн хүсэлт үргэлжилнэ — гэхдээ чимээгүй биш.
      this.logger.error(
        `Аудит лог бичиж чадсангүй: ${metadata.action} — ${(error as Error).message}`,
      );
    }
  }

  private clientIp(request: Request): string | null {
    const forwarded = request.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') return forwarded.split(',')[0]?.trim() ?? null;
    return request.ip ?? null;
  }

  /** Query утгаас эмзэг мэдээлэл аудитад орохоос сэргийлнэ. */
  private safeQuery(query: Record<string, unknown>): Record<string, unknown> {
    const BLOCKED = ['token', 'code', 'password', 'secret', 'freeText', 'transcript'];
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(query)) {
      if (BLOCKED.some((b) => key.toLowerCase().includes(b.toLowerCase()))) continue;
      if (typeof value === 'string' && value.length > 200) continue;
      const jsonValue = this.toJsonValue(value);
      if (jsonValue !== undefined) out[key] = jsonValue;
    }
    return out;
  }

  private toJsonValue(value: unknown): unknown | undefined {
    if (value === null) return undefined;
    if (['string', 'number', 'boolean'].includes(typeof value)) {
      return value as string | number | boolean;
    }
    if (Array.isArray(value)) {
      const items = value
        .map((item) => this.toJsonValue(item))
        .filter((item) => item !== undefined);
      return items;
    }
    return undefined;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}
