const ACCESS = 'hospital.accessToken';
const REFRESH = 'hospital.refreshToken';

interface SecureStoreLike {
  setItemAsync(key: string, value: string): Promise<void>;
  getItemAsync(key: string): Promise<string | null>;
  deleteItemAsync(key: string): Promise<void>;
}

let secureStore: SecureStoreLike | null = null;

export function installSecureStore(store: SecureStoreLike): void {
  secureStore = store;
}

function requireSecureStore(): SecureStoreLike {
  if (!secureStore) {
    throw new Error('Expo SecureStore adapter суулгаагүй байна.');
  }
  return secureStore;
}

export async function saveTokens(accessToken: string, refreshToken: string): Promise<void> {
  const store = requireSecureStore();
  await store.setItemAsync(ACCESS, accessToken);
  await store.setItemAsync(REFRESH, refreshToken);
}

export async function getAccessToken(): Promise<string | null> {
  return requireSecureStore().getItemAsync(ACCESS);
}

export async function clearTokens(): Promise<void> {
  const store = requireSecureStore();
  await store.deleteItemAsync(ACCESS);
  await store.deleteItemAsync(REFRESH);
}
