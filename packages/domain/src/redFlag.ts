import type {
  AnswerMap,
  RedFlagAction,
  RedFlagCondition,
  RedFlagResult,
  RedFlagRule,
} from '@hospital/shared';
import { RED_FLAG_RULES } from './red-flag-rules.js';

/** Нэг сонгосон шинж тэмдэг — DB-ээс ойлголтууд нь хамт ирнэ. */
export interface EvaluatedSymptom {
  symptomId: string;
  /** packages/domain/concepts.ts дахь ойлголтууд */
  concepts: string[];
  regionId?: string;
  nameMn?: string;
}

export interface RedFlagInput {
  symptoms: EvaluatedSymptom[];
  answers: AnswerMap;
}

export interface RedFlagOptions {
  /**
   * Клиникээр баталгаажаагүй дүрмийг ажиллуулах эсэх.
   * ⚠️ Production-д ЗААВАЛ false (үндсэн утга). Хөгжүүлэлт/демод true.
   */
  includeUnreviewed?: boolean;
  rules?: RedFlagRule[];
}

const EMERGENCY_ACTIONS: RedFlagAction[] = [
  { type: 'call', value: '103', labelMn: '103 руу залгах', style: 'danger' },
  {
    type: 'map',
    value: 'nearest-emergency',
    labelMn: 'Ойрын яаралтай тусламж харах',
    style: 'hollow',
  },
];

const URGENT_ACTIONS: RedFlagAction[] = [
  {
    type: 'navigate',
    value: '/consultation/board',
    labelMn: 'Эмчийн зөвлөгөө авах',
    style: 'danger',
  },
  { type: 'map', value: 'nearby-clinics', labelMn: 'Ойрын эмнэлэг харах', style: 'hollow' },
];

const NO_FLAG: RedFlagResult = {
  triggered: false,
  severity: null,
  ruleId: null,
  titleMn: null,
  bodyMn: null,
  matchedSymptomIds: [],
  actions: [],
};

/**
 * Нэг нөхцөлийг шалгана.
 * @returns тухайн нөхцөлийг хангасан шинж тэмдгийн ID-нууд, эсвэл null (таараагүй)
 */
function matchCondition(
  condition: RedFlagCondition,
  input: RedFlagInput,
  conceptIndex: Map<string, string[]>,
  regionIds: Set<string>,
): string[] | null {
  switch (condition.kind) {
    case 'concept': {
      const hits = condition.anyOf.flatMap((c) => conceptIndex.get(c) ?? []);
      return hits.length > 0 ? hits : null;
    }
    case 'notConcept': {
      const hit = condition.anyOf.some((c) => conceptIndex.has(c));
      return hit ? null : [];
    }
    case 'region': {
      return condition.anyOf.some((r) => regionIds.has(r)) ? [] : null;
    }
    case 'answer': {
      const given = input.answers[condition.questionId];
      // 'unknown' нь дүрмийг идэвхжүүлэхгүй — таамаглал дэвшүүлэхгүй.
      if (!given || given === 'unknown') return null;
      return condition.anyOf.includes(given) ? [] : null;
    }
  }
}

/**
 * Яаралтай шинжийг үнэлнэ.
 *
 * `emergency` дүрмүүд эхэлж шалгагдана; олдвол шууд буцаана.
 * Дараа нь `urgent`. Аль нь ч таарахгүй бол дохио өгөхгүй.
 */
export function evaluateRedFlags(
  input: RedFlagInput,
  options: RedFlagOptions = {},
): RedFlagResult {
  const rules = options.rules ?? RED_FLAG_RULES;
  const active = options.includeUnreviewed ? rules : rules.filter((r) => r.clinicallyReviewed);
  if (active.length === 0) return NO_FLAG;

  // ойлголт → түүнийг агуулсан шинж тэмдгийн ID-нууд
  const conceptIndex = new Map<string, string[]>();
  for (const symptom of input.symptoms) {
    for (const concept of symptom.concepts) {
      const list = conceptIndex.get(concept);
      if (list) list.push(symptom.symptomId);
      else conceptIndex.set(concept, [symptom.symptomId]);
    }
  }

  const regionIds = new Set(
    input.symptoms.map((s) => s.regionId).filter((r): r is string => Boolean(r)),
  );

  const evaluate = (rule: RedFlagRule): RedFlagResult | null => {
    const matched: string[] = [];
    for (const condition of rule.requires) {
      const hits = matchCondition(condition, input, conceptIndex, regionIds);
      if (hits === null) return null; // бүх нөхцөл биелэх ёстой (AND)
      matched.push(...hits);
    }
    return {
      triggered: true,
      severity: rule.severity,
      ruleId: rule.id,
      titleMn: rule.titleMn,
      bodyMn: rule.bodyMn,
      matchedSymptomIds: [...new Set(matched)],
      actions: rule.severity === 'emergency' ? EMERGENCY_ACTIONS : URGENT_ACTIONS,
    };
  };

  for (const rule of active) {
    if (rule.severity !== 'emergency') continue;
    const result = evaluate(rule);
    if (result) return result;
  }
  for (const rule of active) {
    if (rule.severity !== 'urgent') continue;
    const result = evaluate(rule);
    if (result) return result;
  }

  return NO_FLAG;
}

/**
 * `emergency` үед аялал/цаг захиалгын бүх урсгал түгжигдэнэ (PRD F-2.2).
 * Хэрэглэгч анхааруулгыг хаасан ч энэ түгжээ хэвээр үлдэнэ.
 */
export function blocksBooking(result: RedFlagResult): boolean {
  return result.severity === 'emergency';
}
