import { BadRequestException, Body, PipeTransform, Query } from '@nestjs/common';
import type { ZodType, ZodTypeAny } from 'zod';

/**
 * Zod схемээр оролтыг валидацлана.
 *
 * Схемүүд `packages/shared/schemas`-д — backend болон клиент нэг тодорхойлолт
 * хуваалцана. Ингэснээр маягтын шалгалт ба серверийн шалгалт хэзээ ч зөрөхгүй.
 */
export class ZodValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodType<T, any, unknown>) {}

  transform(value: unknown): T {
    const result = this.schema.safeParse(value);

    if (result.success) return result.data;

    const first = result.error.issues[0];
    throw new BadRequestException({
      error: {
        code: 'VALIDATION_FAILED',
        message: first?.message ?? 'Оруулсан утга буруу байна.',
        details: {
          field: first?.path.join('.') || undefined,
          issues: result.error.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
          })),
        },
      },
    });
  }
}

/** `@Body()` + Zod валидац нэг мөрөнд. */
export const ZodBody = <T>(schema: ZodType<T, any, unknown>) =>
  Body(new ZodValidationPipe(schema));

/** `@Query()` + Zod валидац нэг мөрөнд. */
export const ZodQuery = <T>(schema: ZodTypeAny) => Query(new ZodValidationPipe<T>(schema));
