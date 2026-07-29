import type { RedFlagRule } from '@hospital/shared';
import { CLINICAL_CONCEPTS as C } from './concepts.js';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  ЯАРАЛТАЙ ШИНЖИЙН ДҮРЭМ
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  ⚠️⚠️  КЛИНИКИЙН БАТАЛГААЖУУЛАЛТ ШААРДЛАГАТАЙ  ⚠️⚠️
 *
 *  Эдгээр дүрэм нь ЗӨВХӨН ЭХНИЙ ТӨСӨЛ. Эмнэлгийн мэргэжилтэн хянаж,
 *  гарын үсэг зурсны дараа `clinicallyReviewed: true` болно.
 *  `clinicallyReviewed: false` дүрэм production-д АЖИЛЛАХГҮЙ —
 *  `evaluateRedFlags` шүүж хаяна.
 *
 *  Дүрмүүд КЛИНИК ОЙЛГОЛТ-д тулгуурлана (concepts.ts), шинж тэмдгийн
 *  монгол текстэд биш. Ингэснээр текст засварлахад дүрэм эвдрэхгүй.
 *
 *  ЗАРЧИМ: эргэлзвэл ХАТУУ талдаа. Хуурамч сэрэмжлүүлэг нь алдагдсан
 *  яаралтай тохиолдлоос хамаагүй хямд.
 *
 *  ── Эмчид зориулсан унших заавар ──
 *  `requires` доторх БҮХ нөхцөл биелэх ёстой (AND).
 *  Нэг нөхцөл доторх `anyOf` жагсаалтаас НЭГ нь таарахад хангалттай (OR).
 * ═══════════════════════════════════════════════════════════════════════════
 */

const EMERGENCY_NOTE =
  'Аялал төлөвлөх, цаг захиалахыг хойшлуулна. Одоо байгаа газартаа яаралтай тусламж авна.';

export const RED_FLAG_RULES: RedFlagRule[] = [
  // ═══ ЗҮРХ СУДАС ═══════════════════════════════════════════════════════════
  {
    id: 'cardiac.chest-pain-dyspnea',
    severity: 'emergency',
    titleMn: 'Яаралтай тусламжид хандах шаардлагатай',
    bodyMn: `Цээжний өвдөлт амьсгаадалттай хавсарсан нь зүрхний цочмог эмгэгийн шинж байж болно. ${EMERGENCY_NOTE}`,
    requires: [
      { kind: 'concept', anyOf: [C.CHEST_PAIN_PRESSURE] },
      { kind: 'concept', anyOf: [C.DYSPNEA, C.DYSPNEA_AT_REST] },
    ],
    clinicallyReviewed: false,
  },
  {
    id: 'cardiac.chest-pain-radiating',
    severity: 'emergency',
    titleMn: 'Яаралтай тусламжид хандах шаардлагатай',
    bodyMn: `Цээжнээс гар, эрүү, нуруу руу тархах өвдөлт нь зүрхний шигдээсийн сонгодог шинж. ${EMERGENCY_NOTE}`,
    requires: [{ kind: 'concept', anyOf: [C.CHEST_PAIN_RADIATING] }],
    clinicallyReviewed: false,
  },
  {
    id: 'cardiac.chest-pain-answered-radiation',
    severity: 'emergency',
    titleMn: 'Яаралтай тусламжид хандах шаардлагатай',
    bodyMn: `Цээжний өвдөлт бусад хэсэг рүү тархаж байгаа нь зүрхний цочмог эмгэгийн шинж. ${EMERGENCY_NOTE}`,
    requires: [
      { kind: 'concept', anyOf: [C.CHEST_PAIN_PRESSURE] },
      { kind: 'answer', questionId: 'q.chest.radiation', anyOf: ['arm', 'jaw', 'back'] },
    ],
    clinicallyReviewed: false,
  },

  // ═══ ТАРХИНЫ ЦУС ХАРВАЛТ ═════════════════════════════════════════════════
  {
    id: 'neuro.stroke-fast',
    severity: 'emergency',
    titleMn: 'Тархины цус харвалтын сэжиг — яаралтай',
    bodyMn: `Гэнэтийн нэг талын сулрал, нүүрний хазайлт, ярианы алдагдал, эсвэл гэнэт хараа алдах нь тархины цус харвалтын шинж. Цаг мөч бүр чухал. ${EMERGENCY_NOTE}`,
    requires: [
      {
        kind: 'concept',
        anyOf: [C.FOCAL_WEAKNESS, C.FACIAL_DROOP, C.SPEECH_DIFFICULTY, C.SUDDEN_VISION_LOSS],
      },
    ],
    clinicallyReviewed: false,
  },
  {
    id: 'neuro.thunderclap-headache',
    severity: 'emergency',
    titleMn: 'Яаралтай тусламжид хандах шаардлагатай',
    bodyMn: `Гэнэт эхэлсэн, урьд өмнө мэдэрч байгаагүй хүчтэй толгойн өвдөлт нь тархины цус харвалтын шинж байж болно. ${EMERGENCY_NOTE}`,
    requires: [{ kind: 'concept', anyOf: [C.THUNDERCLAP_HEADACHE] }],
    clinicallyReviewed: false,
  },
  {
    id: 'neuro.loss-of-consciousness',
    severity: 'emergency',
    titleMn: 'Яаралтай тусламжид хандах шаардлагатай',
    bodyMn: `Ухаан алдах, таталт өгөх нь яаралтай үнэлгээ шаардана. ${EMERGENCY_NOTE}`,
    // ЖИЧ: C.SEIZURE (таталт) шинж тэмдгийн санд байхгүй — нэмэгдмэгц энд оруулна.
    requires: [{ kind: 'concept', anyOf: [C.LOSS_OF_CONSCIOUSNESS] }],
    clinicallyReviewed: false,
  },

  // ═══ ЦУС АЛДАЛТ ══════════════════════════════════════════════════════════
  {
    id: 'bleeding.gi',
    severity: 'emergency',
    titleMn: 'Яаралтай тусламжид хандах шаардлагатай',
    bodyMn: `Цус бөөлжих, хар өнгийн өтгөн нь ходоод гэдэсний цус алдалтын шинж. ${EMERGENCY_NOTE}`,
    requires: [{ kind: 'concept', anyOf: [C.HEMATEMESIS, C.MELENA] }],
    clinicallyReviewed: false,
  },
  {
    id: 'bleeding.severe',
    severity: 'emergency',
    titleMn: 'Яаралтай тусламжид хандах шаардлагатай',
    bodyMn: `Их хэмжээний цус алдалт яаралтай тусламж шаардана. ${EMERGENCY_NOTE}`,
    requires: [{ kind: 'concept', anyOf: [C.HEAVY_BLEEDING] }],
    clinicallyReviewed: false,
  },
  {
    id: 'bleeding.hemoptysis',
    severity: 'emergency',
    titleMn: 'Яаралтай тусламжид хандах шаардлагатай',
    bodyMn: `Цус ханиах нь уушги, амьсгалын замын ноцтой эмгэгийн шинж байж болно. ${EMERGENCY_NOTE}`,
    requires: [{ kind: 'concept', anyOf: [C.HEMOPTYSIS] }],
    clinicallyReviewed: false,
  },

  // ═══ АМЬСГАЛЫН ЗАМ ═══════════════════════════════════════════════════════
  {
    id: 'resp.airway-compromise',
    severity: 'emergency',
    titleMn: 'Яаралтай тусламжид хандах шаардлагатай',
    bodyMn: `Хоолой хавдах, хэл хавдах нь амьсгалын зам хаагдах аюултай. ${EMERGENCY_NOTE}`,
    // ЖИЧ: C.STRIDOR-т одоогоор зурагласан шинж тэмдэг байхгүй тул оруулаагүй.
    // Шинж тэмдгийн санд нэмэгдмэгц энд оруулна.
    requires: [{ kind: 'concept', anyOf: [C.AIRWAY_SWELLING] }],
    clinicallyReviewed: false,
  },
  {
    id: 'resp.severe-dyspnea',
    severity: 'emergency',
    titleMn: 'Яаралтай тусламжид хандах шаардлагатай',
    bodyMn: `Амарч байхад амьсгаадах, уруул хөх өнгөтэй болох нь яаралтай шинж. ${EMERGENCY_NOTE}`,
    requires: [{ kind: 'concept', anyOf: [C.DYSPNEA_AT_REST, C.CYANOSIS] }],
    clinicallyReviewed: false,
  },

  // ═══ ХЭВЛИЙН ЦОЧМОГ ══════════════════════════════════════════════════════
  {
    id: 'abdomen.acute-abdomen',
    severity: 'emergency',
    titleMn: 'Яаралтай тусламжид хандах шаардлагатай',
    bodyMn: `Хэвлий хатуурч, хүрэхэд хүчтэй өвдөх нь мэс заслын яаралтай эмгэгийн шинж байж болно. ${EMERGENCY_NOTE}`,
    requires: [
      { kind: 'concept', anyOf: [C.SEVERE_ABDOMINAL_PAIN] },
      { kind: 'concept', anyOf: [C.ABDOMINAL_RIGIDITY, C.REBOUND_TENDERNESS] },
    ],
    clinicallyReviewed: false,
  },
  {
    id: 'abdomen.appendicitis',
    severity: 'emergency',
    titleMn: 'Мухар олгойн үрэвслийн сэжиг — яаралтай',
    bodyMn: `Хүйснээс баруун доош шилжсэн өвдөлт нь мухар олгойн үрэвслийн сонгодог шинж. ${EMERGENCY_NOTE}`,
    requires: [{ kind: 'concept', anyOf: [C.RLQ_MIGRATING_PAIN] }],
    clinicallyReviewed: false,
  },

  // ═══ БУСАД ЯАРАЛТАЙ ══════════════════════════════════════════════════════
  {
    id: 'vascular.dvt',
    severity: 'emergency',
    titleMn: 'Яаралтай тусламжид хандах шаардлагатай',
    bodyMn: `Тугалын хаван, халуу, улайлт нь судасны бөглөрлийн шинж байж болно. Уушгинд шилжвэл амь насанд аюултай. ${EMERGENCY_NOTE}`,
    requires: [{ kind: 'concept', anyOf: [C.CALF_SWELLING_WARM] }],
    clinicallyReviewed: false,
  },
  {
    id: 'mental.suicidal-ideation',
    severity: 'emergency',
    titleMn: 'Яаралтай сэтгэцийн тусламж авах шаардлагатай',
    bodyMn:
      'Та ганцаараа биш. Яг одоо тусламж авах боломжтой. Ойрын хүн эсвэл сэтгэцийн эмчид нэн даруй хандана уу.',
    requires: [{ kind: 'concept', anyOf: [C.SUICIDAL_IDEATION] }],
    clinicallyReviewed: false,
  },

  // ═══ ЯАРАЛТАЙ БИШ Ч ХУРДАН ҮЗҮҮЛЭХ (urgent) ═════════════════════════════
  {
    id: 'urgent.weight-loss-persistent',
    severity: 'urgent',
    titleMn: 'Хурдан хугацаанд эмчид үзүүлэхийг зөвлөж байна',
    bodyMn:
      'Тайлбарлагдахгүй жин алдалт нэг сараас удаан үргэлжилж байвал нэн даруй эмчийн үзлэгт хамрагдах хэрэгтэй.',
    requires: [
      { kind: 'concept', anyOf: [C.UNEXPLAINED_WEIGHT_LOSS] },
      { kind: 'answer', questionId: 'q.general.duration', anyOf: ['gt-1-month'] },
    ],
    clinicallyReviewed: false,
  },
  {
    id: 'urgent.fever-persistent',
    severity: 'urgent',
    titleMn: 'Хурдан хугацаанд эмчид үзүүлэхийг зөвлөж байна',
    bodyMn: 'Долоо хоногоос удаан үргэлжилсэн халуурал шалтгааныг тодруулах шаардлагатай.',
    requires: [
      { kind: 'concept', anyOf: [C.FEVER] },
      { kind: 'answer', questionId: 'q.general.duration', anyOf: ['gt-1-week', 'gt-1-month'] },
    ],
    clinicallyReviewed: false,
  },
  {
    id: 'urgent.jaundice',
    severity: 'urgent',
    titleMn: 'Хурдан хугацаанд эмчид үзүүлэхийг зөвлөж байна',
    bodyMn: 'Арьс, нүд шарлах нь элэг, цөсний замын эмгэгийн шинж. Хойшлуулахгүй үзүүлнэ үү.',
    requires: [{ kind: 'concept', anyOf: [C.JAUNDICE] }],
    clinicallyReviewed: false,
  },
  {
    id: 'urgent.breast-lump',
    severity: 'urgent',
    titleMn: 'Хурдан хугацаанд эмчид үзүүлэхийг зөвлөж байна',
    bodyMn:
      'Хөхөнд бөөн, зангилаа илэрвэл ихэнхдээ хоргүй боловч заавал шалгуулах шаардлагатай.',
    requires: [{ kind: 'concept', anyOf: [C.BREAST_LUMP] }],
    clinicallyReviewed: false,
  },
  {
    id: 'urgent.b-symptoms',
    severity: 'urgent',
    titleMn: 'Хурдан хугацаанд эмчид үзүүлэхийг зөвлөж байна',
    bodyMn:
      'Жин алдалт, шөнийн хөлрөлт, халуурал гурав хамт илрэх нь нарийвчилсан шинжилгээ шаардана.',
    requires: [
      { kind: 'concept', anyOf: [C.UNEXPLAINED_WEIGHT_LOSS] },
      { kind: 'concept', anyOf: [C.NIGHT_SWEATS] },
      { kind: 'concept', anyOf: [C.FEVER] },
    ],
    clinicallyReviewed: false,
  },
];

/** Клиникээр баталгаажсан дүрмүүд (production-д ажиллана). */
export const REVIEWED_RULES = RED_FLAG_RULES.filter((r) => r.clinicallyReviewed);

/** Хянагдахыг хүлээж буй дүрмүүд — админ панелд харуулна. */
export const PENDING_REVIEW_RULES = RED_FLAG_RULES.filter((r) => !r.clinicallyReviewed);
