/**
 * Аль модель, аль талбар шифрлэгдэхийг НЭГ цэгт тодорхойлно.
 *
 * `prisma/schema.prisma` дотор эдгээр талбарууд `/// @encrypted` тэмдэглэгээтэй.
 * Хоёрын хооронд зөрөө гаргахгүйн тулд `encrypted-fields.test.ts` схемийг
 * уншиж энэ жагсаалттай тулгана — зөрвөл тест унана.
 *
 * ⚠️ Шинэ эрүүл мэндийн талбар нэмэхдээ ЗААВАЛ энд бүртгэнэ.
 *    Мартвал өгөгдөл задгай хадгалагдана.
 */
export const ENCRYPTED_FIELDS: Record<string, readonly string[]> = {
  Patient: ['name'],
  Document: ['title', 'note'],
  Consultation: ['freeText', 'transcript'],
  BoardRequest: ['internalNotes'],
  BoardOutcome: ['summaryMn'],
} as const;

export function encryptedFieldsOf(model: string): readonly string[] {
  return ENCRYPTED_FIELDS[model] ?? [];
}

export function isEncryptedField(model: string, field: string): boolean {
  return encryptedFieldsOf(model).includes(field);
}
