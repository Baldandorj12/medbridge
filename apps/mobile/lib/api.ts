import { ApiClient } from '@hospital/api-client';
import { getAccessToken } from './token-store';

export function createMobileApiClient(baseUrl: string): ApiClient {
  return new ApiClient({
    baseUrl,
    getAccessToken: () => null,
  });
}

export async function createAuthorizedHeaders(): Promise<Record<string, string>> {
  const token = await getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
