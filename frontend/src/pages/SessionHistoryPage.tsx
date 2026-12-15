import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Eye, Play, RotateCcw } from 'lucide-react';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { api } from '../services/api';

export const SessionHistoryPage: React.FC = () => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [replaySession, setReplaySession] = useState<any>(null);
  const [replayStep, setReplayStep] = useState(0);

  useEffect(() => {
    api.getSessions().then(setSessions).catch(() => {});
  }, []);

  const handleOpenReplay = async (sessionId: string) => {
    const analytics = await api.getSessionAnalytics(sessionId);
    setReplaySession(analytics);
    setReplayStep(0);
  };

  return (
    <TherapistLayout title="Session History & Simulated Replay" subtitle="Review completed, active, stopped, and simulated replay sessions">
      {replaySession && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-lavender-400 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-base">
                Simulated Session Replay — {replaySession.participant_id}
              </h2>
              <p className="text-xs text-slate-500">Step-by-step adaptive inspection ({replaySession.timeline?.length || 0} recorded steps)</p>
            </div>
            <button type="button" onClick={() => setReplaySession(null)} className="text-xs font-semibold text-slate-500 hover:underline">
              Close Replay
            </button>
          </div>

          {replaySession.timeline?.length > 0 && (
            <div className="p-4 rounded-xl bg-lavender-50 dark:bg-slate-900 space-y-2 text-sm">
              <div className="font-bold">
                Step {replayStep + 1} / {replaySession.timeline.length}: {replaySession.timeline[replayStep].question_id}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                Activity: {replaySession.timeline[replayStep].activity_type} &bull; Format: {replaySession.timeline[replayStep].presentation_format}
              </div>
              <div className="text-xs">
                Outcome: <strong className="capitalize">{replaySession.timeline[replayStep].correctness.replace(/_/g, ' ')}</strong> &bull; Rationale: {replaySession.timeline[replayStep].rationale}
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  disabled={replayStep === 0}
                  onClick={() => setReplayStep((s) => Math.max(0, s - 1))}
                  className="px-3 py-1.5 rounded-lg border text-xs font-semibold disabled:opacity-40"
                >
                  Previous Step
                </button>
                <button
                  type="button"
                  disabled={replayStep >= replaySession.timeline.length - 1}
                  onClick={() => setReplayStep((s) => Math.min(replaySession.timeline.length - 1, s + 1))}
                  className="px-3 py-1.5 rounded-lg bg-lavender-600 text-white text-xs font-semibold disabled:opacity-40"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500">
              <th className="p-4">Participant</th>
              <th className="p-4">Objective</th>
              <th className="p-4">Mode</th>
              <th className="p-4">Difficulty</th>
              <th className="p-4">Breaks</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
            {sessions.map((s) => (
              <tr key={s.id}>
                <td className="p-4 font-semibold">
                  {s.participant_id}
                  {s.is_simulated && (
                    <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                      SIMULATED
                    </span>
                  )}
                </td>
                <td className="p-4 capitalize text-xs">{s.active_objective_id.replace(/_/g, ' ')}</td>
                <td className="p-4 text-xs">{s.mode}</td>
                <td className="p-4 text-xs">Level {s.current_difficulty}</td>
                <td className="p-4 text-xs">{s.break_count}</td>
                <td className="p-4">
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-lavender-100 text-lavender-800 font-medium capitalize">
                    {s.status}
                  </span>
                </td>
                <td className="p-4 flex flex-wrap gap-2">
                  <Link
                    to={`/sessions/${s.id}/analytics`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-calmteal-600 hover:underline"
                  >
                    <BarChart3 className="w-3.5 h-3.5" /> Analytics
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleOpenReplay(s.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-lavender-600 hover:underline"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Replay
                  </button>
                  {s.status === 'active' && (
                    <>
                      <Link to={`/session/${s.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline">
                        <Play className="w-3.5 h-3.5" /> Open
                      </Link>
                      <Link to={`/observer/${s.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">
                        <Eye className="w-3.5 h-3.5" /> Observe
                      </Link>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </TherapistLayout>
  );
};
