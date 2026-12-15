import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Mail, Sparkles, Stethoscope } from 'lucide-react';
import { supabaseForgotPassword } from '../services/supabaseCollab';
import { useCollabStore } from '../stores/useCollabStore';

interface Props {
  initialTab?: 'login' | 'register' | 'forgot';
}

export const TherapistAuthPage: React.FC<Props> = ({ initialTab = 'login' }) => {
  const [tab, setTab] = useState<'login' | 'register' | 'forgot'>(initialTab);
  const [fullName, setFullName] = useState('');
  const [specialization, setSpecialization] = useState('Behavioral & Play Therapy (Ages 3–8)');
  const [clinicName, setClinicName] = useState('BrightSteps Collaborative Center');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const { loginDemo, loginWithSupabase, registerWithSupabase, loginTherapistGoogle, authLoading } =
    useCollabStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setNotice(null);
    try {
      if (tab === 'forgot') {
        await supabaseForgotPassword(email);
        setNotice('Password reset link sent if this therapist email is registered.');
        return;
      }
      if (tab === 'register') {
        const res = await registerWithSupabase({
          email,
          password,
          fullName: fullName || email.split('@')[0],
          role: 'therapist',
          specialization,
          clinicName,
        });
        if (res.needsEmailConfirm) {
          setNotice('Therapist account created! Please confirm your email, then sign in.');
          setTab('login');
          return;
        }
        navigate('/therapist');
        return;
      }
      await loginWithSupabase(email, password, 'therapist');
      navigate('/therapist');
    } catch (e: any) {
      setErr(e?.message || 'Therapist sign-in error.');
    }
  };

  const handleGoogleLogin = async () => {
    setErr(null);
    try {
      await loginTherapistGoogle();
      navigate('/therapist');
    } catch (e: any) {
      setErr(e?.message || 'Google Sign-In could not complete.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-calmteal-50/70 via-white to-lavender-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl border-2 border-calmteal-200 p-7 shadow-lg space-y-5">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-extrabold text-calmteal-800">
            <Stethoscope className="w-5 h-5 text-calmteal-600" />
            EngageAble AI
          </Link>
          <Link to="/parent/login" className="text-xs font-bold text-slate-500 hover:text-lavender-700">
            Are you a Parent? &rarr;
          </Link>
        </div>

        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-calmteal-100 text-calmteal-900 text-[11px] font-bold">
            Dedicated Therapist Portal
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {tab === 'login' ? 'Therapist Sign In' : tab === 'register' ? 'Therapist Registration' : 'Reset Therapist Password'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Google Firebase Auth &amp; Supabase Role-Verified Clinical Access.
          </p>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            disabled={authLoading}
            onClick={handleGoogleLogin}
            className="w-full py-2.5 rounded-xl bg-white border-2 border-slate-300 text-slate-800 font-bold text-sm flex items-center justify-center gap-2 hover:border-calmteal-500"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
              <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
            </svg>
            Continue with Google (Therapist Auth)
          </button>

          <button
            type="button"
            onClick={() => {
              loginDemo('therapist');
              navigate('/therapist');
            }}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-calmteal-600 to-lavender-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs hover:opacity-95"
          >
            <Sparkles className="w-4 h-4" />
            One-Click Demo Therapist (Dr. Ananya Rao)
          </button>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setTab('login'); setErr(null); setNotice(null); }}
            className={`flex-1 py-1.5 rounded-lg ${tab === 'login' ? 'bg-white text-calmteal-800 shadow-xs' : 'text-slate-600'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setTab('register'); setErr(null); setNotice(null); }}
            className={`flex-1 py-1.5 rounded-lg ${tab === 'register' ? 'bg-white text-calmteal-800 shadow-xs' : 'text-slate-600'}`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => { setTab('forgot'); setErr(null); setNotice(null); }}
            className={`flex-1 py-1.5 rounded-lg ${tab === 'forgot' ? 'bg-white text-calmteal-800 shadow-xs' : 'text-slate-600'}`}
          >
            Forgot
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {tab === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Therapist Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. Meera Nair"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Specialisation</label>
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Clinic / Practice</label>
                  <input
                    type="text"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>
            </>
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
                placeholder="therapist@clinic.org"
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
            className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 disabled:opacity-60"
          >
            {tab === 'login' ? 'Sign In to Therapist Portal' : tab === 'register' ? 'Register as Therapist' : 'Send Reset Email'}
          </button>
        </form>
      </div>
    </div>
  );
};
