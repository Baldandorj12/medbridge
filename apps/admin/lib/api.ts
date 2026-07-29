'use client';

import { ApiClient } from '@hospital/api-client';

export const api = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1',
  getAccessToken: () => sessionStorage.getItem('hospital.adminAccessToken'),
});
