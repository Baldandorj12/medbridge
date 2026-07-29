import type { Question, QuestionOption } from '@hospital/shared';
import { CLINICAL_CONCEPTS as C } from './concepts.js';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  ДИНАМИК АСУУЛТ
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Сонгосон шинж тэмдгийн клиник ойлголтоос хамаарч 3–6 асуулт үүснэ.
 *
 *  Хоёр зорилго:
 *   1. Яаралтай шинжийг нарийвчлах (`q.chest.radiation` → зүрхний шигдээс)
 *   2. Эмчид ашигтай контекст цуглуулах (хугацаа, эрчим, хүчин зүйл)
 *
 *  ⚠️ 'Мэдэхгүй' сонголт БҮХ асуултад заавал байна. Хэрэглэгчийг таамаглахад
 *     хүргэх нь буруу өгөгдөл цуглуулна — эмнэлгийн шийдвэрт аюултай.
 *     `evaluateRedFlags` нь 'unknown'-ыг хэзээ ч дүрэм идэвхжүүлэхэд тооцохгүй.
 *
 *  ⚠️ Асуултын ID нь `red-flag-rules.ts`-тэй нийцэх ЁСТОЙ. `questions.test.ts`
 *     дүрмүүдийн заасан асуулт бодитоор үүсэж байгааг шалгана — эс тэгвэл
 *     тухайн дүрэм чимээгүй унтарна.
 * ═══════════════════════════════════════════════════════════════════════════
 */

const UNKNOWN: QuestionOption = { value: 'unknown', labelMn: 'Мэдэхгүй / хэлж мэдэхгүй' };

interface QuestionDefinition extends Omit<Question, 'sourceSymptomIds'> {
  /** Эдгээр ойлголтын аль нэг байвал асуулт гарна */
  triggeredBy: string[];
  /** Бага тоо = эхэнд. Яаралтай шинж тодруулах асуултууд түрүүнд. */
  priority: number;
}

const DURATION_OPTIONS: QuestionOption[] = [
  { value: 'lt-1-day', labelMn: 'Өнөөдөр эхэлсэн' },
  { value: 'lt-1-week', labelMn: '7 хоногоос бага' },
  { value: 'gt-1-week', labelMn: '1–4 долоо хоног' },
  { value: 'gt-1-month', labelMn: '1 сараас удаан' },
  UNKNOWN,
];

export const QUESTION_BANK: QuestionDefinition[] = [
  // ═══ ЯАРАЛТАЙ ШИНЖ НАРИЙВЧЛАХ (priority 0–9) ═══════════════════════════
  {
    id: 'q.chest.radiation',
    triggeredBy: [C.CHEST_PAIN_PRESSURE],
    promptMn: 'Цээжний өвдөлт өөр хэсэг рүү дамжиж байна уу?',
    helpMn: 'Зүрхний өвдөлт ихэвчлэн гар, эрүү, нуруу руу тархдаг.',
    options: [
      { value: 'arm', labelMn: 'Гар руу', redFlagWeight: 90 },
      { value: 'jaw', labelMn: 'Эрүү, хүзүү рүү', redFlagWeight: 90 },
      { value: 'back', labelMn: 'Нуруу руу', redFlagWeight: 85 },
      { value: 'none', labelMn: 'Дамжихгүй, нэг газраа' },
      UNKNOWN,
    ],
    allowUnknown: true,
    priority: 0,
  },
  {
    id: 'q.abdomen.rigidity',
    triggeredBy: [C.SEVERE_ABDOMINAL_PAIN],
    promptMn: 'Хэвлий хатуурч, хүрэхэд хүчтэй өвдөж байна уу?',
    helpMn: 'Хэвлийгээ зөөлөн дарж үзнэ үү.',
    options: [
      { value: 'yes', labelMn: 'Тийм, хатуу бөгөөд хүрэхэд өвдөнө', redFlagWeight: 90 },
      { value: 'no', labelMn: 'Үгүй, зөөлөн байна' },
      UNKNOWN,
    ],
    allowUnknown: true,
    priority: 1,
  },
  {
    id: 'q.head.onset',
    triggeredBy: [C.THUNDERCLAP_HEADACHE],
    promptMn: 'Толгойн өвдөлт хэрхэн эхэлсэн бэ?',
    options: [
      {
        value: 'sudden-worst-ever',
        labelMn: 'Гэнэт, урьд өмнө мэдэрч байгаагүй хүчтэй',
        redFlagWeight: 95,
      },
      { value: 'gradual', labelMn: 'Аажмаар нэмэгдсэн' },
      { value: 'usual', labelMn: 'Ердийн, өмнө нь мэдэрч байсан' },
      UNKNOWN,
    ],
    allowUnknown: true,
    priority: 2,
  },

  // ═══ ХУГАЦАА (priority 10–19) ══════════════════════════════════════════
  {
    id: 'q.general.duration',
    triggeredBy: [
      C.FEVER,
      C.UNEXPLAINED_WEIGHT_LOSS,
      C.NIGHT_SWEATS,
      C.JAUNDICE,
      C.PAIN_AFTER_EATING,
      C.BREAST_LUMP,
    ],
    promptMn: 'Энэ байдал хэдий хугацаанд үргэлжилж байна вэ?',
    options: DURATION_OPTIONS,
    allowUnknown: true,
    priority: 10,
  },
  {
    id: 'q.pain.duration',
    triggeredBy: [C.CHEST_PAIN_PRESSURE, C.SEVERE_ABDOMINAL_PAIN, C.PAIN_AFTER_FATTY_FOOD],
    promptMn: 'Өвдөлт хэдий хугацаанд үргэлжилж байна вэ?',
    options: DURATION_OPTIONS,
    allowUnknown: true,
    priority: 11,
  },

  // ═══ ЭРЧИМ, ЧАНАР (priority 20–29) ═════════════════════════════════════
  {
    id: 'q.pain.severity',
    triggeredBy: [C.CHEST_PAIN_PRESSURE, C.SEVERE_ABDOMINAL_PAIN, C.PAIN_AFTER_EATING],
    promptMn: 'Өвдөлт хэр хүчтэй вэ?',
    helpMn: 'Өдөр тутмын үйл ажиллагаанд хэр саад болж байгаагаар нь.',
    options: [
      { value: 'mild', labelMn: 'Хөнгөн — анзаарагдана, саад болохгүй' },
      { value: 'moderate', labelMn: 'Дунд — ажилдаа саад болно' },
      { value: 'severe', labelMn: 'Хүчтэй — юу ч хийж чадахгүй', redFlagWeight: 40 },
      UNKNOWN,
    ],
    allowUnknown: true,
    priority: 20,
  },
  {
    id: 'q.dyspnea.trigger',
    triggeredBy: [C.DYSPNEA, C.DYSPNEA_AT_REST],
    promptMn: 'Хэзээ амьсгаадаж байна вэ?',
    options: [
      { value: 'at-rest', labelMn: 'Амарч байхад ч', redFlagWeight: 85 },
      { value: 'lying-down', labelMn: 'Хэвтэхэд', redFlagWeight: 60 },
      { value: 'exertion', labelMn: 'Хүчлэх, алхахад' },
      UNKNOWN,
    ],
    allowUnknown: true,
    priority: 21,
  },

  // ═══ КОНТЕКСТ (priority 30+) ═══════════════════════════════════════════
  {
    id: 'q.abdomen.relation-to-food',
    triggeredBy: [C.PAIN_AFTER_EATING, C.PAIN_AFTER_FATTY_FOOD],
    promptMn: 'Өвдөлт хоолтой хэрхэн холбоотой вэ?',
    options: [
      { value: 'after-eating', labelMn: 'Хоол идсэний дараа' },
      { value: 'when-hungry', labelMn: 'Өлөн үед' },
      { value: 'fatty-food', labelMn: 'Тослог хоолны дараа' },
      { value: 'unrelated', labelMn: 'Хоолтой холбоогүй' },
      UNKNOWN,
    ],
    allowUnknown: true,
    priority: 30,
  },
  {
    id: 'q.general.medications',
    triggeredBy: [
      C.CHEST_PAIN_PRESSURE,
      C.PAIN_AFTER_EATING,
      C.JAUNDICE,
      C.PALPITATIONS,
      C.EXCESSIVE_THIRST,
    ],
    promptMn: 'Одоо ямар нэг эм тогтмол уудаг уу?',
    options: [
      { value: 'yes', labelMn: 'Тийм' },
      { value: 'no', labelMn: 'Үгүй' },
      UNKNOWN,
    ],
    allowUnknown: true,
    priority: 31,
  },
  {
    id: 'q.general.prior-diagnosis',
    triggeredBy: [
      C.JAUNDICE,
      C.PAIN_AFTER_EATING,
      C.EXCESSIVE_THIRST,
      C.UNEXPLAINED_WEIGHT_LOSS,
      C.PALPITATIONS,
    ],
    promptMn: 'Энэ талаар Монголд онош тавиулж байсан уу?',
    options: [
      { value: 'yes-with-docs', labelMn: 'Тийм, бичиг баримт бий' },
      { value: 'yes-no-docs', labelMn: 'Тийм, гэхдээ бичиг байхгүй' },
      { value: 'no', labelMn: 'Үгүй' },
      UNKNOWN,
    ],
    allowUnknown: true,
    priority: 32,
  },
];

/** Асуултын дээд хязгаар — хэрэглэгчийг ядраахгүй (PRD F-1.4: 3–6 асуулт). */
export const MAX_QUESTIONS = 6;

export interface BuildQuestionsInput {
  /** Сонгосон шинж тэмдгүүд, ойлголтын хамт */
  symptoms: Array<{ symptomId: string; concepts: string[] }>;
}

/**
 * Сонгосон шинж тэмдгээс хамаарч асуултуудыг үүсгэнэ.
 *
 * Эрэмбэ: яаралтай шинж нарийвчлах асуултууд ҮРГЭЛЖ түрүүнд — хэрэглэгч
 * дунд нь орхивол хамгийн чухал мэдээлэл аль хэдийн цугласан байна.
 */
export function buildQuestions(input: BuildQuestionsInput): Question[] {
  // ойлголт → түүнийг үүсгэсэн шинж тэмдгүүд
  const conceptToSymptoms = new Map<string, string[]>();
  for (const symptom of input.symptoms) {
    for (const concept of symptom.concepts) {
      const list = conceptToSymptoms.get(concept);
      if (list) list.push(symptom.symptomId);
      else conceptToSymptoms.set(concept, [symptom.symptomId]);
    }
  }

  const matched: Array<{ definition: QuestionDefinition; sources: string[] }> = [];

  for (const definition of QUESTION_BANK) {
    const sources = definition.triggeredBy.flatMap((c) => conceptToSymptoms.get(c) ?? []);
    if (sources.length > 0) {
      matched.push({ definition, sources: [...new Set(sources)] });
    }
  }

  matched.sort((a, b) => a.definition.priority - b.definition.priority);

  return matched.slice(0, MAX_QUESTIONS).map(({ definition, sources }) => ({
    id: definition.id,
    sourceSymptomIds: sources,
    promptMn: definition.promptMn,
    helpMn: definition.helpMn,
    options: definition.options,
    allowUnknown: definition.allowUnknown,
  }));
}

/** Тухайн ID-тай асуулт байгаа эсэх — хариулт хүлээн авахад шалгана. */
export function isKnownQuestion(questionId: string): boolean {
  return QUESTION_BANK.some((q) => q.id === questionId);
}

/** Тухайн асуултад заасан хариулт зөвшөөрөгдсөн эсэх. */
export function isValidAnswer(questionId: string, value: string): boolean {
  const question = QUESTION_BANK.find((q) => q.id === questionId);
  return question ? question.options.some((o) => o.value === value) : false;
}
