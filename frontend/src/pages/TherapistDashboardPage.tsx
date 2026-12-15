import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Calendar, CheckCircle2, Play, Sparkles, TrendingUp, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { api } from '../services/api';
import type { AIStatus } from '../types';

export const TherapistDashboardPage: React.FC = () => {
  const [overview, setOverview] = useState<any>(null);
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.getOverview(), api.getAIStatus()])
      .then(([ov, ai]) => {
        setOverview(ov);
        setAiStatus(ai);
      })
      .catch((e) => setError(e.message));
  }, []);

  const counts = overview?.sample_counts || { measurable_attempts: 0, independent_correct: 0, assisted_correct: 0, incorrect: 0 };

  return (
    <TherapistLayout title="Therapist Overview" subtitle="Real-time metrics computed strictly from recorded session events">
      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
          Failed to load dashboard overview: {error}
        </div>
      )}

      {/* AI Mode & Non-Diagnostic Notice Banner */}
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-lavender-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-lavender-100 dark:bg-lavender-950/60 flex items-center justify-center text-lavender-700 dark:text-lavender-300">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Active Engine: {aiStatus?.active_provider === 'grok' ? `Grok AI (${aiStatus.grok_model}) + Offline Fallback` : aiStatus?.active_provider === 'gemini' ? `Gemini AI (${aiStatus.gemini_model})` : 'Offline Adaptive Engine'}
            </div>
            <div className="text-xs text-slate-500">
              Non-diagnostic prototype. Preloaded demo records are clearly tagged as simulated.
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/demo" className="px-3.5 py-2 rounded-xl bg-lavender-600 text-white text-xs font-semibold hover:bg-lavender-700">
            Run Guided Demo
          </Link>
          <Link to="/settings/ai" className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700">
            Configure AI
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Children</span>
            <Users className="w-4 h-4 text-lavender-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {overview?.total_children ?? '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500">Pseudonymous profiles</div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Completed Sessions</span>
            <CheckCircle2 className="w-4 h-4 text-calmteal-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {overview?.completed_sessions ?? '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {overview?.upcoming_planned_sessions ?? 0} planned / templates
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Independent Responses</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {overview?.independent_response_pct !== null && overview?.independent_response_pct !== undefined
              ? `${overview.independent_response_pct}%`
              : 'N/A'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Sample: {counts.independent_correct}/{counts.measurable_attempts} measurable
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Assisted Responses</span>
            <BarChart3 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {overview?.assisted_response_pct !== null && overview?.assisted_response_pct !== undefined
              ? `${overview.assisted_response_pct}%`
              : 'N/A'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Sample: {counts.assisted_correct}/{counts.measurable_attempts} measurable
          </div>
        </div>
      </div>

      {/* Charts + Strategies */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">Frequently Practised Skills</h2>
          <p className="text-xs text-slate-500 mb-4">Attempts &amp; task mastery across recorded sessions</p>
          {overview?.frequently_practised_skills?.length ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overview.frequently_practised_skills.map((s: any) => ({ ...s, name: s.skill_id.replace(/_/g, ' '), masteryPct: Math.round(s.mastery * 100) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="attempts" name="Attempts" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="masteryPct" name="Mastery %" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-12 text-center">Run a session to generate skill charts.</p>
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">Effective Observed Teaching Strategies</h2>
            {overview?.effective_observed_strategies?.length ? (
              <ul className="space-y-2">
                {overview.effective_observed_strategies.map((st: string, idx: number) => (
                  <li key={idx} className="text-xs sm:text-sm bg-calmteal-50 dark:bg-calmteal-950/30 text-calmteal-900 dark:text-calmteal-200 px-3 py-2 rounded-xl border border-calmteal-200 dark:border-calmteal-800">
                    {st}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">Strategies populate automatically as sessions record successes.</p>
            )}
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">Areas Needing Additional Practice</h2>
            {overview?.objectives_needing_practice?.length ? (
              <ul className="space-y-2">
                {overview.objectives_needing_practice.map((obj: any, idx: number) => (
                  <li key={idx} className="flex items-center justify-between text-xs bg-amber-50 dark:bg-amber-950/30 px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800">
                    <span className="font-semibold capitalize">{obj.skill_id.replace(/_/g, ' ')}</span>
                    <span>{Math.round(obj.mastery * 100)}% (n={obj.evidence_count})</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">All tracked objectives currently meet target mastery or await more samples.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-lavender-600" />
            Recent Sessions
          </h2>
          <Link to="/history" className="text-xs font-semibold text-lavender-600 hover:underline">
            View All History
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                <th className="py-2 pr-4">Participant</th>
                <th className="py-2 pr-4">Objective</th>
                <th className="py-2 pr-4">Mode</th>
                <th className="py-2 pr-4">Attempts</th>
                <th className="py-2 pr-4">Independent %</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
              {(overview?.recent_sessions || []).map((s: any) => (
                <tr key={s.id}>
                  <td className="py-3 pr-4 font-semibold">
                    {s.participant_id}
                    {s.is_simulated && (
                      <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                        SIMULATED
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 capitalize text-xs">{s.objective_id.replace(/_/g, ' ')}</td>
                  <td className="py-3 pr-4 text-xs">{s.mode}</td>
                  <td className="py-3 pr-4 text-xs">{s.questions_attempted}</td>
                  <td className="py-3 pr-4 text-xs">{s.independent_pct !== null ? `${s.independent_pct}%` : 'N/A'}</td>
                  <td className="py-3 pr-4">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-lavender-100 text-lavender-800 font-medium capitalize">
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3 flex items-center gap-2">
                    <Link to={`/sessions/${s.id}/analytics`} className="text-xs font-semibold text-calmteal-600 hover:underline">
                      Analytics
                    </Link>
                    {s.status === 'active' && (
                      <Link to={`/session/${s.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-lavender-600 hover:underline">
                        <Play className="w-3 h-3" /> Resume
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </TherapistLayout>
  );
};
