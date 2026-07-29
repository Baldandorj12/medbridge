import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api/v1');

  // Аюулгүй байдлын толгойнууд. HSTS нь TLS-тэй үед л утга учиртай.
  app.use(
    helmet({
      contentSecurityPolicy: false, // API — HTML буцаадаггүй
      hsts: config.get('NODE_ENV') === 'production',
    }),
  );

  const origins = [config.get<string>('WEB_ORIGIN'), config.get<string>('ADMIN_ORIGIN')].filter(
    (origin): origin is string => Boolean(origin),
  );

  app.enableCors({
    origin: origins.length > 0 ? origins : false,
    credentials: true,
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Idempotency-Key',
      'X-Anonymous-Session',
      'Accept-Language',
    ],
  });

  // Прокси ард ажиллах үед бодит IP-г авахад шаардлагатай
  // (rate limit, аудит логт зөв хаяг бүртгэхийн тулд).
  const express = app.getHttpAdapter().getInstance() as { set: (name: string, value: unknown) => void };
  express.set('trust proxy', 1);

  app.enableShutdownHooks();

  const port = Number(config.get('API_PORT') ?? 4000);
  await app.listen(port);

  logger.log(`API ажиллаж байна: http://localhost:${port}/api/v1`);
  if (config.get('NODE_ENV') !== 'production') {
    logger.warn('Хөгжүүлэлтийн горим — бодит өвчтөний өгөгдөл ашиглахгүй.');
  }
}

void bootstrap();
