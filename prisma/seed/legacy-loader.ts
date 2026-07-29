import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

/**
 * Прототипийн vanilla-JS файлуудыг унших туслах.
 *
 * `legacy-prototype/*.js` нь модуль биш, зүгээр `const X = {...}` скрипт тул
 * тусгаарлагдсан VM контекстэд ажиллуулж утгыг нь гаргаж авна.
 * Файлууд нь бидний өөрсдийн бичсэн, сүлжээ/файлын хандалтгүй тул аюулгүй.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
export const LEGACY_DIR = resolve(HERE, '../../legacy-prototype');

function runLegacyScript(fileName: string, exportNames: string[]): Record<string, unknown> {
  const source = readFileSync(resolve(LEGACY_DIR, fileName), 'utf8');
  const context: Record<string, unknown> = {};
  vm.createContext(context);

  // `const X = ...` нь контекстэд ил гарахгүй тул төгсгөлд тодорхой оноолт нэмнэ.
  const epilogue = exportNames.map((name) => `globalThis.${name} = ${name};`).join('\n');

  try {
    vm.runInContext(`${source}\n${epilogue}`, context, { timeout: 5000 });
  } catch (error) {
    throw new Error(
      `legacy-prototype/${fileName} уншихад алдаа гарлаа: ${(error as Error).message}`,
    );
  }

  for (const name of exportNames) {
    if (context[name] === undefined) {
      throw new Error(`legacy-prototype/${fileName} дотор '${name}' олдсонгүй`);
    }
  }
  return context;
}

// ─── Шинж тэмдгийн сан ──────────────────────────────────────────────────────

/** `[['Шинж тэмдэг'], ['Яаралтай шинж', 1]]` эсвэл `'@өөр_бүс'` алиас */
export type LegacySymptomEntry = [string] | [string, number];
export type LegacySymptomMap = Record<string, LegacySymptomEntry[] | string>;

export function loadSymptoms(): LegacySymptomMap {
  const ctx = runLegacyScript('symptoms-mn.js', ['SX']);
  return ctx.SX as LegacySymptomMap;
}

/**
 * Алиас (`'@face_gen'`) тайлж, бүс бүрд бодит жагсаалт буцаана.
 * Гинжин алиасыг дэмжинэ; давталт илэрвэл алдаа өгнө.
 */
export function resolveSymptomAliases(map: LegacySymptomMap): Record<string, LegacySymptomEntry[]> {
  const out: Record<string, LegacySymptomEntry[]> = {};

  for (const key of Object.keys(map)) {
    const seen = new Set<string>([key]);
    let current: string = key;
    let value = map[current];

    while (typeof value === 'string') {
      const target = value.replace(/^@/, '');
      if (seen.has(target)) {
        throw new Error(`Шинж тэмдгийн алиас давталтад орлоо: ${[...seen].join(' → ')} → ${target}`);
      }
      seen.add(target);
      current = target;
      value = map[current];
      if (value === undefined) {
        throw new Error(`'${key}' бүсийн алиас '@${target}' олдсонгүй`);
      }
    }
    out[key] = value;
  }
  return out;
}

// ─── Биеийн бүсийн каталог ──────────────────────────────────────────────────

export interface LegacyRegion {
  id: string;
  label: string;
  view: string;
  shape: 'polygon' | 'ellipse' | 'multiEllipse' | 'rect';
  points?: Array<[number, number]>;
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  items?: number[][];
  opens?: string;
}

export function loadRegionCatalog(): { regions: LegacyRegion[]; baseImages: unknown[] } {
  const raw = readFileSync(
    resolve(LEGACY_DIR, 'body-map-webmd-style/region-catalog.json'),
    'utf8',
  );
  return JSON.parse(raw);
}

// ─── Аппын өгөгдөл (эмнэлэг, багц, аялал) ───────────────────────────────────

export interface LegacyAppData {
  RATE: number;
  HOSPITALS: Array<{
    cn: string;
    mn: string;
    dept: string;
    addr: string;
    why: string;
    vName: number;
    vAddr: number;
    vWhy: number;
    tags: Array<[string, number]>;
    priceMin: number;
    priceMax: number;
    wait: number;
    dist: number;
    interp: boolean;
  }>;
  PLANS: Array<{
    id: string;
    name: string;
    price: number;
    unit: string;
    feats: Array<[string, number]>;
  }>;
  FLIGHTS: Array<{ t: string; d: string; p: number }>;
  HOTELS: Array<{ t: string; d: string; p: number }>;
  PICKUP: Array<{ t: string; d: string; p: number }>;
  INTERP: Array<{ t: string; d: string; p: number }>;
  PHRASES: Array<{ mn: string; cn: string; pp: string }>;
}

export function loadAppData(): LegacyAppData {
  const ctx = runLegacyScript('app-data.js', [
    'RATE',
    'HOSPITALS',
    'PLANS',
    'FLIGHTS',
    'HOTELS',
    'PICKUP',
    'INTERP',
    'PHRASES',
  ]);
  return ctx as unknown as LegacyAppData;
}

// ─── Туслах ─────────────────────────────────────────────────────────────────

/** Прототипийн 0/1 баталгаажуулалтын тэмдэглэгээ → схемийн enum */
export function toVerificationStatus(flag: number): 'verified' | 'mock' {
  return flag === 1 ? 'verified' : 'mock';
}
