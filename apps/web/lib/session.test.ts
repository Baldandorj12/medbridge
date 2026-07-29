import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearAnonymousSessionId,
  getAnonymousSessionId,
  setAnonymousSessionId,
  setAuthenticatedSession,
} from './session';

class MemoryStorage {
  private readonly data = new Map<string, string>();
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
  clear(): void {
    this.data.clear();
  }
}

describe('anonymous session', () => {
  beforeEach(() => {
    vi.stubGlobal('sessionStorage', new MemoryStorage());
    vi.stubGlobal('crypto', { randomUUID: () => 'anon-generated' });
  });

  it('sessionStorage-д anonymous ID үүсгэж дахин ашиглана', () => {
    expect(getAnonymousSessionId()).toBe('anon-generated');
    expect(getAnonymousSessionId()).toBe('anon-generated');
  });

  it('нэвтэрсний дараа anonymous ID устгана', () => {
    setAnonymousSessionId('anon-1');
    setAuthenticatedSession({ accessToken: 'access', refreshToken: 'refresh' });
    expect(sessionStorage.getItem('hospital.accessToken')).toBe('access');
    expect(sessionStorage.getItem('hospital.anonymousSessionId')).toBeNull();
  });

  it('гараар clear хийхэд anonymous ID алга болно', () => {
    setAnonymousSessionId('anon-1');
    clearAnonymousSessionId();
    expect(sessionStorage.getItem('hospital.anonymousSessionId')).toBeNull();
  });
});
