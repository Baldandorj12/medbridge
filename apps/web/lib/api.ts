'use client';

import { ApiClient } from '@hospital/api-client';
import { getAnonymousSessionId, setAnonymousSessionId } from './session';

export const api = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1',
  getAccessToken: () => sessionStorage.getItem('hospital.accessToken'),
  getAnonymousSessionId,
  onAnonymousSessionId: setAnonymousSessionId,
});
