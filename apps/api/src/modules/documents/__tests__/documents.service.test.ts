import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { DocumentsService } from '../documents.service.js';

function makeHarness() {
  const prisma: any = {
    patient: { findFirst: vi.fn(async () => ({ id: 'patient_1' })) },
    consultation: { findFirst: vi.fn(async () => ({ id: 'consultation_1' })) },
    document: {
      create: vi.fn(async ({ data }: any) => ({ id: 'doc_1', ...data })),
      findFirst: vi.fn(async () => ({ id: 'doc_1', storageKey: 'patients/patient_1/file.pdf' })),
    },
  };
  const storage = {
    createStorageKey: vi.fn(() => 'patients/patient_1/file.pdf'),
    createUploadUrl: vi.fn(() => ({
      uploadUrl: 'http://localhost:9000/hospital-documents/patients/patient_1/file.pdf',
      storageKey: 'patients/patient_1/file.pdf',
      expiresIn: 900,
    })),
    createDownloadUrl: vi.fn(() => ({
      downloadUrl: 'http://localhost:9000/hospital-documents/patients/patient_1/file.pdf',
      expiresIn: 900,
    })),
  };
  return { service: new DocumentsService(prisma as any, storage as any), prisma, storage };
}

describe('DocumentsService', () => {
  it('upload URL үүсгэхээс өмнө patient ownership шалгана', async () => {
    const { service, prisma, storage } = makeHarness();
    prisma.patient.findFirst.mockResolvedValueOnce(null);

    await expect(
      service.createUploadUrl('user_1', {
        patientId: 'patient_1',
        kind: 'diagnosis',
        mimeType: 'application/pdf',
        sizeBytes: 1000,
      }),
    ).rejects.toThrow(ForbiddenException);
    expect(storage.createUploadUrl).not.toHaveBeenCalled();
  });

  it('өөр patient prefix-тэй storageKey confirm хийхийг хориглоно', async () => {
    const { service, prisma } = makeHarness();

    await expect(
      service.confirm('user_1', {
        patientId: 'patient_1',
        kind: 'labResult',
        storageKey: 'patients/patient_2/file.pdf',
        checksum: 'sha256:abc',
      }),
    ).rejects.toThrow(ForbiddenException);
    expect(prisma.document.create).not.toHaveBeenCalled();
  });

  it('өөр patient-ийн consultation-д document холбохгүй', async () => {
    const { service, prisma } = makeHarness();
    prisma.consultation.findFirst.mockResolvedValueOnce(null);

    await expect(
      service.confirm('user_1', {
        patientId: 'patient_1',
        consultationId: 'consultation_1',
        kind: 'labResult',
        storageKey: 'patients/patient_1/file.pdf',
        checksum: 'sha256:abc',
      }),
    ).rejects.toThrow(ForbiddenException);
    expect(prisma.document.create).not.toHaveBeenCalled();
  });

  it('download URL зөвхөн өөрийн document дээр үүснэ', async () => {
    const { service, prisma, storage } = makeHarness();
    prisma.document.findFirst.mockResolvedValueOnce(null);

    await expect(service.downloadUrl('user_1', 'doc_1')).rejects.toThrow(NotFoundException);
    expect(storage.createDownloadUrl).not.toHaveBeenCalled();
  });
});
