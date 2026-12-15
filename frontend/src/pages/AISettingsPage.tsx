import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cloud, Cpu, Database, RefreshCw, ShieldAlert, Wifi } from 'lucide-react';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { api } from '../services/api';
import { getFirebaseProjectId, isFirebaseConfigured } from '../services/firebase';
import type { AIStatus } from '../types';

export const AISettingsPage: React.FC = () => {
  const [status, setStatus] = useState<AIStatus | null>(null);
  const [health, setHealth] = useState<any>(null);
  const [testResult, setTestResult] = useState<any>(null);
  const [testing, setTesting] = useState(false);
  const [resetMsg, setResetMsg] = useState('');

  const load = () => {
    api.getAIStatus().then(setStatus).catch(() => {});
    api.health().then(setHealth).catch(() => {});
  };
  useEffect(load, []);

  const handleSaveProvider = async (provider: 'grok' | 'gemini' | 'offline') => {
    if (!status) return;
    const updated = await api.updateAIConfig({
      active_provider: provider,
      ai_enabled: provider !== 'offline',
      strict_objective_lock: status.strict_objective_lock,
      default_thresholds: status.default_thresholds,
    });
    setStatus(updated);
  };

  const handleTest = async (provider: string) => {
    setTesting(true);
    try {
      const res = await api.testAIConnection(provider);
      setTestResult(res);
    } finally {
      setTesting(false);
    }
  };

  const handleResetDemo = async () => {
    const res = await api.resetDemo();
    setResetMsg(res.message);
  };

  return (
    <TherapistLayout title="AI & System Settings" subtitle="Server-side Grok AI, Google Gemini, Offline Adaptive Fallback, and Demo Data Controls">
      <div className="flex flex-wrap gap-2">
        <Link to="/settings/accessibility" className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
          Accessibility Preferences
        </Link>
        <Link to="/settings/ai" className="px-4 py-2 rounded-xl bg-lavender-600 text-white text-xs font-bold">
          AI Engine &amp; System Settings
        </Link>
      </div>

      {status && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-6 space-y-5">
            <div className="flex items-center gap-2 font-bold text-base">
              <Cpu className="w-5 h-5 text-lavender-600" />
              <span>Adaptive Generation Provider</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: 'grok' as const,
                  title: 'Grok AI Mode',
                  desc: status.grok_configured ? `Configured (${status.grok_model})` : 'Key not set — uses fallback',
                },
                {
                  id: 'gemini' as const,
                  title: 'Gemini AI Mode',
                  desc: status.gemini_configured ? `Configured (${status.gemini_model})` : 'Key not set — uses fallback',
                },
                {
                  id: 'offline' as const,
                  title: 'Offline Adaptive Mode',
                  desc: 'Deterministic local engine & question bank',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSaveProvider(opt.id)}
                  className={`text-left p-4 rounded-2xl border-2 transition ${
                    status.active_provider === opt.id
                      ? 'border-lavender-600 bg-lavender-50 dark:bg-lavender-950/40'
                      : 'border-slate-200 dark:border-slate-700 hover:border-lavender-300'
                  }`}
                >
                  <div className="font-bold text-sm">{opt.title}</div>
                  <div className="text-xs text-slate-500 mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                disabled={testing}
                onClick={() => handleTest('grok')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-calmteal-600 text-white text-xs font-bold hover:bg-calmteal-700"
              >
                <Wifi className="w-3.5 h-3.5" />
                {testing ? 'Testing...' : 'Test Grok API Connectivity'}
              </button>
              <button
                type="button"
                disabled={testing}
                onClick={() => handleTest('gemini')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Test Gemini API
              </button>
            </div>

            {testResult && (
              <div
                className={`p-3 rounded-xl text-xs border ${
                  testResult.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <strong>{testResult.provider?.toUpperCase()}:</strong>{' '}
                {testResult.ok
                  ? `Connected cleanly (${testResult.model}).`
                  : `Unavailable (${testResult.reason}). Offline Adaptive Fallback remains 100% operational.`}
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="font-bold text-slate-800 dark:text-slate-200">Adaptive Threshold Defaults</div>
              <div>
                Simplify after <strong>{status.default_thresholds?.incorrect_to_simplify ?? 2}</strong> incorrect &bull; Advance after{' '}
                <strong>{status.default_thresholds?.correct_to_advance ?? 3}</strong> independent correct &bull; Gentle cue at{' '}
                <strong>{status.default_thresholds?.inactivity_cue_seconds ?? 15}s</strong>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5 space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Cloud className="w-4 h-4 text-calmteal-600" />
                <span>Cloud &amp; Database Integrations</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-lavender-600" /> Database Engine
                  </span>
                  <span className="font-bold text-calmteal-700 dark:text-calmteal-300">
                    {health?.database === 'supabase_postgres'
                      ? 'Supabase PostgreSQL'
                      : health?.database === 'sqlite_vercel_tmp'
                      ? 'Vercel Serverless SQLite (/tmp)'
                      : 'SQLite Local'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900">
                  <span className="font-semibold">Firebase Cloud Sync</span>
                  <span className="font-bold text-lavender-700 dark:text-lavender-300">
                    {isFirebaseConfigured() ? `Connected (${getFirebaseProjectId()})` : 'Offline Demo Mode'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5 space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm">
                <ShieldAlert className="w-4 h-4 text-emerald-600" />
                <span>Privacy &amp; Safety Architecture</span>
              </div>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc pl-4">
                <li>API credentials stay strictly in server-side <code>.env</code>; never exposed in frontend code.</li>
                <li>Only pseudonymous learning metadata (never child names or raw media) is sent to external AI.</li>
                <li>Strict Pydantic + Zod schema validation rejects out-of-objective or diagnostic outputs.</li>
                <li>Requires clinical validation, privacy review, and security audit prior to production deployment.</li>
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5 space-y-3">
              <div className="font-bold text-sm">Hackathon Demo Reset</div>
              <p className="text-xs text-slate-500">
                Restore the 3 fictional simulated child profiles (Aarav, Meera, Kabir), simulated baseline, and demo plans cleanly.
              </p>
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-lavender-700 text-white text-xs font-bold"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reset Demonstration Dataset
              </button>
              {resetMsg && <p className="text-xs text-emerald-600 font-semibold">{resetMsg}</p>}
            </div>
          </div>
        </div>
      )}
    </TherapistLayout>
  );
};
