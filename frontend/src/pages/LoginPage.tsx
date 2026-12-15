import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Sparkles } from 'lucide-react';
import { isFirebaseConfigured } from '../services/firebase';
import { useAuthStore } from '../stores/useAuthStore';

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('demo@engageable.ai');
  const [password, setPassword] = useState('demo1234');
  const { login, demoLogin, googleLogin, loading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/therapist');
    } catch {
      // handled in store
    }
  };

  const handleGoogle = async () => {
    try {
      await googleLogin();
      navigate('/therapist');
    } catch {
      // error displayed from store
    }
  };

  const handleDemo = async () => {
    try {
      await demoLogin();
      navigate('/therapist');
    } catch {
      // handled
    }
  };

  return (
    <div className="min-h-screen bg-lavender-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-lavender-200 dark:border-slate-800 shadow-lg p-8 space-y-5">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 text-lavender-700 dark:text-lavender-300 font-bold text-lg">
            <Sparkles className="w-5 h-5" />
            <span>EngageAble AI</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Therapist Sign In</h1>
          <p className="text-sm text-slate-500">Access Therapist Live Co-Pilot, child profiles, and reaction reports.</p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            disabled={loading || !isFirebaseConfigured()}
            onClick={handleGoogle}
            className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-700 shadow-xs disabled:opacity-60"
          >
            <GoogleIcon />
            <span>Continue with Google (Therapist Auth)</span>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={handleDemo}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-lavender-600 to-calmteal-600 text-white font-bold text-sm hover:opacity-95 shadow-sm"
          >
            One-Click Demo Login (Dr. Ananya Rao)
          </button>
        </div>

        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-slate-200 dark:border-slate-700" />
          <span className="shrink mx-3 text-xs text-slate-400">or sign in with email</span>
          <div className="flex-grow border-t border-slate-200 dark:border-slate-700" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-900 dark:bg-lavender-700 text-white font-semibold text-sm hover:opacity-90"
          >
            <LogIn className="w-4 h-4" />
            Sign In
          </button>
        </form>

        <div className="text-center text-xs text-slate-500 space-y-1">
          <p>
            New therapist?{' '}
            <Link to="/register" className="text-lavender-600 font-semibold hover:underline">
              Create an account
            </Link>
          </p>
          <p className="text-[11px] text-slate-400">
            Supports Firebase Google Authentication + Local Offline Demonstration Mode.
          </p>
        </div>
      </div>
    </div>
  );
};
