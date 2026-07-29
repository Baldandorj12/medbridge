/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  КЛИНИК ОЙЛГОЛТ (Clinical Concepts)
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Яагаад энэ давхарга хэрэгтэй вэ?
 *
 *  Шинж тэмдгийн сан ~600 бичлэгтэй, монгол текстээр бичигдсэн. Хэрэв
 *  яаралтай шинжийн дүрмийг тэдгээр мөрөнд шууд холбовол:
 *   • текст засварлахад дүрэм чимээгүй эвдэрнэ (аюултай)
 *   • ижил утгатай олон бичлэг тус бүрийг дүрэмд жагсаах шаардлагатай
 *   • эмч дүрмийг уншиж ойлгохгүй
 *
 *  Тиймээс шинж тэмдэг бүр 0 буюу түүнээс дээш ОЙЛГОЛТ-той холбогдоно.
 *  Дүрмүүд зөвхөн ойлголтод тулгуурлана. Шинэ шинж тэмдэг нэмэхэд
 *  зөв ойлголтод холбоход л хангалттай — дүрэм өөрчлөгдөхгүй.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export const CLINICAL_CONCEPTS = {
  // ── Зүрх, цээж ──────────────────────────────────────────────────────────
  CHEST_PAIN_PRESSURE: 'chest-pain-pressure',
  CHEST_PAIN_RADIATING: 'chest-pain-radiating',
  DYSPNEA: 'dyspnea',
  DYSPNEA_AT_REST: 'dyspnea-at-rest',
  PALPITATIONS: 'palpitations',
  CYANOSIS: 'cyanosis',

  // ── Мэдрэлийн систем ────────────────────────────────────────────────────
  FOCAL_WEAKNESS: 'focal-weakness',
  FACIAL_DROOP: 'facial-droop',
  SPEECH_DIFFICULTY: 'speech-difficulty',
  SUDDEN_VISION_LOSS: 'sudden-vision-loss',
  THUNDERCLAP_HEADACHE: 'thunderclap-headache',
  LOSS_OF_CONSCIOUSNESS: 'loss-of-consciousness',
  SEIZURE: 'seizure',
  CONFUSION: 'confusion',

  // ── Цус алдалт ──────────────────────────────────────────────────────────
  HEAVY_BLEEDING: 'heavy-bleeding',
  HEMATEMESIS: 'hematemesis', // цус бөөлжих
  MELENA: 'melena', // хар өтгөн
  HEMOPTYSIS: 'hemoptysis', // цус ханиах

  // ── Хэвлий ──────────────────────────────────────────────────────────────
  SEVERE_ABDOMINAL_PAIN: 'severe-abdominal-pain',
  ABDOMINAL_RIGIDITY: 'abdominal-rigidity',
  RLQ_MIGRATING_PAIN: 'rlq-migrating-pain', // мухар олгойн шинж
  REBOUND_TENDERNESS: 'rebound-tenderness',
  PAIN_AFTER_EATING: 'pain-after-eating',
  PAIN_AFTER_FATTY_FOOD: 'pain-after-fatty-food',
  JAUNDICE: 'jaundice',

  // ── Амьсгалын зам ───────────────────────────────────────────────────────
  AIRWAY_SWELLING: 'airway-swelling',
  STRIDOR: 'stridor',

  // ── Ерөнхий ─────────────────────────────────────────────────────────────
  FEVER: 'fever',
  UNEXPLAINED_WEIGHT_LOSS: 'unexplained-weight-loss',
  NIGHT_SWEATS: 'night-sweats',
  EXCESSIVE_THIRST: 'excessive-thirst',
  BREAST_LUMP: 'breast-lump',
  TESTICULAR_PAIN_ACUTE: 'testicular-pain-acute',
  CALF_SWELLING_WARM: 'calf-swelling-warm', // судасны бөглөрлийн шинж
  SUICIDAL_IDEATION: 'suicidal-ideation',
} as const;

export type ClinicalConcept = (typeof CLINICAL_CONCEPTS)[keyof typeof CLINICAL_CONCEPTS];

export const ALL_CONCEPTS: ClinicalConcept[] = Object.values(CLINICAL_CONCEPTS);

/**
 * Прототипийн монгол шинж тэмдгийн текст → клиник ойлголт.
 *
 * Түлхүүр нь `symptoms-mn.js` доторх ЯГ тэр текст байна. Seed скрипт энэ
 * зураглалыг ашиглан `Symptom.concepts` талбарыг дүүргэнэ.
 *
 * ⚠️ Зөвхөн аюулгүй байдалд ХОЛБОГДОХ шинж тэмдгийг зурагласан.
 *    Бусад ~550 шинж тэмдэг ойлголтгүй үлдэнэ — энэ нь зөв.
 *
 * ⚠️ Seed скрипт энд байгаа түлхүүр бүр өгөгдлийн санд ОЛДОХ ёстойг
 *    шалгана. Олдоогүй бол seed зогсоно (текст засагдсан гэсэн үг).
 */
const C = CLINICAL_CONCEPTS;

export const SYMPTOM_TEXT_TO_CONCEPTS: Record<string, ClinicalConcept[]> = {
  // ── Цээж, зүрх ──
  'Цээж дарж, чангааж өвдөх': [C.CHEST_PAIN_PRESSURE],
  'Цээжний өвдөлт гар, эрүү рүү дамжих': [C.CHEST_PAIN_PRESSURE, C.CHEST_PAIN_RADIATING],
  'Хүйтэн хөлс + цээж өвдөх': [C.CHEST_PAIN_PRESSURE],
  'Ухаан алдах шинжтэй + цээж өвдөх': [C.CHEST_PAIN_PRESSURE, C.LOSS_OF_CONSCIOUSNESS],
  'Эрүүний өвдөлт + цээж дарах': [C.CHEST_PAIN_PRESSURE, C.CHEST_PAIN_RADIATING],
  'Өвчүүний өвдөлт + амьсгаадалт': [C.CHEST_PAIN_PRESSURE, C.DYSPNEA],
  'Зүрх дүрсхийх': [C.PALPITATIONS],
  'Зүрхний хэм алдагдах': [C.PALPITATIONS],

  // ── Амьсгал ──
  Амьсгаадах: [C.DYSPNEA],
  'Амьсгалахад хэцүү': [C.DYSPNEA],
  'Хэвтэхэд амьсгаадах': [C.DYSPNEA_AT_REST],
  'Шөнө амьсгаадаж сэрэх': [C.DYSPNEA_AT_REST],
  'Хоолой хавдаж амьсгал хаагдах': [C.AIRWAY_SWELLING, C.DYSPNEA_AT_REST],
  'Хэл хавдах': [C.AIRWAY_SWELLING],
  'Уруул хөхрөх': [C.CYANOSIS],
  Хөхрөх: [C.CYANOSIS],

  // ── Мэдрэл ──
  'Нүүрний нэг тал хазайх': [C.FACIAL_DROOP],
  'Нүүрний нэг тал унжих': [C.FACIAL_DROOP],
  'Нүүрний мэдээ алдалт': [C.FOCAL_WEAKNESS],
  'Ярианд саад учрах': [C.SPEECH_DIFFICULTY],
  'Хараа алдах': [C.SUDDEN_VISION_LOSS],
  'Хараа огцом муудах': [C.SUDDEN_VISION_LOSS],
  'Нэг нүдний хараа бүрхэгдэх': [C.SUDDEN_VISION_LOSS],
  'Хараанд хөшиг татсан мэт': [C.SUDDEN_VISION_LOSS],
  'Гэнэтийн маш хүчтэй духны өвдөлт': [C.THUNDERCLAP_HEADACHE],
  'Гэнэтийн хүчтэй толгойн ар өвдөх': [C.THUNDERCLAP_HEADACHE],
  'Ухаан алдах': [C.LOSS_OF_CONSCIOUSNESS],
  'Ухаан балартах': [C.CONFUSION],
  'Ой тогтоолт муудах': [C.CONFUSION],

  // ── Цус алдалт ──
  'Их хэмжээний хамрын цус': [C.HEAVY_BLEEDING],
  'Цус бөөлжих': [C.HEMATEMESIS],
  'Хар өнгийн бөөлжис': [C.HEMATEMESIS],
  'Хар өнгийн өтгөн': [C.MELENA],
  'Өтгөнд цус гарах': [C.MELENA],
  'Цэртэй цус гарах': [C.HEMOPTYSIS],
  'Хоолойноос цус гарах': [C.HEMOPTYSIS],

  // ── Хэвлий ──
  'Базлах хэлбэрийн хүчтэй өвдөлт': [C.SEVERE_ABDOMINAL_PAIN],
  'Хэвлий хатуурах': [C.ABDOMINAL_RIGIDITY],
  'Хэвлий хатуурах, хүрэхэд өвдөх': [C.ABDOMINAL_RIGIDITY, C.REBOUND_TENDERNESS],
  'Хүйснээс баруун доош шилжсэн өвдөлт': [C.RLQ_MIGRATING_PAIN],
  'Дарж тавихад өвдөх': [C.REBOUND_TENDERNESS],
  'Хоол идсэний дараа өвдөх': [C.PAIN_AFTER_EATING],
  'Өөх тостой хоолны дараа өвдөх': [C.PAIN_AFTER_FATTY_FOOD],
  'Арьс, нүд шарлах': [C.JAUNDICE],
  'Арьс шарлах': [C.JAUNDICE],

  // ── Ерөнхий ──
  Халуурах: [C.FEVER],
  'Турах (санамсаргүй)': [C.UNEXPLAINED_WEIGHT_LOSS],
  'Шөнө хөлрөх': [C.NIGHT_SWEATS],
  'Байнга цангах': [C.EXCESSIVE_THIRST],
  'Хөхөнд бөөн, зангилаа': [C.BREAST_LUMP],
  'Тугалын хаван, халуу, улайлт': [C.CALF_SWELLING_WARM],
  'Өөрийгөө гэмтээх бодол': [C.SUICIDAL_IDEATION],
};

/** Дүрэмд ашиглагдаж буй ойлголт бүр зураглалд хамрагдсан эсэхийг шалгана. */
export function conceptsWithoutMapping(): ClinicalConcept[] {
  const mapped = new Set(Object.values(SYMPTOM_TEXT_TO_CONCEPTS).flat());
  return ALL_CONCEPTS.filter((c) => !mapped.has(c));
}
