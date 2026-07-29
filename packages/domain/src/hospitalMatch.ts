import type { Hospital, HospitalFilters, RankedHospital } from '@hospital/shared';
import { CLINICAL_CONCEPTS as C } from './concepts.js';

/**
 * Зовиур → тасаг → эмнэлэг эрэмбэлэлт.
 *
 * MVP-д дүрэмд суурилсан, ТАЙЛБАРЛАГДАХ загвар. Хэрэглэгчид "яагаад энэ
 * эмнэлэг вэ" гэдгийг үзүүлэх шаардлагатай тул ил тод байх нь чухал.
 * Хожим сурах загвар нэмэхдээ энэ интерфэйсийг хадгална.
 */

export interface MatchInput {
  /** Сонгосон биеийн бүсүүд (region-catalog.json дахь ID) */
  regionIds: string[];
  /** Сонгосон шинж тэмдгүүдийн клиник ойлголтууд */
  concepts: string[];
}

/** Биеийн бүс → холбогдох тасаг. ID нь region-catalog.json-той нийцнэ. */
const REGION_TO_DEPARTMENT: Record<string, string[]> = {
  // Толгой, нүүр
  head: ['neurology'],
  head_back: ['neurology'],
  forehead: ['neurology', 'ent'],
  temple: ['neurology'],
  eyes: ['ophthalmology'],
  ears: ['ent'],
  nose: ['ent'],
  throat: ['ent'],
  teeth: ['dentistry'],
  jaw: ['dentistry', 'ent'],

  // Хүзүү
  thyroid: ['endocrinology'],
  neck_front: ['ent', 'orthopedics'],
  neck_back: ['orthopedics', 'neurology'],

  // Цээж
  chest: ['cardiology', 'pulmonology'],
  chest_gw: ['cardiology', 'pulmonology'],
  sternum: ['cardiology'],
  ribs: ['orthopedics', 'pulmonology'],
  breast_l: ['breast-surgery', 'oncology'],
  breast_r: ['breast-surgery', 'oncology'],

  // Хэвлий
  epigastric: ['gastroenterology'],
  upper_abd: ['gastroenterology'],
  abd_gw: ['gastroenterology'],
  ruq: ['hepatology', 'gastroenterology'],
  luq: ['gastroenterology'],
  flank: ['nephrology', 'urology'],
  navel: ['general-surgery', 'gastroenterology'],
  lower_abd: ['gastroenterology', 'gynecology'],
  pelvis_gw: ['gastroenterology', 'gynecology'],
  rlq: ['general-surgery', 'gastroenterology'],
  llq: ['gastroenterology'],
  suprapubic: ['urology'],
  genital: ['urology', 'gynecology'],
  groin_l: ['general-surgery', 'urology'],
  groin_r: ['general-surgery', 'urology'],

  // Нуруу
  spine: ['orthopedics', 'neurology'],
  upper_back: ['orthopedics'],
  mid_back: ['orthopedics'],
  lower_back: ['orthopedics', 'neurology'],
  kidney: ['nephrology', 'urology'],
  tailbone: ['orthopedics'],

  // Мөч
  shoulder_l: ['orthopedics'],
  shoulder_r: ['orthopedics'],
  knee_l: ['orthopedics'],
  knee_r: ['orthopedics'],
  ankle_l: ['orthopedics'],
  ankle_r: ['orthopedics'],
  calf_l: ['vascular-surgery', 'orthopedics'],
  calf_r: ['vascular-surgery', 'orthopedics'],
  legs_gw: ['orthopedics', 'vascular-surgery'],

  // Ерөнхий
  general: ['general-internal'],
  skin: ['dermatology'],
  mental: ['psychiatry'],
};

/** Клиник ойлголт → тасаг. Бүсийн дохиооос ХҮЧТЭЙ (илүү тодорхой). */
const CONCEPT_TO_DEPARTMENT: Record<string, string[]> = {
  [C.CHEST_PAIN_PRESSURE]: ['cardiology'],
  [C.CHEST_PAIN_RADIATING]: ['cardiology'],
  [C.PALPITATIONS]: ['cardiology'],
  [C.DYSPNEA]: ['pulmonology', 'cardiology'],
  [C.DYSPNEA_AT_REST]: ['cardiology', 'pulmonology'],
  [C.HEMOPTYSIS]: ['pulmonology'],

  [C.PAIN_AFTER_EATING]: ['gastroenterology'],
  [C.PAIN_AFTER_FATTY_FOOD]: ['hepatology', 'general-surgery'],
  [C.JAUNDICE]: ['hepatology', 'gastroenterology'],
  [C.HEMATEMESIS]: ['gastroenterology'],
  [C.MELENA]: ['gastroenterology'],
  [C.RLQ_MIGRATING_PAIN]: ['general-surgery'],

  [C.FOCAL_WEAKNESS]: ['neurology'],
  [C.FACIAL_DROOP]: ['neurology'],
  [C.SPEECH_DIFFICULTY]: ['neurology'],
  [C.THUNDERCLAP_HEADACHE]: ['neurology'],
  [C.SUDDEN_VISION_LOSS]: ['ophthalmology', 'neurology'],
  [C.CONFUSION]: ['neurology'],

  [C.EXCESSIVE_THIRST]: ['endocrinology'],
  [C.UNEXPLAINED_WEIGHT_LOSS]: ['general-internal', 'oncology'],
  [C.BREAST_LUMP]: ['breast-surgery', 'oncology'],
  [C.CALF_SWELLING_WARM]: ['vascular-surgery'],
  [C.SUICIDAL_IDEATION]: ['psychiatry'],
};

const WEIGHTS = {
  departmentMatch: 50,
  departmentStrength: 30,
  interpreter: 8,
  waitTime: 7,
  price: 5,
} as const;

const REGION_SIGNAL = 1;
const CONCEPT_SIGNAL = 3;

function candidateDepartments(input: MatchInput): Map<string, number> {
  const scores = new Map<string, number>();
  const add = (dept: string, weight: number) =>
    scores.set(dept, (scores.get(dept) ?? 0) + weight);

  for (const regionId of input.regionIds) {
    for (const dept of REGION_TO_DEPARTMENT[regionId] ?? []) add(dept, REGION_SIGNAL);
  }
  for (const concept of input.concepts) {
    for (const dept of CONCEPT_TO_DEPARTMENT[concept] ?? []) add(dept, CONCEPT_SIGNAL);
  }
  return scores;
}

function normalizeInverse(value: number | null | undefined, max: number): number {
  if (value == null || max <= 0) return 0.5;
  return Math.max(0, Math.min(1, 1 - value / max));
}

export function rankHospitals(
  input: MatchInput,
  hospitals: Hospital[],
  filters: HospitalFilters = {},
): RankedHospital[] {
  const deptScores = candidateDepartments(input);
  const topScore = Math.max(1, ...deptScores.values());

  const maxWait = Math.max(1, ...hospitals.map((h) => h.waitHours ?? 0));
  const maxPrice = Math.max(1, ...hospitals.map((h) => h.priceMaxCny ?? 0));

  let scored = hospitals.map((hospital) => {
    let best: { id: string; nameMn: string; strength: number; affinity: number } | null = null;

    for (const dept of hospital.departments) {
      const affinity = deptScores.get(dept.id) ?? 0;
      if (affinity === 0) continue;
      const better =
        !best ||
        affinity > best.affinity ||
        (affinity === best.affinity && dept.strength > best.strength);
      if (better) {
        best = { id: dept.id, nameMn: dept.nameMn, strength: dept.strength, affinity };
      }
    }

    const score =
      WEIGHTS.departmentMatch * (best ? best.affinity / topScore : 0) +
      WEIGHTS.departmentStrength * (best ? best.strength / 100 : 0) +
      WEIGHTS.interpreter * (hospital.hasInterpreterMn ? 1 : 0) +
      WEIGHTS.waitTime * normalizeInverse(hospital.waitHours, maxWait) +
      WEIGHTS.price * normalizeInverse(hospital.priceMaxCny, maxPrice);

    return {
      hospital,
      score,
      matchedDepartmentId: best?.id ?? null,
      reasonMn: buildReason(hospital, best),
    };
  });

  if (filters.interpreterOnly) {
    scored = scored.filter((s) => s.hospital.hasInterpreterMn);
  }

  switch (filters.sort) {
    case 'wait':
      scored.sort((a, b) => (a.hospital.waitHours ?? 9999) - (b.hospital.waitHours ?? 9999));
      break;
    case 'price':
      scored.sort((a, b) => (a.hospital.priceMinCny ?? 99999) - (b.hospital.priceMinCny ?? 99999));
      break;
    case 'distance':
      scored.sort((a, b) => (a.hospital.distanceKm ?? 9999) - (b.hospital.distanceKm ?? 9999));
      break;
    default:
      scored.sort((a, b) => b.score - a.score);
  }

  return scored.map((s, index) => ({ ...s, rank: index + 1 }));
}

function buildReason(
  hospital: Hospital,
  dept: { nameMn: string; strength: number } | null,
): string {
  const parts: string[] = [];

  if (dept) {
    parts.push(
      dept.strength >= 80
        ? `${dept.nameMn} тасгаараа онцгой хүчтэй`
        : `${dept.nameMn} тасаг таны зовиурт тохирно`,
    );
  }
  if (hospital.rationaleMn) parts.push(hospital.rationaleMn);
  if (hospital.hasInterpreterMn) parts.push('Монгол орчуулагч боломжтой');
  if (hospital.waitHours != null && hospital.waitHours <= 24) parts.push('Хүлээлт богино');

  return parts.join('. ') || 'Ерөнхий үзлэгт тохиромжтой.';
}
