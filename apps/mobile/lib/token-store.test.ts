import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearTokens, getAccessToken, installSecureStore, saveTokens } from './token-store';

function memorySecureStore() {
  const data = new Map<string, string>();
  return {
    setItemAsync: vi.fn(async (key: string, value: string) => {
      data.set(key, value);
    }),
    getItemAsync: vi.fn(async (key: string) => data.get(key) ?? null),
    deleteItemAsync: vi.fn(async (key: string) => {
      data.delete(key);
    }),
  };
}

describe('mobile token-store', () => {
  beforeEach(() => {
    installSecureStore(memorySecureStore());
  });

  it('refresh/access token-г SecureStore adapter руу хадгална', async () => {
    await saveTokens('access-1', 'refresh-1');
    await expect(getAccessToken()).resolves.toBe('access-1');
  });

  it('logout үед token-ууд устна', async () => {
    await saveTokens('access-1', 'refresh-1');
    await clearTokens();
    await expect(getAccessToken()).resolves.toBeNull();
  });
});
