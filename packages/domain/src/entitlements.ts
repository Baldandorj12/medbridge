import { PLAN_RANK, type Feature, type PlanId } from '@hospital/shared';

/**
 * Багцын эрхийн шалгалт.
 *
 * ⚠️ Клиент дээрх шалгалт зөвхөн UX-ийн төлөө (түгжээний дүрс харуулах).
 *    Эрх мэдлийн эх сурвалж нь ҮРГЭЛЖ backend guard байна.
 */

/** Боломж тус бүрд шаардагдах хамгийн доод багц. */
const FEATURE_MIN_PLAN: Record<Feature, PlanId> = {
  // Үнэгүй
  search_hospitals: 'free',
  submit_symptoms: 'free',
  view_recommendations: 'free',
  trip_preview: 'free',

  // Урьдчилсан шалгалт — 49,000₮
  mn_doctor_review: 'precheck',
  document_summary: 'precheck',
  department_hint: 'precheck',

  // Doctor Board — 180,000₮
  doctor_board: 'board',
  board_outcome: 'board',

  // Аяллын дэмжлэг — 390,000₮
  trip_planning: 'care',
  interpreter_priority: 'care',
  offline_travel_mode: 'care',
  post_care_followup: 'care',
};

export function planRank(plan: PlanId | null | undefined): number {
  if (!plan) return 0;
  return PLAN_RANK[plan] ?? 0;
}

/** Тухайн багц заасан боломжийг нээж байгаа эсэх. */
export function can(plan: PlanId | null | undefined, feature: Feature): boolean {
  return planRank(plan) >= planRank(FEATURE_MIN_PLAN[feature]);
}

/** Боломжийг нээхэд шаардагдах хамгийн доод багц. */
export function requiredPlanFor(feature: Feature): PlanId {
  return FEATURE_MIN_PLAN[feature];
}

/** Тухайн багцаар нээгдэх бүх боломж. */
export function featuresFor(plan: PlanId | null | undefined): Feature[] {
  return (Object.keys(FEATURE_MIN_PLAN) as Feature[]).filter((f) => can(plan, f));
}

/**
 * Аяллын төлөвлөлт нээгдэх эсэх (PRD F-7.1).
 * Хоёр нөхцөл: `care` багц БА board дүгнэлт `come` байх.
 */
export function isTripUnlocked(args: {
  plan: PlanId | null | undefined;
  boardOutcome: 'come' | 'tests' | 'watch' | 'emergency' | null | undefined;
}): boolean {
  return can(args.plan, 'trip_planning') && args.boardOutcome === 'come';
}
