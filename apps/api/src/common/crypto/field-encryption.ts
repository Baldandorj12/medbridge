import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  ТАЛБАРЫН ТҮВШНИЙ ШИФРЛЭЛТ — эрүүл мэндийн эмзэг өгөгдөлд
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  AES-256-GCM. Шифрлэгдсэн утга дараах хэлбэртэй:
 *      v1:<iv-base64>:<authTag-base64>:<ciphertext-base64>
 *
 *  • GCM нь баталгаажуулалттай — өгөгдөл өөрчлөгдвөл тайлахад алдаа өгнө
 *  • IV бүр санамсаргүй → ижил утга өөр өөр шифр өгнө
 *  • Хувилбарын угтвар (`v1:`) → түлхүүр эргэлт хийхэд хуучныг таних боломжтой
 *
 *  ⚠️ Түлхүүр production-д KMS/Secret Manager-т байрлана, .env-д ХЭЗЭЭ Ч биш.
 *  ⚠️ Түлхүүр алдагдвал бүх эрүүл мэндийн өгөгдөл унших боломжгүй болно —
 *     нөөцлөх журам заавал байх ёстой.
 * ═══════════════════════════════════════════════════════════════════════════
 */

const ALGORITHM = 'aes-256-gcm';
const IV_BYTES = 12; // GCM-ийн стандарт
const KEY_BYTES = 32; // AES-256
const PREFIX = 'v1';

export class FieldEncryptionError extends Error {}

export class FieldEncryption {
  private readonly key: Buffer;
  private readonly indexKey: Buffer;

  constructor(encryptionKeyBase64: string, blindIndexKeyBase64: string) {
    this.key = FieldEncryption.parseKey(encryptionKeyBase64, 'FIELD_ENCRYPTION_KEY');
    this.indexKey = FieldEncryption.parseKey(blindIndexKeyBase64, 'BLIND_INDEX_KEY');
  }

  private static parseKey(value: string, name: string): Buffer {
    if (!value) {
      throw new FieldEncryptionError(
        `${name} тохируулаагүй байна. Үүсгэх: openssl rand -base64 32`,
      );
    }
    const key = Buffer.from(value, 'base64');
    if (key.length !== KEY_BYTES) {
      throw new FieldEncryptionError(
        `${name} нь 32 байт байх ёстой (base64), одоо ${key.length} байт байна.`,
      );
    }
    return key;
  }

  /** Тухайн утга аль хэдийн шифрлэгдсэн эсэх. */
  static isEncrypted(value: unknown): value is string {
    return typeof value === 'string' && value.startsWith(`${PREFIX}:`);
  }

  encrypt(plaintext: string | null | undefined): string | null {
    if (plaintext === null || plaintext === undefined) return null;
    if (FieldEncryption.isEncrypted(plaintext)) return plaintext; // давхар шифрлэхээс сэргийлнэ

    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv(ALGORITHM, this.key, iv);
    const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();

    return [
      PREFIX,
      iv.toString('base64'),
      authTag.toString('base64'),
      ciphertext.toString('base64'),
    ].join(':');
  }

  decrypt(value: string | null | undefined): string | null {
    if (value === null || value === undefined) return null;
    if (!FieldEncryption.isEncrypted(value)) return value; // шилжилтийн үеийн хуучин өгөгдөл

    const parts = value.split(':');
    if (parts.length !== 4) {
      throw new FieldEncryptionError('Шифрлэгдсэн утгын бүтэц буруу байна.');
    }
    const [, ivB64, tagB64, dataB64] = parts as [string, string, string, string];

    try {
      const decipher = createDecipheriv(ALGORITHM, this.key, Buffer.from(ivB64, 'base64'));
      decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
      return Buffer.concat([
        decipher.update(Buffer.from(dataB64, 'base64')),
        decipher.final(),
      ]).toString('utf8');
    } catch {
      // Тодорхой шалтгааныг задруулахгүй — өгөгдөл өөрчлөгдсөн эсвэл түлхүүр буруу.
      throw new FieldEncryptionError('Өгөгдөл тайлж чадсангүй.');
    }
  }

  /**
   * Хараагүй индекс (blind index) — шифрлэгдсэн талбараар ЯГ таарах хайлт хийхэд.
   *
   * Жишээ: утасны дугаараар хэрэглэгч олох. Шифр нь IV-ээс болж давтагдахгүй тул
   * шууд харьцуулах боломжгүй; HMAC нь тогтвортой утга өгнө.
   *
   * ⚠️ Хязгаарлалт: зөвхөн ЯГ таарах хайлт. Хэсэгчилсэн/дараалсан хайлт хийхгүй.
   * ⚠️ Давтамжийн шинжилгээнд эмзэг — цөөн боломжит утгатай талбарт хэрэглэхгүй
   *    (жишээ нь хүйс). Утас, регистр зэрэг өндөр энтропитой талбарт тохирно.
   */
  blindIndex(value: string): string {
    return createHmac('sha256', this.indexKey)
      .update(value.trim().toLowerCase())
      .digest('base64url');
  }
}
