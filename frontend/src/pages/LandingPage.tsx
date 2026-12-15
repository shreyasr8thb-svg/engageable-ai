import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Baby,
  CheckCircle2,
  ClipboardCheck,
  HeartHandshake,
  Lock,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserPlus,
} from 'lucide-react';
import { useCollabStore } from '../stores/useCollabStore';

export const LandingPage: React.FC = () => {
  const { loginDemo } = useCollabStore();
  const navigate = useNavigate();

  const handleParentDemo = () => {
    loginDemo('parent');
    navigate('/parent');
  };

  const handleTherapistDemo = () => {
    loginDemo('therapist');
    navigate('/therapist');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-lavender-50/70 via-white to-calmteal-50/40 text-slate-800 scroll-smooth">
      {/* Navbar */}
      <header className="max-w-7xl mx-auto px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-lavender-600 to-calmteal-500 flex items-center justify-center text-white shadow-sm">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-lg text-slate-900">EngageAble AI</span>
            <span className="hidden sm:inline-block ml-2 text-xs px-2.5 py-0.5 rounded-full bg-lavender-100 text-lavender-800 font-bold">
              Parent–Therapist Care Platform
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
          <a href="#how-it-works" className="hover:text-lavender-700">How It Works</a>
          <a href="#benefits" className="hover:text-lavender-700">Benefits</a>
          <a href="#safety" className="hover:text-lavender-700">Privacy &amp; Safety</a>
        </nav>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/parent/login"
            className="px-4 py-2 rounded-xl border border-lavender-300 bg-white text-sm font-bold text-lavender-800 hover:bg-lavender-50"
          >
            Parent Login
          </Link>
          <Link
            to="/therapist/login"
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800"
          >
            Therapist Login
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-7 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-calmteal-100/80 text-calmteal-900 text-xs font-bold">
            <Sparkles className="w-4 h-4 text-calmteal-700" />
            <span>CUREX Healthcare Hackathon • Ages 3–8 Behavioral Support</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Connecting Parents &amp; Therapists Around Every{' '}
            <span className="text-lavender-700">Child&rsquo;s World.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            EngageAble AI bridges home life and behavioral therapy for children aged 3–8 with
            intellectual disabilities. Parents share daily home observations, therapists design
            interest-led sessions, and children participate in joyful, sensory-safe interactive
            activities with fewer manual prompts.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleParentDemo}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-lavender-600 text-white font-bold shadow-sm hover:bg-lavender-700"
            >
              Try Demo Parent Portal
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleTherapistDemo}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-calmteal-600 text-white font-bold shadow-sm hover:bg-calmteal-700"
            >
              Try Demo Therapist Portal
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to="/parent/register"
              className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:border-lavender-400"
            >
              <UserPlus className="w-4 h-4 text-lavender-600" />
              Create Parent Account
            </Link>
            <Link
              to="/therapist/register"
              className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:border-calmteal-500"
            >
              <Stethoscope className="w-4 h-4 text-calmteal-600" />
              Therapist Sign Up
            </Link>
          </div>
        </motion.div>

        {/* Original Meaningful Parent–Therapist Collaboration Illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="lg:col-span-5"
        >
          <div className="bg-white rounded-3xl border-2 border-lavender-200 p-6 shadow-md space-y-4">
            <svg viewBox="0 0 420 250" className="w-full h-auto rounded-2xl bg-sky-50/70" aria-label="Parent and therapist collaborating with child and elephant companion">
              {/* Soft ground & bridge */}
              <rect x="0" y="195" width="420" height="55" fill="#d1fae5" rx="8" />
              <path d="M90 120 Q210 55 330 120" fill="none" stroke="#8b5cf6" strokeWidth="4" strokeDasharray="7 6" />

              {/* Parent Card (Home) */}
              <rect x="24" y="96" width="96" height="96" rx="18" fill="#ffffff" stroke="#c4b5fd" strokeWidth="2.5" />
              <circle cx="72" cy="128" r="16" fill="#fde68a" />
              <path d="M52 170 Q72 150 92 170" fill="#a78bfa" />
              <text x="72" y="185" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#4c1d95">Parent (Home)</text>

              {/* Child + Elephant Companion (Center) */}
              <circle cx="210" cy="135" r="46" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
              <ellipse cx="182" cy="132" rx="11" ry="16" fill="#93c5fd" stroke="#3b82f6" strokeWidth="2" />
              <ellipse cx="238" cy="132" rx="11" ry="16" fill="#93c5fd" stroke="#3b82f6" strokeWidth="2" />
              <circle cx="210" cy="132" r="20" fill="#bfdbfe" stroke="#3b82f6" strokeWidth="2" />
              <circle cx="203" cy="128" r="2.5" fill="#1e293b" />
              <circle cx="217" cy="128" r="2.5" fill="#1e293b" />
              <path d="M206 140 Q210 156 220 153" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
              <text x="210" y="196" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#92400e">Child + Companion</text>

              {/* Therapist Card (Clinic/Live) */}
              <rect x="300" y="96" width="96" height="96" rx="18" fill="#ffffff" stroke="#5eead4" strokeWidth="2.5" />
              <circle cx="348" cy="128" r="16" fill="#fecdd3" />
              <path d="M328 170 Q348 150 368 170" fill="#14b8a6" />
              <text x="348" y="185" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0f766e">Therapist</text>
            </svg>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-lavender-50 border border-lavender-100">
                <div className="font-extrabold text-lavender-900">Home-to-Clinic Bridge</div>
                <p className="text-slate-600 mt-0.5">Daily mood, routine, photo &amp; voice updates shared privately.</p>
              </div>
              <div className="p-3 rounded-2xl bg-calmteal-50 border border-calmteal-100">
                <div className="font-extrabold text-calmteal-900">Synchronised Kids Play</div>
                <p className="text-slate-600 mt-0.5">Therapist-guided stories, matching, AAC &amp; sensory breaks.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* How the Platform Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">How Collaborative Therapy Works</h2>
          <p className="text-sm text-slate-600">
            A seamless circle of support linking home observations, tailored sessions, and verified outcomes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: '1',
              title: 'Consent & Connect',
              desc: 'Parent sets up the child profile, grants explicit consent, and connects with an approved therapist.',
              icon: UserPlus,
            },
            {
              step: '2',
              title: 'Share Home Life',
              desc: 'Parent logs daily meals, sleep, moods, and comfort triggers with private photo or voice notes.',
              icon: ClipboardCheck,
            },
            {
              step: '3',
              title: 'Plan & Play Together',
              desc: 'Therapist builds interest-led sessions (with optional anonymized Gemini AI) and launches the kids room.',
              icon: Sparkles,
            },
            {
              step: '4',
              title: 'Measure & Approve',
              desc: 'Compare sustained engagement vs traditional baseline and share therapist-approved PDF reports.',
              icon: CheckCircle2,
            },
          ].map(({ step, title, desc, icon: Icon }) => (
            <div key={step} className="bg-white rounded-2xl border border-lavender-200 p-5 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-lavender-100 text-lavender-800 text-xs font-extrabold flex items-center justify-center">
                  {step}
                </span>
                <Icon className="w-5 h-5 text-calmteal-600" />
              </div>
              <h3 className="font-extrabold text-slate-900">{title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits for Parents, Therapists and Children */}
      <section id="benefits" className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl border border-lavender-200 p-6 space-y-3">
            <MessageSquareHeart className="w-7 h-7 text-lavender-600" />
            <h3 className="text-lg font-extrabold text-slate-900">For Parents</h3>
            <ul className="text-sm text-slate-600 space-y-1.5 list-disc pl-4">
              <li>Quick daily home observation check-ins &amp; voice notes</li>
              <li>Real-time messaging and clear home practice guides</li>
              <li>Full control over consent &amp; therapist access revocation</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-calmteal-200 p-6 space-y-3">
            <Stethoscope className="w-7 h-7 text-calmteal-600" />
            <h3 className="text-lg font-extrabold text-slate-900">For Therapists</h3>
            <ul className="text-sm text-slate-600 space-y-1.5 list-disc pl-4">
              <li>Unified patient timeline &amp; overlap-safe appointment calendar</li>
              <li>Synchronised therapy room keeping focus on the child</li>
              <li>Baseline vs adaptive engagement &amp; prompting analytics</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-amber-200 p-6 space-y-3">
            <Baby className="w-7 h-7 text-amber-600" />
            <h3 className="text-lg font-extrabold text-slate-900">For Children (Ages 3–8)</h3>
            <ul className="text-sm text-slate-600 space-y-1.5 list-disc pl-4">
              <li>Friendly Elephant, Rabbit, Panda &amp; Teddy companions</li>
              <li>Sensory-safe visuals, voice narration &amp; big touch targets</li>
              <li>Immediate calm breathing break anytime — zero pressure</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Privacy & Child Safety Section */}
      <section id="safety" className="max-w-7xl mx-auto px-4 sm:px-8 pb-12 pt-4">
        <div className="bg-white rounded-3xl border border-emerald-200 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full">
              <ShieldCheck className="w-4 h-4" />
              Privacy, Consent &amp; Non-Diagnostic Safeguards
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">Built for Child Safety First</h3>
            <p className="text-sm text-slate-600">
              Row-Level Security ensures therapists only see children with an active, parent-approved connection.
              Uploaded photos, videos, and voice notes stay in private encrypted storage accessed via short-lived signed URLs.
              EngageAble AI supports behavioral therapy and never diagnoses or replaces professional clinicians.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link to="/parent/login" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-lavender-600 text-white text-sm font-bold">
              <Lock className="w-4 h-4" /> Parent Portal
            </Link>
            <Link to="/therapist/login" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold">
              <Lock className="w-4 h-4" /> Therapist Portal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
