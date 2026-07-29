import { describe, expect, it } from 'vitest';
import type { TripOption } from '@hospital/shared';
import { computeBudget, formatMnt, formatRange } from '../budget.js';

const OPTIONS: TripOption[] = [
  { id: 'flt-1', kind: 'flight', titleMn: 'Хүннү Эйр · шууд', priceMnt: 1_620_000 },
  { id: 'htl-1', kind: 'hotel', titleMn: 'Эмнэлгийн урд, 4 од', priceMnt: 210_000 },
  { id: 'pck-1', kind: 'pickup', titleMn: 'Угтах + эмнэлэг хүргэх', priceMnt: 160_000 },
  { id: 'itp-0', kind: 'interpreter', titleMn: 'Орчуулагч авахгүй', priceMnt: 0 },
  { id: 'itp-2', kind: 'interpreter', titleMn: 'Мэргэжлийн орчуулагч', priceMnt: 380_000 },
];

const BASE = {
  plan: 'care' as const,
  planPriceMnt: 390_000,
  planLabelMn: 'Аяллын дэмжлэг багц',
  options: OPTIONS,
  fxRate: 490,
  fxAsOf: '2026-07-28',
};

describe('computeBudget', () => {
  it('сонголтгүй үед зөвхөн багцын үнэ', () => {
    const b = computeBudget({ ...BASE, nights: 4, selections: {} });
    expect(b.lines).toHaveLength(1);
    expect(b.totalMinMnt).toBe(390_000);
    expect(b.totalMaxMnt).toBe(390_000);
  });

  it('буудлын үнэ хоногийн тоогоор үржинэ', () => {
    const b = computeBudget({ ...BASE, nights: 4, selections: { hotel: 'htl-1' } });
    const hotel = b.lines.find((l) => l.kind === 'hotel');
    expect(hotel?.amount).toBe(840_000);
    expect(hotel?.labelMn).toContain('× 4 хоног');
  });

  it('нислэг, угтах нь хоногоор үржихгүй', () => {
    const b = computeBudget({
      ...BASE,
      nights: 7,
      selections: { flight: 'flt-1', pickup: 'pck-1' },
    });
    expect(b.lines.find((l) => l.kind === 'flight')?.amount).toBe(1_620_000);
    expect(b.lines.find((l) => l.kind === 'pickup')?.amount).toBe(160_000);
  });

  it('бүрэн аялал зөв нийлбэртэй', () => {
    const b = computeBudget({
      ...BASE,
      nights: 4,
      selections: {
        flight: 'flt-1',
        hotel: 'htl-1',
        pickup: 'pck-1',
        interpreter: 'itp-2',
      },
    });
    // 390,000 + 1,620,000 + 840,000 + 160,000 + 380,000
    expect(b.totalMinMnt).toBe(3_390_000);
  });

  it('эмнэлгийн зардал интервалаар нэмэгдэнэ', () => {
    const b = computeBudget({
      ...BASE,
      nights: 4,
      selections: { flight: 'flt-1' },
      hospital: { priceMinCny: 400, priceMaxCny: 900 },
    });
    expect(b.medicalEstimate?.minMnt).toBe(196_000);
    expect(b.medicalEstimate?.maxMnt).toBe(441_000);
    expect(b.totalMinMnt).toBe(390_000 + 1_620_000 + 196_000);
    expect(b.totalMaxMnt).toBe(390_000 + 1_620_000 + 441_000);
  });

  it('үнэгүй сонголт мөр болж орно (0₮)', () => {
    const b = computeBudget({ ...BASE, nights: 4, selections: { interpreter: 'itp-0' } });
    expect(b.lines.find((l) => l.kind === 'interpreter')?.amount).toBe(0);
  });

  it('олдохгүй optionId-г алгасана, унахгүй', () => {
    const b = computeBudget({ ...BASE, nights: 4, selections: { flight: 'байхгүй' } });
    expect(b.lines).toHaveLength(1);
  });

  it('ханшийг тооцоонд царцаана', () => {
    const b = computeBudget({ ...BASE, nights: 4, selections: {} });
    expect(b.fxRate).toBe(490);
    expect(b.fxAsOf).toBe('2026-07-28');
  });

  it('хоногийн тоо 0 байсан ч 1 гэж тооцно', () => {
    const b = computeBudget({ ...BASE, nights: 0, selections: { hotel: 'htl-1' } });
    expect(b.lines.find((l) => l.kind === 'hotel')?.amount).toBe(210_000);
  });
});

describe('форматлалт', () => {
  it('formatMnt', () => {
    expect(formatMnt(1_620_000)).toBe('₮1,620,000');
    expect(formatMnt(0)).toBe('₮0');
  });

  it('formatRange', () => {
    expect(formatRange(100, 100)).toBe('₮100');
    expect(formatRange(100, 200)).toBe('₮100 – ₮200');
  });
});
