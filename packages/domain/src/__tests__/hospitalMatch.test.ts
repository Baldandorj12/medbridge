import { describe, expect, it } from 'vitest';
import type { Hospital } from '@hospital/shared';
import { CLINICAL_CONCEPTS as C } from '../concepts.js';
import { rankHospitals } from '../hospitalMatch.js';

function hospital(over: Partial<Hospital> & Pick<Hospital, 'id' | 'nameMn'>): Hospital {
  return {
    nameCn: '医院',
    addressCn: '上海',
    hasInterpreterMn: false,
    nameStatus: 'verified',
    addressStatus: 'verified',
    rationaleStatus: 'verified',
    tags: [],
    departments: [],
    ...over,
  } as Hospital;
}

const ZHONGSHAN = hospital({
  id: 'h1',
  nameMn: 'Жуншань',
  priceMinCny: 400,
  priceMaxCny: 900,
  waitHours: 24,
  hasInterpreterMn: true,
  departments: [
    { id: 'gastroenterology', nameMn: 'Гастроэнтерологи', nameCn: '消化科', strength: 95 },
    { id: 'cardiology', nameMn: 'Зүрх судас', nameCn: '心血管科', strength: 88 },
  ],
});

const RUIJIN = hospital({
  id: 'h2',
  nameMn: 'Рүйжин',
  priceMinCny: 300,
  priceMaxCny: 800,
  waitHours: 36,
  hasInterpreterMn: true,
  departments: [
    { id: 'endocrinology', nameMn: 'Дотоод шүүрэл', nameCn: '内分泌科', strength: 95 },
    { id: 'gastroenterology', nameMn: 'Гастроэнтерологи', nameCn: '消化科', strength: 75 },
  ],
});

const FIRST = hospital({
  id: 'h3',
  nameMn: 'Нэгдүгээр',
  priceMinCny: 250,
  priceMaxCny: 600,
  waitHours: 24,
  hasInterpreterMn: false,
  departments: [
    { id: 'general-internal', nameMn: 'Дотрын ерөнхий', nameCn: '普通内科', strength: 80 },
  ],
});

const ALL = [ZHONGSHAN, RUIJIN, FIRST];

describe('rankHospitals', () => {
  it('ходоодны зовиурт гастроэнтерологиор хүчтэй эмнэлэг тэргүүлнэ', () => {
    const ranked = rankHospitals(
      { regionIds: ['epigastric'], concepts: [C.PAIN_AFTER_EATING] },
      ALL,
    );
    expect(ranked[0]?.hospital.id).toBe('h1');
    expect(ranked[0]?.rank).toBe(1);
    expect(ranked[0]?.matchedDepartmentId).toBe('gastroenterology');
  });

  it('дотоод шүүрлийн зовиурт Рүйжин тэргүүлнэ', () => {
    const ranked = rankHospitals(
      { regionIds: ['thyroid'], concepts: [C.EXCESSIVE_THIRST] },
      ALL,
    );
    expect(ranked[0]?.hospital.id).toBe('h2');
    expect(ranked[0]?.matchedDepartmentId).toBe('endocrinology');
  });

  it('ойлголтын дохио бүсийн дохиооос хүчтэй', () => {
    // Бүс нь хэвлий (гастро) ч ойлголт нь зүрхний → зүрхээр хүчтэй нь дээгүүр
    const ranked = rankHospitals(
      { regionIds: ['epigastric'], concepts: [C.CHEST_PAIN_PRESSURE] },
      ALL,
    );
    expect(ranked[0]?.matchedDepartmentId).toBe('cardiology');
  });

  it('бүх эмнэлэг эрэмбэтэй, дараалсан дугаартай буцна', () => {
    const ranked = rankHospitals({ regionIds: ['epigastric'], concepts: [] }, ALL);
    expect(ranked).toHaveLength(3);
    expect(ranked.map((r) => r.rank)).toEqual([1, 2, 3]);
  });

  it('орчуулагчийн шүүлтүүр ажиллана', () => {
    const ranked = rankHospitals({ regionIds: ['epigastric'], concepts: [] }, ALL, {
      interpreterOnly: true,
    });
    expect(ranked.map((r) => r.hospital.id)).toEqual(['h1', 'h2']);
  });

  it('үнээр эрэмбэлэх', () => {
    const ranked = rankHospitals({ regionIds: [], concepts: [] }, ALL, { sort: 'price' });
    expect(ranked.map((r) => r.hospital.id)).toEqual(['h3', 'h2', 'h1']);
  });

  it('хүлээлтээр эрэмбэлэх', () => {
    const ranked = rankHospitals({ regionIds: [], concepts: [] }, ALL, { sort: 'wait' });
    expect(ranked[ranked.length - 1]?.hospital.id).toBe('h2');
  });

  it('тохирох тасаггүй ч тайлбар хоосон биш', () => {
    const ranked = rankHospitals({ regionIds: ['toes'], concepts: [] }, [FIRST]);
    expect(ranked[0]?.reasonMn.length).toBeGreaterThan(0);
  });

  it('хүчтэй тасгийн тайлбарт "онцгой хүчтэй" гэж бичнэ', () => {
    const ranked = rankHospitals(
      { regionIds: ['epigastric'], concepts: [C.PAIN_AFTER_EATING] },
      [ZHONGSHAN],
    );
    expect(ranked[0]?.reasonMn).toContain('онцгой хүчтэй');
  });

  it('эмнэлэггүй жагсаалтад унахгүй', () => {
    expect(rankHospitals({ regionIds: ['chest'], concepts: [] }, [])).toEqual([]);
  });
});
