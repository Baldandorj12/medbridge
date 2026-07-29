import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ENCRYPTED_FIELDS } from '../encrypted-fields.js';

/**
 * Схем дэх `/// @encrypted` тэмдэглэгээ ба `ENCRYPTED_FIELDS` жагсаалт
 * ҮРГЭЛЖ ижил байх ёстой.
 *
 * Зөрөх нь хоёр талдаа аюултай:
 *  • Схемд тэмдэглэсэн ч жагсаалтад байхгүй → өгөгдөл ЗАДГАЙ хадгалагдана
 *  • Жагсаалтад байгаа ч схемд байхгүй → буруу талбар шифрлэгдэж хайлт эвдэрнэ
 */

const SCHEMA_PATH = resolve(process.cwd(), '../../prisma/schema.prisma');

/** Схемээс `/// @encrypted` тэмдэглэгээтэй талбаруудыг олж авна. */
function parseSchemaEncryptedFields(): Record<string, string[]> {
  const source = readFileSync(SCHEMA_PATH, 'utf8');
  const result: Record<string, string[]> = {};

  let currentModel: string | null = null;

  for (const rawLine of source.split('\n')) {
    const line = rawLine.trim();

    const modelMatch = /^model\s+(\w+)\s*\{/.exec(line);
    if (modelMatch) {
      currentModel = modelMatch[1]!;
      continue;
    }
    if (line === '}') {
      currentModel = null;
      continue;
    }
    if (!currentModel || !line.includes('/// @encrypted')) continue;

    const fieldMatch = /^(\w+)\s+/.exec(line);
    if (fieldMatch) {
      (result[currentModel] ??= []).push(fieldMatch[1]!);
    }
  }
  return result;
}

describe('ENCRYPTED_FIELDS ба schema.prisma синхрон эсэх', () => {
  const fromSchema = parseSchemaEncryptedFields();

  it('схемээс дор хаяж нэг тэмдэглэгээ уншсан (парсер ажиллаж байна)', () => {
    expect(Object.keys(fromSchema).length).toBeGreaterThan(0);
  });

  it('ижил моделиудыг хамарсан', () => {
    expect(Object.keys(fromSchema).sort()).toEqual(Object.keys(ENCRYPTED_FIELDS).sort());
  });

  it('модель бүрд ижил талбаруудтай', () => {
    for (const [model, fields] of Object.entries(fromSchema)) {
      expect([...(ENCRYPTED_FIELDS[model] ?? [])].sort(), `${model} загварт зөрүү`).toEqual(
        [...fields].sort(),
      );
    }
  });
});

describe('шифрлэгдэх талбаруудын хамрах хүрээ', () => {
  it('өвчтөний нэр шифрлэгдэнэ', () => {
    expect(ENCRYPTED_FIELDS.Patient).toContain('name');
  });

  it('зовиурын чөлөөт текст шифрлэгдэнэ', () => {
    expect(ENCRYPTED_FIELDS.Consultation).toContain('freeText');
    expect(ENCRYPTED_FIELDS.Consultation).toContain('transcript');
  });

  it('эмчийн дүгнэлт шифрлэгдэнэ', () => {
    expect(ENCRYPTED_FIELDS.BoardOutcome).toContain('summaryMn');
  });

  it('дотоод тэмдэглэл шифрлэгдэнэ', () => {
    expect(ENCRYPTED_FIELDS.BoardRequest).toContain('internalNotes');
  });

  it('шифрлэгдсэн талбар хайлтын түлхүүр болж болохгүй', () => {
    // ID, гадаад түлхүүр, огноо зэрэг холбоо тогтоох талбар шифрлэгдвэл
    // холбоос эвдэрнэ. Ийм талбар жагсаалтад байх ёсгүй.
    const FORBIDDEN = ['id', 'userId', 'patientId', 'consultationId', 'createdAt', 'updatedAt'];
    for (const [model, fields] of Object.entries(ENCRYPTED_FIELDS)) {
      for (const field of fields) {
        expect(FORBIDDEN, `${model}.${field} нь холбоос/түлхүүр талбар`).not.toContain(field);
      }
    }
  });
});
