import { idbGet, idbSet } from './indexedDb';
import { NextQuestionSchema } from '../ai/schemas';
import type {
  AIStatus,
  AccessibilityConfig,
  ChildProfile,
  SessionPlan,
  TherapySession,
} from '../types';

const API_BASE = '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('ea_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) message = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<{ status: string; app: string; version: string; prototype_disclaimer: string }>('/health'),

  // Auth
  demoLogin: () => request<{ access_token: string; therapist: any; mode: string }>('/auth/demo-login', { method: 'POST' }),
  googleSession: (payload: { email: string; name: string; firebase_uid: string; photo_url?: string }) =>
    request<{ access_token: string; therapist: any; mode: string }>('/auth/google-session', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (email: string, password: string) =>
    request<{ access_token: string; therapist: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: { name: string; email: string; password: string; role: string; clinic_name: string }) =>
    request<{ access_token: string; therapist: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Dashboard & Catalog
  getOverview: () => request<any>('/dashboard/overview'),
  getObjectives: () => request<any[]>('/catalog/objectives'),
  getActivities: () => request<any[]>('/catalog/activities'),

  // Children (with IndexedDB offline cache backup)
  async getChildren(): Promise<ChildProfile[]> {
    try {
      const data = await request<ChildProfile[]>('/children');
      await idbSet('children', data);
      return data;
    } catch (err) {
      const cached = await idbGet<ChildProfile[]>('children');
      if (cached) return cached;
      throw err;
    }
  },
  getChild: (id: string) => request<ChildProfile>(`/children/${id}`),
  createChild: (payload: Partial<ChildProfile>) =>
    request<ChildProfile>('/children', { method: 'POST', body: JSON.stringify(payload) }),
  updateChild: (id: string, payload: Partial<ChildProfile>) =>
    request<ChildProfile>(`/children/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteChild: (id: string) => request<{ deleted: boolean }>(`/children/${id}`, { method: 'DELETE' }),
  getChildAnalytics: (id: string) => request<any>(`/children/${id}/analytics`),
  getChildConsent: (id: string) => request<any[]>(`/children/${id}/consent`),
  updateChildConsent: (id: string, payload: any) =>
    request<any>(`/children/${id}/consent`, { method: 'POST', body: JSON.stringify(payload) }),
  exportChildData: (id: string) => request<any>(`/children/${id}/export`),

  // Session Plans
  getPlans: (childId?: string) =>
    request<SessionPlan[]>(childId ? `/session-plans?child_id=${encodeURIComponent(childId)}` : '/session-plans'),
  getPlan: (planId: string) => request<SessionPlan>(`/session-plans/${planId}`),
  createPlan: (payload: any) => request<SessionPlan>('/session-plans', { method: 'POST', body: JSON.stringify(payload) }),
  updatePlan: (planId: string, updates: any) =>
    request<SessionPlan>(`/session-plans/${planId}`, { method: 'PUT', body: JSON.stringify(updates) }),
  generatePlan: (payload: any) =>
    request<SessionPlan>('/session-plans/generate', { method: 'POST', body: JSON.stringify(payload) }),

  // Sessions
  getSessions: (childId?: string) =>
    request<TherapySession[]>(childId ? `/sessions?child_id=${encodeURIComponent(childId)}` : '/sessions'),
  async startSession(payload: any) {
    const res = await request<{ session: TherapySession; current_question: any; adaptive_state: any }>('/sessions/start', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.current_question) {
      NextQuestionSchema.parse(res.current_question);
    }
    return res;
  },
  getSession: (id: string) => request<{ session: TherapySession; rewards: any[]; analytics: any }>(`/sessions/${id}`),
  async submitResponse(sessionId: string, payload: any) {
    const res = await request<any>(`/sessions/${sessionId}/response`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.next_question) {
      NextQuestionSchema.parse(res.next_question);
    }
    return res;
  },
  pauseSession: (id: string, isBreak = false) =>
    request<{ session: TherapySession }>(`/sessions/${id}/pause?is_break=${isBreak}`, { method: 'POST' }),
  resumeSession: (id: string) => request<{ session: TherapySession }>(`/sessions/${id}/resume`, { method: 'POST' }),
  endSession: (id: string, payload: { stop_reason?: string; initiated_by?: string } = {}) =>
    request<{ session: TherapySession; report_id: string }>(`/sessions/${id}/end`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  overrideSession: (id: string, payload: any) =>
    request<any>(`/sessions/${id}/override`, { method: 'POST', body: JSON.stringify(payload) }),
  getSessionEvents: (id: string) => request<any[]>(`/sessions/${id}/events`),
  getSessionAnalytics: (id: string) => request<any>(`/sessions/${id}/analytics`),

  // Reports & Observations
  getReports: () => request<any[]>('/reports'),
  getReport: (id: string) => request<any>(`/reports/${id}`),
  generateReport: (payload: { session_id: string; therapist_name?: string; therapist_comments?: string }) =>
    request<any>('/reports/generate', { method: 'POST', body: JSON.stringify(payload) }),
  approveReport: (id: string, payload: any) =>
    request<any>(`/reports/${id}/approve`, { method: 'POST', body: JSON.stringify(payload) }),
  reviewObservation: (id: string, payload: { therapist_status: string; therapist_edited_text?: string }) =>
    request<any>(`/observations/${id}/review`, { method: 'POST', body: JSON.stringify(payload) }),

  // Baselines
  getBaselines: (childId?: string) =>
    request<any[]>(childId ? `/baselines?child_id=${encodeURIComponent(childId)}` : '/baselines'),
  createBaseline: (payload: any) => request<any>('/baselines', { method: 'POST', body: JSON.stringify(payload) }),

  // Settings & AI
  getAIStatus: () => request<AIStatus>('/ai/status'),
  updateAIConfig: (payload: any) => request<AIStatus>('/ai/config', { method: 'PUT', body: JSON.stringify(payload) }),
  testAIConnection: (provider: string) => request<any>(`/ai/test?provider=${encodeURIComponent(provider)}`, { method: 'POST' }),
  getAccessibility: () => request<AccessibilityConfig>('/settings/accessibility'),
  updateAccessibility: (payload: Partial<AccessibilityConfig>) =>
    request<AccessibilityConfig>('/settings/accessibility', { method: 'PUT', body: JSON.stringify(payload) }),
  resetDemo: () => request<{ reset: boolean; message: string }>('/demo/reset', { method: 'POST' }),
};
