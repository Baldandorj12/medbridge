import { describe, expect, it } from 'vitest';
import { BODY_GROUPS, groupOfRegion, groupRegions } from '../bodyGroups.js';

const region = (id: string) => ({ id, nameMn: id });

describe('BODY_GROUPS — бүрэн бүтэн байдал', () => {
  it('бүлгийн ID давхардаагүй', () => {
    const ids = BODY_GROUPS.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('нэг бүс хоёр бүлэгт орсонгүй', () => {
    const seen = new Set<string>();
    const duplicates: string[] = [];
    for (const group of BODY_GROUPS) {
      for (const id of group.regionIds) {
        if (seen.has(id)) duplicates.push(id);
        seen.add(id);
      }
    }
    expect(duplicates, `Давхардсан бүс: ${duplicates.join(', ')}`).toEqual([]);
  });

  it('бүлэг бүр нэртэй, бүстэй', () => {
    for (const group of BODY_GROUPS) {
      expect(group.labelMn.length, group.id).toBeGreaterThan(0);
      expect(group.regionIds.length, group.id).toBeGreaterThan(0);
    }
  });

  it('гол клиник бүсүүд хамрагдсан', () => {
    // Эдгээр бол бүтээгдэхүүний хамгийн түгээмэл хэрэглээ.
    for (const id of ['epigastric', 'chest', 'upper_abdomen', 'ruq', 'lower_back', 'general']) {
      expect(groupOfRegion(id), `${id} бүлэггүй`).toBeDefined();
    }
  });
});

describe('groupRegions', () => {
  it('бүсүүдийг бүлгээр эрэмбэлнэ', () => {
    const result = groupRegions([region('chest'), region('epigastric'), region('mouth')]);
    expect(result.map((r) => r.group.id)).toEqual(['head', 'chest', 'abdomen']);
  });

  it('бүлэг доторх дараалал тодорхойлолтын дарааллаар', () => {
    const result = groupRegions([region('ruq'), region('epigastric'), region('upper_abdomen')]);
    expect(result[0]!.regions.map((r) => r.id)).toEqual(['epigastric', 'upper_abdomen', 'ruq']);
  });

  it('хоосон бүлэг буцаахгүй', () => {
    const result = groupRegions([region('chest')]);
    expect(result).toHaveLength(1);
    expect(result[0]!.group.id).toBe('chest');
  });

  it('бүлэггүй бүсийг АЛДАХГҮЙ — «Бусад» бүлэгт оруулна', () => {
    // Энэ бол гол баталгаа: шинэ бүс нэмэгдээд бүртгэгдээгүй бол
    // хэрэглэгчид харагдахгүй болж чимээгүй алга болох ёсгүй.
    const result = groupRegions([region('chest'), region('шинэ_бүс')]);
    const other = result.find((r) => r.group.id === 'other');
    expect(other).toBeDefined();
    expect(other!.regions.map((r) => r.id)).toEqual(['шинэ_бүс']);
  });

  it('хоосон оролтод унахгүй', () => {
    expect(groupRegions([])).toEqual([]);
  });

  it('бүх бүс яг нэг удаа гарна', () => {
    const input = [region('chest'), region('epigastric'), region('mouth'), region('тодорхойгүй')];
    const output = groupRegions(input).flatMap((r) => r.regions.map((x) => x.id));
    expect(output.sort()).toEqual(input.map((r) => r.id).sort());
  });
});

describe('groupOfRegion', () => {
  it('зөв бүлгийг олно', () => {
    expect(groupOfRegion('epigastric')?.id).toBe('abdomen');
    expect(groupOfRegion('left_knee')?.id).toBe('legs');
    expect(groupOfRegion('mental')?.id).toBe('systemic');
  });

  it('байхгүй бүсэд undefined', () => {
    expect(groupOfRegion('байхгүй')).toBeUndefined();
  });
});
