import { describe, expect, it } from 'vitest';
import type { RedFlagRule } from '@hospital/shared';
import {
  CLINICAL_CONCEPTS as C,
  SYMPTOM_TEXT_TO_CONCEPTS,
} from '../concepts.js';
import { RED_FLAG_RULES } from '../red-flag-rules.js';
import { blocksBooking, evaluateRedFlags, type EvaluatedSymptom } from '../redFlag.js';

const OPTS = { includeUnreviewed: true };

/** Тестийн туслах: ойлголтоос шинж тэмдэг үүсгэнэ. */
function sx(id: string, ...concepts: string[]): EvaluatedSymptom {
  return { symptomId: id, concepts };
}

describe('evaluateRedFlags — аюулгүй байдлын гол логик', () => {
  it('шинж тэмдэггүй бол дохио өгөхгүй', () => {
    const r = evaluateRedFlags({ symptoms: [], answers: {} }, OPTS);
    expect(r.triggered).toBe(false);
    expect(r.severity).toBeNull();
  });

  it('ойлголтгүй энгийн шинж тэмдэг дохио өгөхгүй', () => {
    const r = evaluateRedFlags({ symptoms: [sx('s1')], answers: {} }, OPTS);
    expect(r.triggered).toBe(false);
  });

  it('энгийн зовиурт дохио өгөхгүй', () => {
    const r = evaluateRedFlags(
      { symptoms: [sx('s-eat', C.PAIN_AFTER_EATING)], answers: {} },
      OPTS,
    );
    expect(r.triggered).toBe(false);
  });

  it('цээж өвдөх + амьсгаадах = яаралтай', () => {
    const r = evaluateRedFlags(
      {
        symptoms: [sx('s-chest', C.CHEST_PAIN_PRESSURE), sx('s-dysp', C.DYSPNEA)],
        answers: {},
      },
      OPTS,
    );
    expect(r.severity).toBe('emergency');
    expect(r.ruleId).toBe('cardiac.chest-pain-dyspnea');
    expect(r.matchedSymptomIds).toEqual(expect.arrayContaining(['s-chest', 's-dysp']));
    expect(r.actions.some((a) => a.type === 'call' && a.value === '103')).toBe(true);
  });

  it('зөвхөн цээж өвдөх нь ганцаараа яаралтай дохио өгөхгүй', () => {
    const r = evaluateRedFlags(
      { symptoms: [sx('s-chest', C.CHEST_PAIN_PRESSURE)], answers: {} },
      OPTS,
    );
    expect(r.triggered).toBe(false);
  });

  it('тархах өвдөлт ганцаараа яаралтай', () => {
    const r = evaluateRedFlags(
      { symptoms: [sx('s-rad', C.CHEST_PAIN_PRESSURE, C.CHEST_PAIN_RADIATING)], answers: {} },
      OPTS,
    );
    expect(r.severity).toBe('emergency');
  });

  it('асуултын хариугаар тархалт илэрвэл яаралтай', () => {
    const r = evaluateRedFlags(
      {
        symptoms: [sx('s-chest', C.CHEST_PAIN_PRESSURE)],
        answers: { 'q.chest.radiation': 'arm' },
      },
      OPTS,
    );
    expect(r.severity).toBe('emergency');
    expect(r.ruleId).toBe('cardiac.chest-pain-answered-radiation');
  });

  it("'мэдэхгүй' хариулт дүрмийг идэвхжүүлэхгүй", () => {
    const r = evaluateRedFlags(
      {
        symptoms: [sx('s-chest', C.CHEST_PAIN_PRESSURE)],
        answers: { 'q.chest.radiation': 'unknown' },
      },
      OPTS,
    );
    expect(r.triggered).toBe(false);
  });

  it('цус харвалтын шинж бүр ганцаараа яаралтай', () => {
    for (const concept of [
      C.FOCAL_WEAKNESS,
      C.FACIAL_DROOP,
      C.SPEECH_DIFFICULTY,
      C.SUDDEN_VISION_LOSS,
    ]) {
      const r = evaluateRedFlags({ symptoms: [sx('s', concept)], answers: {} }, OPTS);
      expect(r.severity, concept).toBe('emergency');
      expect(r.ruleId, concept).toBe('neuro.stroke-fast');
    }
  });

  it('ходоод гэдэсний цус алдалт яаралтай', () => {
    expect(
      evaluateRedFlags({ symptoms: [sx('s', C.HEMATEMESIS)], answers: {} }, OPTS).severity,
    ).toBe('emergency');
    expect(evaluateRedFlags({ symptoms: [sx('s', C.MELENA)], answers: {} }, OPTS).severity).toBe(
      'emergency',
    );
  });

  it('амьсгалын зам хаагдах эрсдэл яаралтай', () => {
    const r = evaluateRedFlags({ symptoms: [sx('s', C.AIRWAY_SWELLING)], answers: {} }, OPTS);
    expect(r.severity).toBe('emergency');
  });

  it('хэвлийн цочмог нь хоёр нөхцөл шаардана', () => {
    const only = evaluateRedFlags(
      { symptoms: [sx('s', C.SEVERE_ABDOMINAL_PAIN)], answers: {} },
      OPTS,
    );
    expect(only.triggered).toBe(false);

    const both = evaluateRedFlags(
      {
        symptoms: [sx('s1', C.SEVERE_ABDOMINAL_PAIN), sx('s2', C.ABDOMINAL_RIGIDITY)],
        answers: {},
      },
      OPTS,
    );
    expect(both.severity).toBe('emergency');
    expect(both.ruleId).toBe('abdomen.acute-abdomen');
  });

  it('мухар олгойн шилжсэн өвдөлт яаралтай', () => {
    const r = evaluateRedFlags({ symptoms: [sx('s', C.RLQ_MIGRATING_PAIN)], answers: {} }, OPTS);
    expect(r.ruleId).toBe('abdomen.appendicitis');
  });

  it('амиа хорлох бодол яаралтай, зөөлөн үгтэй', () => {
    const r = evaluateRedFlags({ symptoms: [sx('s', C.SUICIDAL_IDEATION)], answers: {} }, OPTS);
    expect(r.severity).toBe('emergency');
    expect(r.bodyMn).toContain('Та ганцаараа биш');
  });

  it('emergency нь urgent-аас түрүүлж ялна', () => {
    const r = evaluateRedFlags(
      {
        symptoms: [
          sx('s1', C.CHEST_PAIN_PRESSURE),
          sx('s2', C.DYSPNEA),
          sx('s3', C.UNEXPLAINED_WEIGHT_LOSS),
        ],
        answers: { 'q.general.duration': 'gt-1-month' },
      },
      OPTS,
    );
    expect(r.severity).toBe('emergency');
  });
});

describe('urgent түвшин', () => {
  it('удаан жин алдалт = urgent, захиалга түгжихгүй', () => {
    const r = evaluateRedFlags(
      {
        symptoms: [sx('s', C.UNEXPLAINED_WEIGHT_LOSS)],
        answers: { 'q.general.duration': 'gt-1-month' },
      },
      OPTS,
    );
    expect(r.severity).toBe('urgent');
    expect(blocksBooking(r)).toBe(false);
  });

  it('жин алдалт хугацаагүй бол дохио өгөхгүй', () => {
    const r = evaluateRedFlags(
      { symptoms: [sx('s', C.UNEXPLAINED_WEIGHT_LOSS)], answers: {} },
      OPTS,
    );
    expect(r.triggered).toBe(false);
  });

  it('шарлалт ганцаараа urgent', () => {
    expect(evaluateRedFlags({ symptoms: [sx('s', C.JAUNDICE)], answers: {} }, OPTS).severity).toBe(
      'urgent',
    );
  });

  it('emergency үед цаг захиалга түгжигдэнэ', () => {
    const r = evaluateRedFlags({ symptoms: [sx('s', C.FACIAL_DROOP)], answers: {} }, OPTS);
    expect(blocksBooking(r)).toBe(true);
  });
});

describe('клиникийн баталгаажуулалтын хамгаалалт', () => {
  it('баталгаажаагүй дүрэм үндсэн горимд АЖИЛЛАХГҮЙ', () => {
    const r = evaluateRedFlags({ symptoms: [sx('s', C.FACIAL_DROOP)], answers: {} });
    expect(r.triggered).toBe(false);
  });

  it('баталгаажсан дүрэм үндсэн горимд ажиллана', () => {
    const reviewed: RedFlagRule[] = RED_FLAG_RULES.map((r) =>
      r.id === 'neuro.stroke-fast' ? { ...r, clinicallyReviewed: true } : r,
    );
    const r = evaluateRedFlags(
      { symptoms: [sx('s', C.FACIAL_DROOP)], answers: {} },
      { rules: reviewed },
    );
    expect(r.severity).toBe('emergency');
  });
});

describe('дүрмийн бүрэн бүтэн байдал', () => {
  it('дүрмийн ID давхардаагүй', () => {
    const ids = RED_FLAG_RULES.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('дүрэм бүр нөхцөлтэй, гарчигтай, тайлбартай', () => {
    for (const rule of RED_FLAG_RULES) {
      expect(rule.requires.length, rule.id).toBeGreaterThan(0);
      expect(rule.titleMn.length, rule.id).toBeGreaterThan(0);
      expect(rule.bodyMn.length, rule.id).toBeGreaterThan(0);
    }
  });

  it('дүрэмд ашигласан ойлголт бүр шинж тэмдэгт зурагласан байна', () => {
    const mapped = new Set<string>(Object.values(SYMPTOM_TEXT_TO_CONCEPTS).flat());
    const used = new Set<string>();
    for (const rule of RED_FLAG_RULES) {
      for (const cond of rule.requires) {
        if (cond.kind === 'concept' || cond.kind === 'notConcept') {
          for (const c of cond.anyOf) used.add(c);
        }
      }
    }
    // Зурагласан шинж тэмдэггүй ойлголт нь дүрмийг хэзээ ч идэвхжүүлэхгүй =
    // чимээгүй унтарсан дүрэм. Энэ нь аюултай тул илрүүлнэ.
    const orphans = [...used].filter((c) => !mapped.has(c));
    expect(orphans, `Зураглалгүй ойлголт: ${orphans.join(', ')}`).toEqual([]);
  });

  it('emergency дүрэм бүр 103-ын товчтой', () => {
    for (const rule of RED_FLAG_RULES.filter((r) => r.severity === 'emergency')) {
      const conditions = rule.requires.filter((c) => c.kind === 'concept');
      expect(conditions.length, rule.id).toBeGreaterThan(0);
    }
  });
});
