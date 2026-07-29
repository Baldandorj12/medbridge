import { MiddlewareConsumer, Module, type NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuditInterceptor } from './common/audit/audit.interceptor.js';
import { JwtMiddleware } from './common/auth/jwt.middleware.js';
import { RolesGuard } from './common/auth/roles.guard.js';
import { PrismaModule } from './common/prisma/prisma.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { BillingModule } from './modules/billing/billing.module.js';
import { BoardModule } from './modules/board/board.module.js';
import { CatalogModule } from './modules/catalog/catalog.module.js';
import { ConsultationsModule } from './modules/consultations/consultations.module.js';
import { DocumentsModule } from './modules/documents/documents.module.js';
import { PatientsModule } from './modules/patients/patients.module.js';
import { TripsModule } from './modules/trips/trips.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '../../.env'] }),
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 100 }]),
    PrismaModule,
    AuthModule,
    CatalogModule,
    ConsultationsModule,
    BillingModule,
    BoardModule,
    TripsModule,
    PatientsModule,
    DocumentsModule,
  ],
  providers: [
    // ⚠️ Guard-уудын ДАРААЛАЛ чухал:
    //    1. ThrottlerGuard — хэт олон хүсэлтийг эрт таслана
    //    2. RolesGuard    — default-deny эрхийн хяналт
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: RolesGuard },

    // Аудит нь бүх endpoint-д бүртгэгдэнэ (@Audit() тэмдэглэгээтэй нь бичигдэнэ)
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    // Guard ажиллахаас ӨМНӨ request.user бэлэн байх ёстой.
    consumer.apply(JwtMiddleware).forRoutes('*');
  }
}
