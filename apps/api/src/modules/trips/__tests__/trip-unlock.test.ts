import { describe, expect, it } from 'vitest';
import { isTripUnlocked } from '@hospital/domain';

describe('trip unlock', () => {
  it('care + come үед нээгдэнэ', () => {
    expect(isTripUnlocked({ plan: 'care', boardOutcome: 'come' })).toBe(true);
  });

  it('care байсан ч tests/watch үед түгжээтэй', () => {
    expect(isTripUnlocked({ plan: 'care', boardOutcome: 'tests' })).toBe(false);
    expect(isTripUnlocked({ plan: 'care', boardOutcome: 'watch' })).toBe(false);
  });

  it('come байсан ч care багцгүй бол түгжээтэй', () => {
    expect(isTripUnlocked({ plan: 'board', boardOutcome: 'come' })).toBe(false);
  });
});
