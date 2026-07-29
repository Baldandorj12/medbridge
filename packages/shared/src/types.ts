/**
 * Домэйн төрлүүд — backend, вэб, мобайл гурав хуваалцана.
 * Prisma схемтэй нэг мөр байлгана.
 */

// ─── Хэрэглэгч ──────────────────────────────────────────────────────────────

export type Role = 'patient' | 'doctor' | 'coordinator' | 'admin';

export type RelationType = 'self' | 'parent' | 'child' | 'spouse' | 'sibling' | 'other';

export const RELATION_LABEL_MN: Record<RelationType, string> = {
  self: 'Өөрөө',
  parent: 'Эцэг эх',
  child: 'Хүүхэд',
  spouse: 'Эхнэр / нөхөр',
  sibling: 'Ах дүү',
  other: 'Бусад',
};

export type Sex = 'male' | 'female' | 'other';

export interface Patient {
  id: string;
  relation: RelationType;
  name: string;
  birthYear?: number | null;
  sex?: Sex | null;
  phone?: string | null;
}

// ─── Багц ───────────────────────────────────────────────────────────────────

export type PlanId = 'free' | 'precheck' | 'board' | 'care';

/** Багцын шатлал — дээд нь доод бүх эрхийг агуулна. */
export const PLAN_RANK: Record<PlanId, number> = {
  free: 1,
  precheck: 2,
  board: 3,
  care: 4,
};

/** Багцаар хамгаалагдсан боломжууд. */
export type Feature =
  | 'search_hospitals'
  | 'submit_symptoms'
  | 'view_recommendations'
  | 'trip_preview'
  | 'mn_doctor_review'
  | 'document_summary'
  | 'department_hint'
  | 'doctor_board'
  | 'board_outcome'
  | 'trip_planning'
  | 'interpreter_priority'
  | 'offline_travel_mode'
  | 'post_care_followup';

// ─── Биеийн зураглал ────────────────────────────────────────────────────────

export type BodyView = 'body-front' | 'body-back' | 'head-front';

export interface BodyRegion {
  id: string;
  parentId: string | null;
  view: BodyView;
  nameMn: string;
  nameCn?: string | null;
  nameLatin?: string | null;
  a11yLabel?: string | null;
  hitArea?: HitArea | null;
  children?: BodyRegion[];
}

export type HitArea =
  | { type: 'polygon'; points: Array<[number, number]> }
  | { type: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { type: 'circle'; cx: number; cy: number; r: number }
  | { type: 'rect'; x: number; y: number; w: number; h: number };

export type Severity = 'mild' | 'moderate' | 'severe';

export interface Symptom {
  id: string;
  nameMn: string;
  nameCn?: string | null;
  descMn?: string | null;
  redFlagWeight: number;
}

export interface SelectedRegion {
  regionId: string;
  symptoms: Array<{
    symptomId: string;
    severity?: Severity;
    durationDays?: number;
  }>;
}

// ─── Асуулт ─────────────────────────────────────────────────────────────────

export interface QuestionOption {
  value: string;
  labelMn: string;
  /** Улаан тугийн үнэлгээнд оруулах нэмэлт жин */
  redFlagWeight?: number;
}

export interface Question {
  id: string;
  /** Аль шинж тэмдгээс үүдэн гарсан */
  sourceSymptomIds: string[];
  promptMn: string;
  helpMn?: string;
  options: QuestionOption[];
  /** 'Мэдэхгүй' сонголт үргэлж байх ёстой (PRD F-1.4) */
  allowUnknown: true;
}

export type AnswerMap = Record<string, string>;

// ─── Улаан туг ──────────────────────────────────────────────────────────────

export type RedFlagSeverity = 'emergency' | 'urgent';

export interface RedFlagRule {
  id: string;
  severity: RedFlagSeverity;
  titleMn: string;
  bodyMn: string;
  /** Дүрэм идэвхжих нөхцөл — бүх нөхцөл биелэх ёстой (AND) */
  requires: RedFlagCondition[];
  /** Эмнэлгийн мэргэжилтэн хянасан эсэх */
  clinicallyReviewed: boolean;
  reviewedBy?: string;
  reviewedAt?: string;
}

export type RedFlagCondition =
  /** Клиник ойлголт — дүрмийн үндсэн хэлбэр (packages/domain/concepts.ts) */
  | { kind: 'concept'; anyOf: string[] }
  /** Тухайн асуултын хариулт. 'unknown' хэзээ ч тоологдохгүй. */
  | { kind: 'answer'; questionId: string; anyOf: string[] }
  /** Биеийн бүс — ойлголттой хамт нарийвчлахад */
  | { kind: 'region'; anyOf: string[] }
  /** Дүрэм идэвхжихгүй байх нөхцөл (сөрөг шалгуур) */
  | { kind: 'notConcept'; anyOf: string[] };

export interface RedFlagResult {
  triggered: boolean;
  severity: RedFlagSeverity | null;
  ruleId: string | null;
  titleMn: string | null;
  bodyMn: string | null;
  matchedSymptomIds: string[];
  actions: RedFlagAction[];
}

export interface RedFlagAction {
  type: 'call' | 'map' | 'navigate';
  value: string;
  labelMn: string;
  style: 'danger' | 'hollow';
}

// ─── Эмнэлэг ────────────────────────────────────────────────────────────────

export type VerificationStatus = 'verified' | 'unverified' | 'mock';

export interface Hospital {
  id: string;
  nameCn: string;
  nameMn: string;
  addressCn: string;
  addressMn?: string | null;
  branch?: string | null;
  rationaleMn?: string | null;
  priceMinCny?: number | null;
  priceMaxCny?: number | null;
  waitHours?: number | null;
  distanceKm?: number | null;
  hasInterpreterMn: boolean;
  nameStatus: VerificationStatus;
  addressStatus: VerificationStatus;
  rationaleStatus: VerificationStatus;
  tags: Array<{ labelMn: string; status: VerificationStatus }>;
  departments: Array<{ id: string; nameMn: string; nameCn: string; strength: number }>;
}

export interface RankedHospital {
  hospital: Hospital;
  rank: number;
  score: number;
  reasonMn: string;
  matchedDepartmentId: string | null;
}

export interface HospitalFilters {
  sort?: 'wait' | 'price' | 'distance' | null;
  interpreterOnly?: boolean;
}

// ─── Doctor Board ───────────────────────────────────────────────────────────

export type BoardStage =
  | 'submitted'
  | 'documentsReview'
  | 'mnDoctorReview'
  | 'schedulingCn'
  | 'scheduled'
  | 'consultationDone'
  | 'planReady';

export const BOARD_STAGE_ORDER: BoardStage[] = [
  'submitted',
  'documentsReview',
  'mnDoctorReview',
  'schedulingCn',
  'scheduled',
  'consultationDone',
  'planReady',
];

export const BOARD_STAGE_LABEL_MN: Record<BoardStage, { title: string; desc: string }> = {
  submitted: { title: 'Хүсэлт илгээгдсэн', desc: 'Таны хүсэлт манай багт хүрлээ.' },
  documentsReview: {
    title: 'Бичиг баримт шалгаж байна',
    desc: 'Оруулсан файлууд бүрэн эсэхийг хянаж байна.',
  },
  mnDoctorReview: {
    title: 'Монгол эмч урьдчилж уншиж байна',
    desc: 'Зовиур, бичгийг монгол эмч/координатор дүгнэж байна.',
  },
  schedulingCn: {
    title: 'Хятад эмчтэй цаг тулгаж байна',
    desc: 'Гурван талын цагийг нийцүүлж байна.',
  },
  scheduled: { title: 'Зөвлөгөөний цаг баталгаажсан', desc: 'Оролцогчид, холбогдох суваг бэлэн.' },
  consultationDone: { title: 'Зөвлөгөө дууссан', desc: 'Гурван талт уулзалт болж өнгөрсөн.' },
  planReady: { title: 'Үйл ажиллагааны төлөвлөгөө бэлэн', desc: 'Дараагийн алхмууд тодорхой боллоо.' },
};

export type BoardChannel = 'appVideo' | 'wechat' | 'phone';

export type BoardOutcomeType = 'come' | 'tests' | 'watch' | 'emergency';

export interface BoardOutcome {
  type: BoardOutcomeType;
  titleMn: string;
  summaryMn: string;
  points: string[];
  recommendedHospitalId?: string | null;
  recommendedDeptId?: string | null;
  issuedAt: string;
}

// ─── Аялал ──────────────────────────────────────────────────────────────────

export type TripItemKind = 'flight' | 'hotel' | 'pickup' | 'interpreter';

export interface TripOption {
  id: string;
  kind: TripItemKind;
  titleMn: string;
  descMn?: string | null;
  priceMnt: number;
}

export interface TripSelections {
  flight?: string | null;
  hotel?: string | null;
  pickup?: string | null;
  interpreter?: string | null;
}

export interface BudgetLine {
  kind: 'plan' | TripItemKind;
  labelMn: string;
  amount: number;
}

export interface BudgetBreakdown {
  currency: 'MNT';
  lines: BudgetLine[];
  medicalEstimate: { minMnt: number; maxMnt: number; noteMn: string } | null;
  totalMinMnt: number;
  totalMaxMnt: number;
  fxRate: number;
  fxAsOf: string;
}

// ─── Алдаа ──────────────────────────────────────────────────────────────────

export type ApiErrorCode =
  | 'VALIDATION_FAILED'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'PLAN_REQUIRED'
  | 'TRIP_LOCKED'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'INTERNAL';

export interface ApiError {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: Record<string, unknown>;
  };
}
