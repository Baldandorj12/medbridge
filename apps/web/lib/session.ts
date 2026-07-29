'use client';

const ANON_KEY = 'hospital.anonymousSessionId';
const CONSULTATION_KEY = 'hospital.consultationId';
const SELECTED_REGION_KEY = 'hospital.selectedRegionId';
const ACCESS_TOKEN_KEY = 'hospital.accessToken';
const REFRESH_TOKEN_KEY = 'hospital.refreshToken';

export function getAnonymousSessionId(): string {
  const existing = sessionStorage.getItem(ANON_KEY);
  if (existing) return existing;
  const value = crypto.randomUUID();
  sessionStorage.setItem(ANON_KEY, value);
  return value;
}

export function setAnonymousSessionId(value: string): void {
  sessionStorage.setItem(ANON_KEY, value);
}

export function clearAnonymousSessionId(): void {
  sessionStorage.removeItem(ANON_KEY);
}

export function setAuthenticatedSession(tokens: {
  accessToken: string;
  refreshToken?: string;
}): void {
  sessionStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  if (tokens.refreshToken) sessionStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  clearAnonymousSessionId();
}

export function setConsultationId(value: string): void {
  sessionStorage.setItem(CONSULTATION_KEY, value);
}

export function getConsultationId(): string | null {
  return sessionStorage.getItem(CONSULTATION_KEY);
}

export function setSelectedRegionId(value: string): void {
  sessionStorage.setItem(SELECTED_REGION_KEY, value);
}

export function getSelectedRegionId(): string | null {
  return sessionStorage.getItem(SELECTED_REGION_KEY);
}
