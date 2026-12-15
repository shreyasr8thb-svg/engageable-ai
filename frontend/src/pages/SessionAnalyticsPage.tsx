import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { api } from '../services/api';

export const SessionAnalyticsPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>(id || '');
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    api.getSessions().then((list) => {
      setSessions(list);
      if (!id && list.length > 0) setSelectedId(list[0].id);
    });
  }, []);

  useEffect(() => {
    const target = id || selectedId;
    if (!target) return;
    api.getSessionAnalytics(target).then(setAnalytics).catch(() => {});
  }, [id, selectedId]);

  const counts = analytics?.counts || {};

  return (
    <TherapistLayout title="Detailed Session Analytics" subtitle="Event-backed adaptive timeline, format comparison, and learning difficulty map">
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-500">Session:</label>
          <select
            value={id || selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.participant_id} &bull; {s.active_objective_id.replace(/_/g, ' ')} ({s.mode})
              </option>
            ))}
          </select>
        </div>
        {analytics && (
          <div className="flex items-center gap-2 text-xs">
            {analytics.is_simulated && (
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold">SIMULATED SESSION</span>
            )}
            <span className="px-2.5 py-1 rounded-full bg-lavender-100 text-lavender-800 font-semibold">
              {analytics.evidence_note}
            </span>
          </div>
        )}
      </div>

      {analytics && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Attempted', val: counts.questions_attempted ?? 0 },
              { label: 'Independent', val: counts.independent_correct ?? 0 },
              { label: 'Assisted', val: counts.assisted_correct ?? 0 },
              { label: 'Incorrect', val: counts.incorrect ?? 0 },
              { label: 'Uncertain/Skip', val: (counts.uncertain ?? 0) + (counts.skipped ?? 0) },
              { label: 'Breaks', val: analytics.break_count ?? 0 },
            ].map((k) => (
              <div key={k.label} className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-4 text-center">
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{k.val}</div>
                <div className="text-xs text-slate-500">{k.label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5">
              <h2 className="text-base font-bold mb-1">Difficulty &amp; Assistance Adaptation Timeline</h2>
              <p className="text-xs text-slate-500 mb-4">Tracks real-time difficulty and prompt fading levels across steps</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.timeline}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="step" />
                    <YAxis domain={[0, 5]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="difficulty" name="Difficulty" stroke="#8b5cf6" strokeWidth={3} />
                    <Line type="monotone" dataKey="assistance_level" name="Assistance Level" stroke="#14b8a6" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5">
              <h2 className="text-base font-bold mb-1">Response-Format Comparison</h2>
              <p className="text-xs text-slate-500 mb-4">Sample counts shown per presentation format</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.format_comparison.map((f: any) => ({ ...f, name: f.format.replace(/_/g, ' ') }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="independent" name="Independent" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="assisted" name="Assisted" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="incorrect" name="Incorrect" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Question-by-Question History */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Adaptive Question &amp; Strategy History</h2>
              <Link to="/reports" className="text-xs font-semibold text-lavender-600 hover:underline">
                Open Session Reports
              </Link>
            </div>
            <div className="space-y-2.5">
              {(analytics.timeline || []).map((step: any) => (
                <div key={step.step} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-900 dark:text-white">
                      Step {step.step}: {step.question_id} ({step.activity_type.replace(/_/g, ' ')})
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      Strategy: <strong>{step.strategy}</strong> &bull; {step.rationale}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="px-2.5 py-0.5 rounded-full bg-calmteal-100 text-calmteal-800 font-bold capitalize">
                      {step.correctness.replace(/_/g, ' ')}
                    </span>
                    <div className="text-[11px] text-slate-400 mt-1">
                      Diff {step.difficulty} | Ast L{step.assistance_level} | {step.response_time_ms}ms
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </TherapistLayout>
  );
};
