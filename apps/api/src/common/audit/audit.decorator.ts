import { SetMetadata } from '@nestjs/common';

export const AUDIT_METADATA = 'audit:metadata';

export interface AuditMetadata {
  /** Жишээ: 'consultation.read', 'document.download_url_issued' */
  action: string;
  resourceType: string;
  /** Аль route параметр нь нөөцийн ID вэ (үндсэн: 'id') */
  resourceIdParam?: string;
  /** Query параметрийг аудитад хадгалах эсэх (эмзэг талбарууд шүүгдэнэ) */
  includeQuery?: boolean;
}

/**
 * Тухайн endpoint-ийн хандалтыг аудит логт бүртгэнэ.
 *
 * Эрүүл мэндийн өгөгдөл буцаадаг БҮХ endpoint-д заавал тавина.
 * API гэрээний §11-д заавал бүртгэгдэх үйлдлүүдийн жагсаалт бий.
 *
 * @example
 * ＠Audit({ action: 'consultation.read', resourceType: 'Consultation' })
 * ＠Get(':id')
 * findOne(＠Param('id') id: string) { ... }
 */
export const Audit = (metadata: AuditMetadata) => SetMetadata(AUDIT_METADATA, metadata);
