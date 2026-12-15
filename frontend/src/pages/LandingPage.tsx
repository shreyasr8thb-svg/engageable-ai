import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { BuddyMascot, type CharacterAvatar } from '../animations/BuddyMascot';
import { useAuthStore } from '../stores/useAuthStore';

export const LandingPage: React.FC = () => {
  const { demoLogin, googleLogin, loading } = useAuthStore();
  const [heroAvatar, setHeroAvatar] = useState<CharacterAvatar>('pip');
  const [googleErr, setGoogleErr] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleGoogleTherapistLogin = async () => {
    setGoogleErr(null);
    try {
      await googleLogin();
      navigate('/therapist');
    } catch (e: any) {
      setGoogleErr(e?.message || 'Google Sign-In could not complete.');
    }
  };

  const handleOneClickDemo = async () => {
    try {
      await demoLogin();
    } catch {
      // Allow navigation even if backend briefly offline
    }
    navigate('/demo');
  };

  const handleDashboardDemo = async () => {
    try {
      await demoLogin();
    } catch {
      // continue
    }
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-lavender-50 via-white to-calmteal-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-800 dark:text-slate-100">
      {/* Top Navbar */}
      <header className="max-w-7xl mx-auto px-4 sm:px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-lavender-600 to-calmteal-500 flex items-center justify-center text-white shadow">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-lg text-slate-900 dark:text-white">EngageAble AI</span>
            <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-lavender-100 text-lavender-700 font-semibold">
              CUREX Hackathon — PS13
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/login" className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-lavender-100/60">
            Therapist Login
          </Link>
          <button
            type="button"
            disabled={loading}
            onClick={handleOneClickDemo}
            className="px-4 py-2.5 rounded-xl bg-lavender-600 text-white text-sm font-semibold hover:bg-lavender-700 shadow-sm"
          >
            Launch Guided Demo
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-calmteal-100/80 dark:bg-calmteal-950 text-calmteal-800 dark:text-calmteal-200 text-xs font-bold">
            <HeartHandshake className="w-4 h-4" />
            <span>Assistive Technology for Supervised One-on-One Behavioral Therapy</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Every Response Shapes the{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-lavender-600 to-calmteal-600">
              Next Question.
            </span>
          </h1>

          <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            The therapist decides <strong>what</strong> to teach. Buddy adapts <strong>how</strong> to teach — simplifying choices, switching visual formats, personalising with child interests, and documenting evidence automatically so therapists can stay focused on the child.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/child"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-lavender-600 to-calmteal-600 text-white font-bold shadow-md hover:opacity-95"
            >
              Open Child 3D Stage
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/therapist"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-900 dark:bg-lavender-700 text-white font-bold shadow-sm hover:opacity-95"
            >
              Open Therapist 3D Co-Pilot
            </Link>
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleTherapistLogin}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 font-bold text-slate-800 dark:text-slate-100 hover:border-lavender-400 shadow-sm"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
              </svg>
              Therapist Google Sign-In
            </button>
            <button
              type="button"
              onClick={handleOneClickDemo}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white dark:bg-slate-800 border-2 border-lavender-200 dark:border-slate-700 font-bold text-slate-800 dark:text-slate-100 hover:border-lavender-400"
            >
              Guided Emotions Demo
            </button>
            <button
              type="button"
              onClick={handleDashboardDemo}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200 hover:border-lavender-400"
            >
              Therapist Overview
            </button>
          </div>

          {googleErr && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center justify-between gap-2">
              <span>{googleErr}</span>
              <Link to="/login" className="underline font-bold shrink-0">
                Go to Login
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 p-3 rounded-xl border border-lavender-100 dark:border-slate-700">
              <CheckCircle2 className="w-4 h-4 text-calmteal-600 shrink-0" />
              <span>Interactive 3D Videos + Eye-Comfort Shield</span>
            </div>
            <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 p-3 rounded-xl border border-lavender-100 dark:border-slate-700">
              <Volume2 className="w-4 h-4 text-lavender-600 shrink-0" />
              <span>Live Child Webcam View &amp; Google Auth</span>
            </div>
            <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 p-3 rounded-xl border border-lavender-100 dark:border-slate-700">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Grok + Gemini + Multilingual Offline Mode</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-gradient-to-b from-white to-lavender-50/70 dark:from-slate-800 dark:to-slate-900 rounded-3xl border-2 border-lavender-200 dark:border-slate-700 p-6 shadow-xl space-y-5">
            <BuddyMascot
              mood="encouragement"
              avatar={heroAvatar}
              onSelectAvatar={setHeroAvatar}
              message="Hello! Shall we learn something together?"
            />

            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-700">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Real-Time Adaptive Loop
              </div>
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-lavender-50 dark:bg-slate-700/60">
                <BrainCircuit className="w-5 h-5 text-lavender-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <div className="font-bold text-slate-800 dark:text-slate-100">
                    Missed &ldquo;Which face is happy?&rdquo; (3 choices)
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">
                    AI tests vocabulary vs choice overload: switches to <strong>&ldquo;Can you find the smiling face?&rdquo;</strong> (2 choices) with animal-themed follow-ups.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-calmteal-50 dark:bg-calmteal-950/30">
                <Activity className="w-5 h-5 text-calmteal-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <div className="font-bold text-slate-800 dark:text-slate-100">
                    Zero Manual Therapist Data Entry
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">
                    Response latency, prompt fading (Level 0–4), and downloadable PDF session reports are generated automatically.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Safety & Prototype Banner */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
        <div className="rounded-2xl bg-white/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>
            Prototype Notice: EngageAble AI is an educational and therapy-support prototype using fictional demonstration profiles. It does not diagnose medical, psychological, or intellectual conditions and requires clinical validation before clinical deployment.
          </span>
          <Link to="/register" className="font-semibold text-lavender-600 hover:underline">
            Create Therapist Account
          </Link>
        </div>
      </footer>
    </div>
  );
};
