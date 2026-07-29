import { describe, expect, it } from 'vitest';
import { isBookingLocked, lockMessage } from './red-flag-lock';

describe('red-flag booking lock', () => {
  it('emergency red flag илэрвэл захиалга түгжинэ', () => {
    expect(isBookingLocked({ redFlag: { severity: 'emergency' } })).toBe(true);
  });

  it('хэрэглэгч анхааруулга хаасан ч серверийн hasRedFlag true бол түгжээ хэвээр', () => {
    expect(isBookingLocked({ hasRedFlag: true, redFlag: null })).toBe(true);
  });

  it('хуудсыг дахин ачаалсны дараа серверийн state-ээс түгжээ сэргэнэ', () => {
    const serverState = { consultationId: 'c1', hasRedFlag: true };
    expect(lockMessage(serverState)).toContain('түгжигдсэн');
  });

  it('urgent бол захиалгыг emergency шиг түгжихгүй', () => {
    expect(isBookingLocked({ redFlag: { severity: 'urgent' } })).toBe(false);
  });
});
