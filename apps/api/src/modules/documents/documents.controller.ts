import { Controller, Get, Param, Post } from '@nestjs/common';
import {
  confirmDocumentSchema,
  type ConfirmDocumentInput,
  uploadUrlSchema,
  type UploadUrlInput,
} from '@hospital/shared';
import { Audit } from '../../common/audit/audit.decorator.js';
import { CurrentUser } from '../../common/auth/auth.decorators.js';
import type { AuthenticatedUser } from '../../common/auth/authenticated-user.js';
import { ZodBody } from '../../common/validation/zod.pipe.js';
import { DocumentsService } from './documents.service.js';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documents: DocumentsService) {}

  @Post('upload-url')
  @Audit({ action: 'document.upload_url_create', resourceType: 'Document' })
  uploadUrl(@CurrentUser() user: AuthenticatedUser, @ZodBody(uploadUrlSchema) body: UploadUrlInput) {
    return this.documents.createUploadUrl(user.id, body);
  }

  @Post('confirm')
  @Audit({ action: 'document.confirm', resourceType: 'Document' })
  confirm(@CurrentUser() user: AuthenticatedUser, @ZodBody(confirmDocumentSchema) body: ConfirmDocumentInput) {
    return this.documents.confirm(user.id, body);
  }

  @Get(':id/download-url')
  @Audit({ action: 'document.download_url_create', resourceType: 'Document' })
  downloadUrl(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.documents.downloadUrl(user.id, id);
  }
}
