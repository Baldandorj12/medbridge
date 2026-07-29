import { describe, expect, it } from 'vitest';
import { can, isTripUnlocked, planRank, requiredPlanFor } from '../entitlements.js';

describe('planRank', () => {
  it('шатлал зөв эрэмбэлэгдэнэ', () => {
    expect(planRank(null)).toBe(0);
    expect(planRank('free')).toBe(1);
    expect(planRank('precheck')).toBe(2);
    expect(planRank('board')).toBe(3);
    expect(planRank('care')).toBe(4);
  });
});

describe('can — багцын эрх', () => {
  it('багцгүй хэрэглэгчид юу ч нээгдэхгүй', () => {
    expect(can(null, 'search_hospitals')).toBe(false);
    expect(can(null, 'doctor_board')).toBe(false);
  });

  it('үнэгүй багц үндсэн хайлтыг нээнэ', () => {
    expect(can('free', 'search_hospitals')).toBe(true);
    expect(can('free', 'view_recommendations')).toBe(true);
    expect(can('free', 'trip_preview')).toBe(true);
  });

  it('үнэгүй багц Doctor Board-ыг нээхгүй', () => {
    expect(can('free', 'doctor_board')).toBe(false);
    expect(can('free', 'mn_doctor_review')).toBe(false);
  });

  it('board багц эмчийн зөвлөгөө нээнэ, аяллыг нээхгүй', () => {
    expect(can('board', 'doctor_board')).toBe(true);
    expect(can('board', 'board_outcome')).toBe(true);
    expect(can('board', 'trip_planning')).toBe(false);
  });

  it('дээд багц доод бүх эрхийг агуулна', () => {
    expect(can('care', 'search_hospitals')).toBe(true);
    expect(can('care', 'mn_doctor_review')).toBe(true);
    expect(can('care', 'doctor_board')).toBe(true);
    expect(can('care', 'trip_planning')).toBe(true);
    expect(can('care', 'post_care_followup')).toBe(true);
  });
});

describe('requiredPlanFor', () => {
  it('шаардлагатай багцыг буцаана', () => {
    expect(requiredPlanFor('doctor_board')).toBe('board');
    expect(requiredPlanFor('trip_planning')).toBe('care');
    expect(requiredPlanFor('search_hospitals')).toBe('free');
  });
});

describe('isTripUnlocked — хоёр нөхцөл', () => {
  it("care багц + 'come' дүгнэлт = нээгдэнэ", () => {
    expect(isTripUnlocked({ plan: 'care', boardOutcome: 'come' })).toBe(true);
  });

  it('care багц байвч дүгнэлт гараагүй бол нээгдэхгүй', () => {
    expect(isTripUnlocked({ plan: 'care', boardOutcome: null })).toBe(false);
  });

  it("'tests' дүгнэлтээр аялал нээгдэхгүй", () => {
    expect(isTripUnlocked({ plan: 'care', boardOutcome: 'tests' })).toBe(false);
  });

  it("'emergency' дүгнэлтээр аялал нээгдэхгүй", () => {
    expect(isTripUnlocked({ plan: 'care', boardOutcome: 'emergency' })).toBe(false);
  });

  it("'come' дүгнэлттэй ч board багцаар аялал нээгдэхгүй", () => {
    expect(isTripUnlocked({ plan: 'board', boardOutcome: 'come' })).toBe(false);
  });
});
