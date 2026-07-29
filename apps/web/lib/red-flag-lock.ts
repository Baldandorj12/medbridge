export interface RedFlagState {
  consultationId?: string;
  hasRedFlag?: boolean;
  redFlag?: { severity?: string | null } | null;
}

export function isBookingLocked(state: RedFlagState | null | undefined): boolean {
  return Boolean(state?.hasRedFlag || state?.redFlag?.severity === 'emergency');
}

export function lockMessage(state: RedFlagState | null | undefined): string | null {
  return isBookingLocked(state)
    ? 'Яаралтай шинж илэрсэн тул аялал, цаг захиалга түгжигдсэн. Одоо байгаа газартаа яаралтай тусламж авна уу.'
    : null;
}
