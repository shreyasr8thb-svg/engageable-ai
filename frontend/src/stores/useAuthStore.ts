import { create } from 'zustand';
import { api } from '../services/api';
import {
  firebaseTherapistLogout,
  firebaseTherapistRegister,
  firebaseTherapistSignIn,
} from '../services/firebase';
import type { Therapist } from '../types';

interface AuthState {
  therapist: Therapist | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  demoLogin: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; role: string; clinic_name: string }) => Promise<void>;
  logout: () => void;
}

const savedTherapist = localStorage.getItem('ea_therapist');
const savedToken = localStorage.getItem('ea_token');

export const useAuthStore = create<AuthState>((set) => ({
  therapist: savedTherapist ? JSON.parse(savedTherapist) : null,
  token: savedToken,
  loading: false,
  error: null,

  async demoLogin() {
    set({ loading: true, error: null });
    try {
      const res = await api.demoLogin();
      localStorage.setItem('ea_token', res.access_token);
      localStorage.setItem('ea_therapist', JSON.stringify(res.therapist));
      set({ therapist: res.therapist, token: res.access_token, loading: false });
    } catch (e: any) {
      set({ error: e.message || 'Demo login failed', loading: false });
      throw e;
    }
  },

  async login(email, password) {
    set({ loading: true, error: null });
    try {
      const res = await api.login(email, password);
      // Optional Firebase Auth sync when enabled (never blocks local backend login)
      firebaseTherapistSignIn(email, password).catch(() => {});
      localStorage.setItem('ea_token', res.access_token);
      localStorage.setItem('ea_therapist', JSON.stringify(res.therapist));
      set({ therapist: res.therapist, token: res.access_token, loading: false });
    } catch (e: any) {
      set({ error: e.message || 'Login failed', loading: false });
      throw e;
    }
  },

  async register(payload) {
    set({ loading: true, error: null });
    try {
      const res = await api.register(payload);
      firebaseTherapistRegister(payload.email, payload.password, payload.name).catch(() => {});
      localStorage.setItem('ea_token', res.access_token);
      localStorage.setItem('ea_therapist', JSON.stringify(res.therapist));
      set({ therapist: res.therapist, token: res.access_token, loading: false });
    } catch (e: any) {
      set({ error: e.message || 'Registration failed', loading: false });
      throw e;
    }
  },

  logout() {
    firebaseTherapistLogout().catch(() => {});
    localStorage.removeItem('ea_token');
    localStorage.removeItem('ea_therapist');
    set({ therapist: null, token: null, error: null });
  },
}));
