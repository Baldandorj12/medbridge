import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { ConfirmDocumentInput, UploadUrlInput } from '@hospital/shared';
import { PrismaService } from '../../common/prisma/prisma.service.js';
import { DocumentStorageService } from './document-storage.service.js';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: DocumentStorageService,
  ) {}

  async createUploadUrl(userId: string, input: UploadUrlInput) {
    await this.assertPatientOwner(userId, input.patientId);
    const storageKey = this.storage.createStorageKey(input.patientId, input.mimeType);
    return this.storage.createUploadUrl({
      storageKey,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
    });
  }

  async confirm(userId: string, input: ConfirmDocumentInput) {
    await this.assertPatientOwner(userId, input.patientId);
    this.assertStorageKeyBelongsToPatient(input.storageKey, input.patientId);

    if (input.consultationId) {
      await this.assertConsultationBelongsToPatient(input.consultationId, input.patientId);
    }

    return this.prisma.document.create({
      data: {
        patientId: input.patientId,
        consultationId: input.consultationId,
        kind: input.kind,
        title: input.title,
        storageKey: input.storageKey,
        mimeType: this.mimeTypeFromStorageKey(input.storageKey),
        sizeBytes: 0,
        checksum: input.checksum,
      },
      select: {
        id: true,
        patientId: true,
        consultationId: true,
        kind: true,
        title: true,
        uploadedAt: true,
      },
    });
  }

  async downloadUrl(userId: string, id: string) {
    const document = await this.prisma.document.findFirst({
      where: { id, deletedAt: null, patient: { userId, deletedAt: null } },
      select: { id: true, storageKey: true },
    });
    if (!document) {
      throw new NotFoundException({ error: { code: 'NOT_FOUND', message: 'Бичиг баримт олдсонгүй.' } });
    }
    return {
      documentId: document.id,
      ...this.storage.createDownloadUrl(document.storageKey),
    };
  }

  private async assertPatientOwner(userId: string, patientId: string) {
    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, userId, deletedAt: null },
      select: { id: true },
    });
    if (!patient) {
      throw new ForbiddenException({ error: { code: 'FORBIDDEN', message: 'Профайлд хандах эрхгүй.' } });
    }
  }

  private async assertConsultationBelongsToPatient(consultationId: string, patientId: string) {
    const consultation = await this.prisma.consultation.findFirst({
      where: { id: consultationId, patientId },
      select: { id: true },
    });
    if (!consultation) {
      throw new ForbiddenException({
        error: { code: 'FORBIDDEN', message: 'Энэ зөвлөгөөнд бичиг баримт холбох эрхгүй.' },
      });
    }
  }

  private assertStorageKeyBelongsToPatient(storageKey: string, patientId: string) {
    if (!storageKey.startsWith(`patients/${patientId}/`)) {
      throw new ForbiddenException({
        error: { code: 'FORBIDDEN', message: 'Storage key энэ профайлд хамаарахгүй байна.' },
      });
    }
  }

  private mimeTypeFromStorageKey(storageKey: string): string {
    const extension = storageKey.split('.').pop();
    if (extension === 'pdf') return 'application/pdf';
    if (extension === 'png') return 'image/png';
    if (extension === 'heic') return 'image/heic';
    if (extension === 'webp') return 'image/webp';
    return 'image/jpeg';
  }
}
