import type {
  ConfirmDocumentInput,
  CreatePatientInput,
  HospitalFilters,
  PutAnswersInput,
  PutRegionsInput,
  UploadUrlInput,
} from '@hospital/shared';

export interface ApiClientOptions {
  baseUrl: string;
  getAccessToken?: () => string | null | undefined;
  getAnonymousSessionId?: () => string | null | undefined;
  onAnonymousSessionId?: (value: string) => void;
}

export class ApiClient {
  constructor(private readonly options: ApiClientOptions) {}

  catalog = {
    bodyRegions: (view?: string) =>
      this.request(`/catalog/body-regions${view ? `?view=${encodeURIComponent(view)}` : ''}`),
    symptoms: (regionId: string) => this.request(`/catalog/body-regions/${regionId}/symptoms`),
    plans: () => this.request('/catalog/plans'),
    tripOptions: () => this.request('/catalog/trip-options'),
    phrases: (category?: string) =>
      this.request(`/catalog/phrases${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  };

  consultations = {
    create: (intent: 'findHospital' | 'symptomCheck' | 'planTrip', patientId?: string) =>
      this.request('/consultations', { method: 'POST', body: { intent, patientId } }),
    get: (id: string) => this.request(`/consultations/${id}`),
    updateRegions: (id: string, body: PutRegionsInput) =>
      this.request(`/consultations/${id}/regions`, { method: 'PUT', body }),
    questions: (id: string) => this.request(`/consultations/${id}/questions`),
    updateAnswers: (id: string, body: PutAnswersInput) =>
      this.request(`/consultations/${id}/answers`, { method: 'PUT', body }),
    submit: (id: string) => this.request(`/consultations/${id}/submit`, { method: 'POST' }),
    recommendations: (id: string, filters: HospitalFilters = {}) => {
      const params = new URLSearchParams();
      if (filters.sort) params.set('sort', filters.sort);
      if (filters.interpreterOnly) params.set('interpreterOnly', 'true');
      const query = params.toString();
      return this.request(`/consultations/${id}/recommendations${query ? `?${query}` : ''}`);
    },
  };

  auth = {
    requestOtp: (phone: string) => this.request('/auth/otp/request', { method: 'POST', body: { phone } }),
    verifyOtp: (phone: string, code: string, anonymousSessionId?: string) =>
      this.request('/auth/otp/verify', {
        method: 'POST',
        body: { phone, code, anonymousSessionId },
      }),
    me: () => this.request('/auth/me'),
    /**
     * ⚠️ ЗӨВХӨН ХӨГЖҮҮЛЭЛТ — OTP-гүй шууд нэвтрэх.
     * Production дээр backend 403 буцаана (`dev-auth.controller.ts`).
     */
    devLogin: (
      role: 'patient' | 'doctor' | 'coordinator' | 'admin' = 'patient',
      anonymousSessionId?: string,
    ) => this.request('/auth/dev/login', { method: 'POST', body: { role, anonymousSessionId } }),
  };

  billing = {
    createSubscription: (planId: string, consultationId?: string) =>
      this.request('/billing/subscriptions', { method: 'POST', body: { planId, consultationId } }),
    createPayment: (subscriptionId: string, idempotencyKey: string) =>
      this.request('/billing/payments', {
        method: 'POST',
        headers: { 'Idempotency-Key': idempotencyKey },
        body: { subscriptionId, provider: 'qpay' },
      }),
    /**
     * ⚠️ ЗӨВХӨН ХӨГЖҮҮЛЭЛТ. Production дээр backend 403 буцаана
     * (`dev-payments.controller.ts` — гурван давхар хамгаалалт).
     */
    simulatePayment: (paymentId: string, outcome: 'paid' | 'failed' = 'paid') =>
      this.request('/billing/dev/simulate-payment', {
        method: 'POST',
        body: { paymentId, outcome },
      }),
  };

  patients = {
    list: () => this.request('/patients'),
    create: (body: CreatePatientInput) => this.request('/patients', { method: 'POST', body }),
    update: (id: string, body: Partial<CreatePatientInput>) =>
      this.request(`/patients/${id}`, { method: 'PATCH', body }),
    remove: (id: string) => this.request(`/patients/${id}`, { method: 'DELETE' }),
  };

  documents = {
    uploadUrl: (body: UploadUrlInput) =>
      this.request('/documents/upload-url', { method: 'POST', body }),
    confirm: (body: ConfirmDocumentInput) =>
      this.request('/documents/confirm', { method: 'POST', body }),
    downloadUrl: (id: string) => this.request(`/documents/${id}/download-url`),
  };

  trips = {
    get: (consultationId: string) => this.request(`/trips/${consultationId}`),
    update: (consultationId: string, body: unknown) =>
      this.request(`/trips/${consultationId}`, { method: 'PUT', body }),
    budget: (consultationId: string) => this.request(`/trips/${consultationId}/budget`),
  };

  board = {
    mine: () => this.request('/board/requests'),
    create: (body: { consultationId: string; channel?: 'appVideo' | 'wechat' | 'phone'; requestedSlot?: string }) =>
      this.request('/board/requests', { method: 'POST', body }),
  };

  adminBoard = {
    queue: (stage?: string) =>
      this.request(`/admin/board/queue${stage ? `?stage=${encodeURIComponent(stage)}` : ''}`),
    read: (id: string) => this.request(`/admin/board/requests/${id}`),
    advance: (id: string, body: { stage: string; noteMn?: string }) =>
      this.request(`/admin/board/requests/${id}/stage`, { method: 'PUT', body }),
    outcome: (id: string, body: unknown) =>
      this.request(`/admin/board/requests/${id}/outcome`, { method: 'POST', body }),
  };

  private async request(path: string, init: { method?: string; headers?: Record<string, string>; body?: unknown } = {}) {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...init.headers,
    };
    const token = this.options.getAccessToken?.();
    const anonymousSessionId = this.options.getAnonymousSessionId?.();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (anonymousSessionId) headers['X-Anonymous-Session'] = anonymousSessionId;
    if (init.body !== undefined) headers['Content-Type'] = 'application/json';

    const response = await fetch(`${this.options.baseUrl}${path}`, {
      method: init.method ?? 'GET',
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    const issuedAnonymousSession = data?.anonymousSessionId;
    if (typeof issuedAnonymousSession === 'string') {
      this.options.onAnonymousSessionId?.(issuedAnonymousSession);
    }
    if (!response.ok) {
      const message = data?.error?.message ?? `API request failed: ${response.status}`;
      throw Object.assign(new Error(message), { status: response.status, response: data });
    }
    return data;
  }
}
