import { describe, expect, it } from 'vitest';
import { CLINICAL_CONCEPTS as C } from '../concepts.js';
import {
  MAX_QUESTIONS,
  QUESTION_BANK,
  buildQuestions,
  isKnownQuestion,
  isValidAnswer,
} from '../questions.js';
import { RED_FLAG_RULES } from '../red-flag-rules.js';

function sx(id: string, ...concepts: string[]) {
  return { symptomId: id, concepts };
}

describe('buildQuestions', () => {
  it('шинж тэмдэггүй бол асуулт байхгүй', () => {
    expect(buildQuestions({ symptoms: [] })).toEqual([]);
  });

  it('ойлголтгүй шинж тэмдэг асуулт үүсгэхгүй', () => {
    expect(buildQuestions({ symptoms: [sx('s1')] })).toEqual([]);
  });

  it('цээжний өвдөлт тархалтын асуулт үүсгэнэ', () => {
    const questions = buildQuestions({ symptoms: [sx('s1', C.CHEST_PAIN_PRESSURE)] });
    expect(questions.map((q) => q.id)).toContain('q.chest.radiation');
  });

  it('асуултын эх сурвалж шинж тэмдгийг заана', () => {
    const questions = buildQuestions({ symptoms: [sx('s-chest', C.CHEST_PAIN_PRESSURE)] });
    const radiation = questions.find((q) => q.id === 'q.chest.radiation');
    expect(radiation?.sourceSymptomIds).toEqual(['s-chest']);
  });

  it('яаралтай нарийвчлах асуулт ҮРГЭЛЖ эхэнд', () => {
    const questions = buildQuestions({ symptoms: [sx('s1', C.CHEST_PAIN_PRESSURE)] });
    expect(questions[0]?.id).toBe('q.chest.radiation');
  });

  it('асуултын тоо хязгаараас хэтрэхгүй', () => {
    const questions = buildQuestions({
      symptoms: [
        sx('s1', C.CHEST_PAIN_PRESSURE),
        sx('s2', C.SEVERE_ABDOMINAL_PAIN),
        sx('s3', C.FEVER),
        sx('s4', C.JAUNDICE),
        sx('s5', C.DYSPNEA),
        sx('s6', C.PAIN_AFTER_EATING),
        sx('s7', C.EXCESSIVE_THIRST),
        sx('s8', C.THUNDERCLAP_HEADACHE),
      ],
    });
    expect(questions.length).toBeLessThanOrEqual(MAX_QUESTIONS);
  });

  it('олон шинж тэмдэг нэг асуулт өдөөвөл давхардахгүй', () => {
    const questions = buildQuestions({
      symptoms: [sx('s1', C.FEVER), sx('s2', C.NIGHT_SWEATS)],
    });
    const ids = questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('нэг асуултыг өдөөсөн бүх шинж тэмдгийг цуглуулна', () => {
    const questions = buildQuestions({
      symptoms: [sx('s1', C.FEVER), sx('s2', C.NIGHT_SWEATS)],
    });
    const duration = questions.find((q) => q.id === 'q.general.duration');
    expect(duration?.sourceSymptomIds.sort()).toEqual(['s1', 's2']);
  });

  it('хамааралгүй асуулт гарахгүй', () => {
    const questions = buildQuestions({ symptoms: [sx('s1', C.JAUNDICE)] });
    expect(questions.map((q) => q.id)).not.toContain('q.chest.radiation');
  });
});

describe("'Мэдэхгүй' сонголтын баталгаа", () => {
  it('асуулт бүрд мэдэхгүй сонголт байна', () => {
    for (const question of QUESTION_BANK) {
      expect(
        question.options.some((o) => o.value === 'unknown'),
        `${question.id} дээр 'unknown' байхгүй`,
      ).toBe(true);
    }
  });

  it("'мэдэхгүй' нь улаан тугийн жинтэй байж БОЛОХГҮЙ", () => {
    for (const question of QUESTION_BANK) {
      const unknown = question.options.find((o) => o.value === 'unknown');
      expect(unknown?.redFlagWeight, question.id).toBeUndefined();
    }
  });

  it('асуулт бүр дор хаяж 2 бодит сонголттой', () => {
    for (const question of QUESTION_BANK) {
      const real = question.options.filter((o) => o.value !== 'unknown');
      expect(real.length, question.id).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('дүрэм ба асуултын нийцэл', () => {
  it('улаан тугийн дүрмийн заасан асуулт бүр банкид байна', () => {
    const missing: string[] = [];

    for (const rule of RED_FLAG_RULES) {
      for (const condition of rule.requires) {
        if (condition.kind !== 'answer') continue;
        if (!isKnownQuestion(condition.questionId)) {
          missing.push(`${rule.id} → ${condition.questionId}`);
        }
      }
    }

    // Дүрэм байхгүй асуултаас хамаарвал ХЭЗЭЭ Ч идэвхжихгүй = чимээгүй унтарсан дүрэм.
    expect(missing, `Банкид байхгүй асуулт: ${missing.join(', ')}`).toEqual([]);
  });

  it('дүрмийн хүлээж буй хариултын утга асуултад байна', () => {
    const invalid: string[] = [];

    for (const rule of RED_FLAG_RULES) {
      for (const condition of rule.requires) {
        if (condition.kind !== 'answer') continue;
        for (const value of condition.anyOf) {
          if (!isValidAnswer(condition.questionId, value)) {
            invalid.push(`${rule.id} → ${condition.questionId}='${value}'`);
          }
        }
      }
    }

    expect(invalid, `Байхгүй хариултын утга: ${invalid.join(', ')}`).toEqual([]);
  });

  it('дүрмийн хамаарах асуулт нь тухайн ойлголтоор бодитоор гарч ирнэ', () => {
    // Жишээ: cardiac.chest-pain-answered-radiation дүрэм нь
    // CHEST_PAIN_PRESSURE + q.chest.radiation шаардана. Тухайн ойлголт
    // сонгогдоход асуулт гарахгүй бол дүрэм хэзээ ч идэвхжихгүй.
    const questions = buildQuestions({ symptoms: [sx('s', C.CHEST_PAIN_PRESSURE)] });
    expect(questions.map((q) => q.id)).toContain('q.chest.radiation');

    const abdominal = buildQuestions({ symptoms: [sx('s', C.SEVERE_ABDOMINAL_PAIN)] });
    expect(abdominal.map((q) => q.id)).toContain('q.abdomen.rigidity');

    const headache = buildQuestions({ symptoms: [sx('s', C.THUNDERCLAP_HEADACHE)] });
    expect(headache.map((q) => q.id)).toContain('q.head.onset');

    const fever = buildQuestions({ symptoms: [sx('s', C.FEVER)] });
    expect(fever.map((q) => q.id)).toContain('q.general.duration');
  });
});

describe('банкны бүрэн бүтэн байдал', () => {
  it('асуултын ID давхардаагүй', () => {
    const ids = QUESTION_BANK.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('асуулт бүр өдөөгчтэй', () => {
    for (const question of QUESTION_BANK) {
      expect(question.triggeredBy.length, question.id).toBeGreaterThan(0);
    }
  });

  it('сонголтын утга асуулт дотроо давхардаагүй', () => {
    for (const question of QUESTION_BANK) {
      const values = question.options.map((o) => o.value);
      expect(new Set(values).size, question.id).toBe(values.length);
    }
  });
});

describe('хариултын валидац', () => {
  it('зөв хариултыг хүлээн авна', () => {
    expect(isValidAnswer('q.chest.radiation', 'arm')).toBe(true);
    expect(isValidAnswer('q.chest.radiation', 'unknown')).toBe(true);
  });

  it('буруу хариултыг татгалзана', () => {
    expect(isValidAnswer('q.chest.radiation', 'хөл')).toBe(false);
  });

  it('байхгүй асуултыг татгалзана', () => {
    expect(isKnownQuestion('q.байхгүй')).toBe(false);
    expect(isValidAnswer('q.байхгүй', 'arm')).toBe(false);
  });
});
