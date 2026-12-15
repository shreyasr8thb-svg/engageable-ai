import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartHandshake, KeyRound, Mail, Sparkles, UserCheck } from 'lucide-react';
import { supabaseForgotPassword } from '../services/supabaseCollab';
import { useCollabStore } from '../stores/useCollabStore';

interface Props {
  initialTab?: 'login' | 'register' | 'forgot';
}

export const ParentAuthPage: React.FC<Props> = ({ initialTab = 'login' }) => {
  const [tab, setTab] = useState<'login' | 'register' | 'forgot'>(initialTab);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const { loginDemo, loginWithSupabase, registerWithSupabase, authLoading } = useCollabStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setNotice(null);
    try {
      if (tab === 'forgot') {
        await supabaseForgotPassword(email);
        setNotice('Password reset instructions sent if this email is registered.');
        return;
      }
      if (tab === 'register') {
        const res = await registerWithSupabase({
          email,
          password,
          fullName: fullName || email.split('@')[0],
          role: 'parent',
        });
        if (res.needsEmailConfirm) {
          setNotice('Account created! Please check your email to confirm, then sign in.');
          setTab('login');
          return;
        }
        navigate('/parent');
        return;
      }
      await loginWithSupabase(email, password, 'parent');
      navigate('/parent');
    } catch (e: any) {
      setErr(e?.message || 'Authentication error.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender-50 via-white to-sky-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl border-2 border-lavender-200 p-7 shadow-lg space-y-5">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-extrabold text-lavender-800">
            <HeartHandshake className="w-5 h-5 text-calmteal-600" />
            EngageAble AI
          </Link>
          <Link to="/therapist/login" className="text-xs font-bold text-slate-500 hover:text-calmteal-700">
            Are you a Therapist? &rarr;
          </Link>
        </div>

        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-lavender-100 text-lavender-800 text-[11px] font-bold">
            Dedicated Parent Portal
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {tab === 'login' ? 'Parent Sign In' : tab === 'register' ? 'Parent Registration' : 'Reset Parent Password'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Secure Supabase Authentication for managing your child’s care &amp; home observations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            loginDemo('parent');
            navigate('/parent');
          }}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-lavender-600 to-calmteal-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs hover:opacity-95"
        >
          <Sparkles className="w-4 h-4" />
          One-Click Demo Parent (Priya Sharma &amp; Aarav)
        </button>

        <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setTab('login'); setErr(null); setNotice(null); }}
            className={`flex-1 py-1.5 rounded-lg ${tab === 'login' ? 'bg-white text-lavender-800 shadow-xs' : 'text-slate-600'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setTab('register'); setErr(null); setNotice(null); }}
            className={`flex-1 py-1.5 rounded-lg ${tab === 'register' ? 'bg-white text-lavender-800 shadow-xs' : 'text-slate-600'}`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => { setTab('forgot'); setErr(null); setNotice(null); }}
            className={`flex-1 py-1.5 rounded-lg ${tab === 'forgot' ? 'bg-white text-lavender-800 shadow-xs' : 'text-slate-600'}`}
          >
            Forgot
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {tab === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Parent / Guardian Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Priya Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="parent@example.com"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          {tab !== 'forgot' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          {err && <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">{err}</div>}
          {notice && <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">{notice}</div>}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-800 disabled:opacity-60"
          >
            <UserCheck className="w-4 h-4" />
            {tab === 'login' ? 'Sign In to Parent Portal' : tab === 'register' ? 'Create Parent Account' : 'Send Reset Email'}
          </button>
        </form>
      </div>
    </div>
  );
};
