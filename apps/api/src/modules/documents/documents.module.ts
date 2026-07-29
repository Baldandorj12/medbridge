import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../../common/prisma/prisma.module.js';
import { DocumentStorageService } from './document-storage.service.js';
import { DocumentsController } from './documents.controller.js';
import { DocumentsService } from './documents.service.js';

@Module({
  imports: [ConfigModule, PrismaModule],
  controllers: [DocumentsController],
  providers: [DocumentStorageService, DocumentsService],
})
export class DocumentsModule {}
