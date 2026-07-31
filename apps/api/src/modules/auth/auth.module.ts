import { Logger, Module, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { DevAuthController } from './dev-auth.controller.js';
import { OtpService } from './otp.service.js';
import { SessionService } from './session.service.js';
import { MockSmsProvider, MongoliaSmsProvider, SMS_PROVIDER } from './sms/sms.provider.js';

@Module({
  imports: [JwtModule.register({})],
  // OTP-гүй dev нэвтрэлт production-д БҮРТГЭГДЭХГҮЙ (эхний давхар хамгаалалт).
  controllers:
    process.env.NODE_ENV === 'production'
      ? [AuthController]
      : [AuthController, DevAuthController],
  providers: [
    AuthService,
    OtpService,
    SessionService,
    {
      provide: SMS_PROVIDER,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const provider = config.get<string>('SMS_PROVIDER') ?? 'mock';
        return provider === 'mock' ? new MockSmsProvider() : new MongoliaSmsProvider(config);
      },
    },
  ],
  exports: [SessionService, AuthService],
})
export class AuthModule implements OnModuleInit {
  private readonly logger = new Logger(AuthModule.name);

  constructor(private readonly config: ConfigService) {}

  /**
   * ⚠️ PRODUCTION-Д ЗААВАЛ ШАЛГАХ ЗҮЙЛС
   *
   * Эдгээр нь буруу тохируулагдвал програм ЭХЛЭХГҮЙ. Аюулгүй байдлын
   * тохиргоо мартагдсанаас болж эмзэг систем ажиллаж эхлэхээс сэргийлнэ.
   */
  onModuleInit(): void {
    const isProduction = this.config.get('NODE_ENV') === 'production';
    if (!isProduction) {
      if ((this.config.get<string>('SMS_PROVIDER') ?? 'mock') === 'mock') {
        this.logger.warn('SMS_PROVIDER=mock — код зөвхөн лог руу бичигдэнэ.');
      }
      if ((this.config.get<string>('NOTIFICATION_PROVIDER') ?? 'mock') === 'mock') {
        this.logger.warn('NOTIFICATION_PROVIDER=mock — board мэдэгдэл зөвхөн dry-run байна.');
      }
      return;
    }

    const failures: string[] = [];

    if ((this.config.get<string>('SMS_PROVIDER') ?? 'mock') === 'mock') {
      failures.push('SMS_PROVIDER=mock байна — production-д бодит провайдер шаардлагатай.');
    }
    if ((this.config.get<string>('PAYMENT_PROVIDER') ?? 'mock') === 'mock') {
      failures.push('PAYMENT_PROVIDER=mock байна — production-д бодит провайдер шаардлагатай.');
    }
    if ((this.config.get<string>('NOTIFICATION_PROVIDER') ?? 'mock') === 'mock') {
      failures.push('NOTIFICATION_PROVIDER=mock байна — production-д бодит мэдэгдлийн провайдер шаардлагатай.');
    }

    for (const key of [
      'JWT_ACCESS_SECRET',
      'JWT_REFRESH_SECRET',
      'FIELD_ENCRYPTION_KEY',
      'BLIND_INDEX_KEY',
    ]) {
      const value = this.config.get<string>(key);
      if (!value || value.length < 32) {
        failures.push(`${key} байхгүй эсвэл хэт богино байна (32+ тэмдэгт шаардлагатай).`);
      }
    }

    if (this.config.get<string>('JWT_ACCESS_SECRET') === this.config.get<string>('JWT_REFRESH_SECRET')) {
      failures.push('JWT_ACCESS_SECRET ба JWT_REFRESH_SECRET ижил байна — өөр байх ёстой.');
    }

    if (failures.length > 0) {
      throw new Error(
        'Production тохиргооны шалгалт амжилтгүй:\n' + failures.map((f) => `  • ${f}`).join('\n'),
      );
    }
  }
}
