import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Sparkles } from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('demo@engageable.ai');
  const [password, setPassword] = useState('demo1234');
  const { login, demoLogin, loading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch {
      // handled in store
    }
  };

  const handleDemo = async () => {
    try {
      await demoLogin();
      navigate('/dashboard');
    } catch {
      // handled
    }
  };

  return (
    <div className="min-h-screen bg-lavender-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-lavender-200 dark:border-slate-800 shadow-lg p-8 space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 text-lavender-700 dark:text-lavender-300 font-bold text-lg">
            <Sparkles className="w-5 h-5" />
            <span>EngageAble AI</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Therapist Sign In</h1>
          <p className="text-sm text-slate-500">Access child learning profiles, session planning, and adaptive reports.</p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleDemo}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-lavender-600 to-calmteal-600 text-white font-bold text-sm hover:opacity-95 shadow-sm"
        >
          One-Click Demo Login (Dr. Ananya Rao)
        </button>

        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-slate-200 dark:border-slate-700" />
          <span className="shrink mx-3 text-xs text-slate-400">or sign in with credentials</span>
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

          {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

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
            Running in local SQLite + Offline-ready demonstration mode (no Firebase credentials required).
          </p>
        </div>
      </div>
    </div>
  );
};
