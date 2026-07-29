import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { FieldEncryption, FieldEncryptionError } from '../field-encryption.js';

const KEY = randomBytes(32).toString('base64');
const INDEX_KEY = randomBytes(32).toString('base64');

function make() {
  return new FieldEncryption(KEY, INDEX_KEY);
}

describe('FieldEncryption — тохиргоо', () => {
  it('түлхүүргүй бол тодорхой алдаа өгнө', () => {
    expect(() => new FieldEncryption('', INDEX_KEY)).toThrow(/FIELD_ENCRYPTION_KEY/);
  });

  it('түлхүүр 32 байт биш бол татгалзана', () => {
    const short = randomBytes(16).toString('base64');
    expect(() => new FieldEncryption(short, INDEX_KEY)).toThrow(/32 байт/);
  });
});

describe('шифрлэх / тайлах', () => {
  it('шифрлээд буцааж тайлна', () => {
    const fe = make();
    const text = 'Хэвлийн дээд хэсэг — хоолны дараа өвдөх';
    expect(fe.decrypt(fe.encrypt(text))).toBe(text);
  });

  it('null, undefined-ийг null болгоно', () => {
    const fe = make();
    expect(fe.encrypt(null)).toBeNull();
    expect(fe.encrypt(undefined)).toBeNull();
    expect(fe.decrypt(null)).toBeNull();
  });

  it('хоосон мөрийг зөв боловсруулна', () => {
    const fe = make();
    expect(fe.decrypt(fe.encrypt(''))).toBe('');
  });

  it('шифр нь эх текстийг агуулахгүй', () => {
    const fe = make();
    const cipher = fe.encrypt('Элэгний өөхлөлт, II зэрэг')!;
    expect(cipher).not.toContain('Элэг');
    expect(cipher.startsWith('v1:')).toBe(true);
  });

  it('ижил утга бүр өөр шифр өгнө (IV санамсаргүй)', () => {
    const fe = make();
    expect(fe.encrypt('Батболд')).not.toBe(fe.encrypt('Батболд'));
  });

  it('давхар шифрлэхгүй', () => {
    const fe = make();
    const once = fe.encrypt('тест')!;
    expect(fe.encrypt(once)).toBe(once);
  });

  it('шифрлэгдээгүй хуучин утгыг хэвээр буцаана', () => {
    const fe = make();
    expect(fe.decrypt('хуучин задгай утга')).toBe('хуучин задгай утга');
  });

  it('монгол, хятад, emoji-г алдагдуулахгүй', () => {
    const fe = make();
    for (const text of ['Дулмаа', '复旦大学附属中山医院', 'ᠮᠣᠩᠭᠣᠯ', '🏥']) {
      expect(fe.decrypt(fe.encrypt(text))).toBe(text);
    }
  });
});

describe('өөрчлөлт илрүүлэлт (GCM)', () => {
  it('шифр өөрчлөгдвөл тайлахгүй', () => {
    const fe = make();
    const cipher = fe.encrypt('эмзэг өгөгдөл')!;
    const parts = cipher.split(':');
    const data = Buffer.from(parts[3]!, 'base64');
    data[0] = data[0]! ^ 0xff; // нэг бит эргүүлнэ
    parts[3] = data.toString('base64');

    expect(() => fe.decrypt(parts.join(':'))).toThrow(FieldEncryptionError);
  });

  it('authTag өөрчлөгдвөл тайлахгүй', () => {
    const fe = make();
    const parts = fe.encrypt('эмзэг өгөгдөл')!.split(':');
    parts[2] = Buffer.from(randomBytes(16)).toString('base64');
    expect(() => fe.decrypt(parts.join(':'))).toThrow(FieldEncryptionError);
  });

  it('өөр түлхүүрээр тайлахгүй', () => {
    const cipher = make().encrypt('эмзэг өгөгдөл')!;
    const other = new FieldEncryption(randomBytes(32).toString('base64'), INDEX_KEY);
    expect(() => other.decrypt(cipher)).toThrow(FieldEncryptionError);
  });

  it('бүтэц эвдэрсэн утгыг татгалзана', () => {
    const fe = make();
    expect(() => fe.decrypt('v1:зөвхөн:хоёр')).toThrow(/бүтэц/);
  });

  it('алдааны мессеж нууц мэдээлэл задруулахгүй', () => {
    const fe = make();
    const other = new FieldEncryption(randomBytes(32).toString('base64'), INDEX_KEY);
    const cipher = fe.encrypt('маш эмзэг оношийн мэдээлэл')!;
    try {
      other.decrypt(cipher);
      expect.unreachable();
    } catch (error) {
      expect((error as Error).message).not.toContain('оношийн');
      expect((error as Error).message).toBe('Өгөгдөл тайлж чадсангүй.');
    }
  });
});

describe('blindIndex — шифрлэгдсэн талбараар хайх', () => {
  it('ижил утга ижил индекс өгнө', () => {
    const fe = make();
    expect(fe.blindIndex('+97699112233')).toBe(fe.blindIndex('+97699112233'));
  });

  it('өөр утга өөр индекс өгнө', () => {
    const fe = make();
    expect(fe.blindIndex('+97699112233')).not.toBe(fe.blindIndex('+97699112234'));
  });

  it('хоосон зай, том жижиг үсгийг ялгахгүй', () => {
    const fe = make();
    expect(fe.blindIndex('  Батболд  ')).toBe(fe.blindIndex('батболд'));
  });

  it('индекс нь эх утгыг агуулахгүй', () => {
    const fe = make();
    expect(fe.blindIndex('+97699112233')).not.toContain('9911');
  });

  it('өөр түлхүүр өөр индекс өгнө', () => {
    const a = make();
    const b = new FieldEncryption(KEY, randomBytes(32).toString('base64'));
    expect(a.blindIndex('+97699112233')).not.toBe(b.blindIndex('+97699112233'));
  });
});
