import { createHash, createHmac, randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/heic': 'heic',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};

@Injectable()
export class DocumentStorageService {
  constructor(private readonly config: ConfigService) {}

  createStorageKey(patientId: string, mimeType: string): string {
    const extension = MIME_EXTENSIONS[mimeType] ?? 'bin';
    return `patients/${patientId}/${randomUUID()}.${extension}`;
  }

  createUploadUrl(input: { storageKey: string; mimeType: string; sizeBytes: number }) {
    return {
      uploadUrl: this.presign('PUT', input.storageKey, 15 * 60, {
        'content-type': input.mimeType,
        'content-length': String(input.sizeBytes),
      }),
      storageKey: input.storageKey,
      expiresIn: 15 * 60,
    };
  }

  createDownloadUrl(storageKey: string) {
    return {
      downloadUrl: this.presign('GET', storageKey, 15 * 60),
      expiresIn: 15 * 60,
    };
  }

  private presign(method: 'GET' | 'PUT', storageKey: string, expiresIn: number, headers: Record<string, string> = {}) {
    const endpoint = this.config.get<string>('S3_ENDPOINT') ?? 'http://localhost:9000';
    const bucket = this.config.get<string>('S3_BUCKET') ?? 'hospital-documents';
    const region = this.config.get<string>('S3_REGION') ?? 'auto';
    const accessKeyId = this.config.get<string>('S3_ACCESS_KEY_ID') ?? '';
    const secretAccessKey = this.config.get<string>('S3_SECRET_ACCESS_KEY') ?? '';
    const forcePathStyle = (this.config.get<string>('S3_FORCE_PATH_STYLE') ?? 'true') === 'true';

    const now = new Date();
    const date = now.toISOString().slice(0, 10).replace(/-/g, '');
    const amzDate = `${date}T${now.toISOString().slice(11, 19).replace(/:/g, '')}Z`;
    const credentialScope = `${date}/${region}/s3/aws4_request`;
    const baseUrl = new URL(endpoint);
    const host = forcePathStyle ? baseUrl.host : `${bucket}.${baseUrl.host}`;
    const objectPath = storageKey.split('/').map(encodeURIComponent).join('/');
    const canonicalUri = forcePathStyle ? `/${bucket}/${objectPath}` : `/${objectPath}`;
    const signedHeaders = ['host', ...Object.keys(headers).sort()].join(';');

    const params = new URLSearchParams({
      'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
      'X-Amz-Credential': `${accessKeyId}/${credentialScope}`,
      'X-Amz-Date': amzDate,
      'X-Amz-Expires': String(expiresIn),
      'X-Amz-SignedHeaders': signedHeaders,
    });

    const canonicalHeaders =
      `host:${host}\n` +
      Object.entries(headers)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, value]) => `${key}:${value.trim()}\n`)
        .join('');
    const canonicalRequest = [
      method,
      canonicalUri,
      params.toString(),
      canonicalHeaders,
      signedHeaders,
      'UNSIGNED-PAYLOAD',
    ].join('\n');
    const stringToSign = [
      'AWS4-HMAC-SHA256',
      amzDate,
      credentialScope,
      createHash('sha256').update(canonicalRequest).digest('hex'),
    ].join('\n');
    const signature = createHmac('sha256', this.signingKey(secretAccessKey, date, region))
      .update(stringToSign)
      .digest('hex');
    params.set('X-Amz-Signature', signature);

    baseUrl.host = host;
    baseUrl.pathname = canonicalUri;
    baseUrl.search = params.toString();
    return baseUrl.toString();
  }

  private signingKey(secret: string, date: string, region: string): Buffer {
    const dateKey = createHmac('sha256', `AWS4${secret}`).update(date).digest();
    const regionKey = createHmac('sha256', dateKey).update(region).digest();
    const serviceKey = createHmac('sha256', regionKey).update('s3').digest();
    return createHmac('sha256', serviceKey).update('aws4_request').digest();
  }
}
