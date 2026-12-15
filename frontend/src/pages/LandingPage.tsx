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
  const { demoLogin, loading } = useAuthStore();
  const [heroAvatar, setHeroAvatar] = useState<CharacterAvatar>('pip');
  const navigate = useNavigate();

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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 p-3 rounded-xl border border-lavender-100 dark:border-slate-700">
              <CheckCircle2 className="w-4 h-4 text-calmteal-600 shrink-0" />
              <span>Grok AI + Gemini + Full Offline Mode</span>
            </div>
            <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 p-3 rounded-xl border border-lavender-100 dark:border-slate-700">
              <Volume2 className="w-4 h-4 text-lavender-600 shrink-0" />
              <span>English, Kannada, Hindi &amp; Tamil</span>
            </div>
            <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 p-3 rounded-xl border border-lavender-100 dark:border-slate-700">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Non-Diagnostic &amp; Child-Safe</span>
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
