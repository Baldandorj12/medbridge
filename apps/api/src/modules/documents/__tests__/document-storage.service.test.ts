import { describe, expect, it } from 'vitest';
import { DocumentStorageService } from '../document-storage.service.js';

function makeService() {
  return new DocumentStorageService({
    get: (key: string) =>
      ({
        S3_ENDPOINT: 'http://localhost:9000',
        S3_BUCKET: 'hospital-documents',
        S3_REGION: 'auto',
        S3_ACCESS_KEY_ID: 'access',
        S3_SECRET_ACCESS_KEY: 'secret',
        S3_FORCE_PATH_STYLE: 'true',
      })[key],
  } as any);
}

describe('DocumentStorageService', () => {
  it('patient prefix-тэй тогтвортой storage key үүсгэнэ', () => {
    const service = makeService();
    expect(service.createStorageKey('patient_1', 'application/pdf')).toMatch(
      /^patients\/patient_1\/[0-9a-f-]+\.pdf$/,
    );
  });

  it('S3-compatible signed PUT URL үүсгэнэ', () => {
    const service = makeService();
    const result = service.createUploadUrl({
      storageKey: 'patients/patient_1/file.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 1000,
    });

    expect(result.expiresIn).toBe(900);
    expect(result.uploadUrl).toContain('/hospital-documents/patients/patient_1/file.pdf');
    expect(result.uploadUrl).toContain('X-Amz-Signature=');
  });
});
