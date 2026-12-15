import { create } from 'zustand';
import { api } from '../services/api';
import {
  firebaseGoogleSignIn,
  firebaseTherapistLogout,
  firebaseTherapistRegister,
  firebaseTherapistSignIn,
} from '../services/firebase';
import type { Therapist } from '../types';

interface AuthState {
  therapist: Therapist | null;
  token: string | null;
  authMode: string;
  loading: boolean;
  error: string | null;
  demoLogin: () => Promise<void>;
  googleLogin: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; role: string; clinic_name: string }) => Promise<void>;
  logout: () => void;
}

const savedTherapist = localStorage.getItem('ea_therapist');
const savedToken = localStorage.getItem('ea_token');
const savedMode = localStorage.getItem('ea_auth_mode') || 'local';

export const useAuthStore = create<AuthState>((set) => ({
  therapist: savedTherapist ? JSON.parse(savedTherapist) : null,
  token: savedToken,
  authMode: savedMode,
  loading: false,
  error: null,

  async demoLogin() {
    set({ loading: true, error: null });
    try {
      const res = await api.demoLogin();
      localStorage.setItem('ea_token', res.access_token);
      localStorage.setItem('ea_therapist', JSON.stringify(res.therapist));
      localStorage.setItem('ea_auth_mode', 'demo');
      set({ therapist: res.therapist, token: res.access_token, authMode: 'demo', loading: false });
    } catch (e: any) {
      set({ error: e.message || 'Demo login failed', loading: false });
      throw e;
    }
  },

  async googleLogin() {
    set({ loading: true, error: null });
    try {
      const gUser = await firebaseGoogleSignIn();
      let token = `google_${gUser.uid}`;
      let therapist: Therapist = {
        id: `th_g_${gUser.uid.slice(0, 10)}`,
        email: gUser.email,
        name: gUser.name,
        role: 'Google Authenticated Therapist',
        clinic_name: 'EngageAble AI Cloud',
        is_demo: false,
      };
      try {
        const res = await api.googleSession({
          email: gUser.email,
          name: gUser.name,
          firebase_uid: gUser.uid,
          photo_url: gUser.photoUrl,
        });
        token = res.access_token;
        therapist = res.therapist;
      } catch {
        // Keep Google Firebase session active even if backend offline
      }
      localStorage.setItem('ea_token', token);
      localStorage.setItem('ea_therapist', JSON.stringify(therapist));
      localStorage.setItem('ea_auth_mode', 'google');
      set({ therapist, token, authMode: 'google', loading: false });
    } catch (e: any) {
      set({ error: e.message || 'Google Sign-In failed', loading: false });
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
    localStorage.removeItem('ea_auth_mode');
    set({ therapist: null, token: null, authMode: 'local', error: null });
  },
}));
