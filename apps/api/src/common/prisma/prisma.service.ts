import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient, type Prisma } from '@prisma/client';
import { FieldEncryption } from '../crypto/field-encryption.js';
import { encryptedFieldsOf } from './encrypted-fields.js';

/**
 * Prisma клиент + талбарын автомат шифрлэлт.
 *
 * Шифрлэлтийг ЭНД, нэг цэгт хийнэ — үйлчилгээ бүрд гараар бичихийг найдахгүй.
 * Мартах эрсдэлийг арилгах нь эрүүл мэндийн өгөгдөлд чухал.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private readonly crypto: FieldEncryption;

  constructor(config: ConfigService) {
    super({
      log: config.get('NODE_ENV') === 'development' ? ['warn', 'error'] : ['error'],
    });

    this.crypto = new FieldEncryption(
      config.getOrThrow<string>('FIELD_ENCRYPTION_KEY'),
      config.getOrThrow<string>('BLIND_INDEX_KEY'),
    );

    this.$use(this.encryptionMiddleware());
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    await this.assertPostgresVersion();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }

  /** Шифрлэгдсэн талбараар хайхад ашиглана (жишээ: утасны дугаар). */
  blindIndex(value: string): string {
    return this.crypto.blindIndex(value);
  }

  /**
   * ⚠️ PostgreSQL 13-аас доош хувилбарт анхааруулга өгнө.
   * Дэлгэрэнгүй: docs/04-DATABASE-ENVIRONMENT.md
   */
  private async assertPostgresVersion(): Promise<void> {
    try {
      const rows = (await this.$queryRawUnsafe(
        "SELECT current_setting('server_version') AS v",
      )) as Array<{ v: string }>;
      const version = rows[0]?.v ?? 'unknown';
      const major = Number.parseInt(version, 10);

      if (Number.isFinite(major) && major < 13) {
        this.logger.warn(
          `PostgreSQL ${version} ашиглаж байна. Production нь 16 байна — ` +
            'зөрүү гарч болзошгүй. docs/04-DATABASE-ENVIRONMENT.md-ийг үзнэ үү.',
        );
      } else {
        this.logger.log(`PostgreSQL ${version}`);
      }
    } catch {
      this.logger.warn('PostgreSQL хувилбарыг тодорхойлж чадсангүй.');
    }
  }

  private encryptionMiddleware(): Prisma.Middleware {
    return async (params, next) => {
      const model = params.model;
      if (!model) return next(params);

      const fields = encryptedFieldsOf(model);
      if (fields.length === 0) return next(params);

      // ── Бичихээс өмнө шифрлэх ──
      if (params.args?.data) {
        params.args.data = this.transformWrite(params.args.data, fields);
      }

      // ── Шифрлэгдсэн талбараар шүүхийг хориглох ──
      // Шифр нь IV-ээс болж давтагдахгүй тул `where`-т ашиглах нь ЧИМЭЭГҮЙ
      // хоосон үр дүн буцаана. Blind index ашиглах ёстой.
      if (params.args?.where) {
        for (const field of fields) {
          if (field in params.args.where) {
            throw new Error(
              `${model}.${field} нь шифрлэгдсэн талбар — 'where'-т шууд ашиглах ` +
                'боломжгүй. Blind index ашиглана уу (PrismaService.blindIndex).',
            );
          }
        }
      }

      const result = await next(params);
      return this.transformRead(result, fields);
    };
  }

  private transformWrite(data: unknown, fields: readonly string[]): unknown {
    if (Array.isArray(data)) return data.map((item) => this.transformWrite(item, fields));
    if (!data || typeof data !== 'object') return data;

    const record = { ...(data as Record<string, unknown>) };
    for (const field of fields) {
      const value = record[field];
      if (typeof value === 'string') {
        record[field] = this.crypto.encrypt(value);
      } else if (value && typeof value === 'object' && 'set' in value) {
        // Prisma-ийн `{ set: '...' }` хэлбэр
        const wrapped = value as { set?: unknown };
        if (typeof wrapped.set === 'string') {
          record[field] = { set: this.crypto.encrypt(wrapped.set) };
        }
      }
    }
    return record;
  }

  private transformRead<T>(result: T, fields: readonly string[]): T {
    if (Array.isArray(result)) {
      return result.map((item) => this.transformRead(item, fields)) as T;
    }
    if (!result || typeof result !== 'object') return result;

    const record = result as Record<string, unknown>;
    for (const field of fields) {
      const value = record[field];
      if (typeof value === 'string') {
        record[field] = this.crypto.decrypt(value);
      }
    }
    return result;
  }
}
