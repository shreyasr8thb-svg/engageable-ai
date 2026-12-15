import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Activity, Coffee, Eye, Pause, Play, PlusCircle, Square, Volume2, VolumeX } from 'lucide-react';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { api } from '../services/api';
import { createSessionObserverChannel } from '../services/syncChannel';

export const LiveObserverPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [data, setData] = useState<any>(null);
  const navigate = useNavigate();

  const load = () => {
    if (!sessionId) return;
    api.getSession(sessionId).then(setData).catch(() => {});
  };

  useEffect(() => {
    load();
    if (!sessionId) return;
    const ch = createSessionObserverChannel(sessionId, () => {
      load();
    });
    const timer = window.setInterval(load, 4000);
    return () => {
      ch.close();
      window.clearInterval(timer);
    };
  }, [sessionId]);

  const sendOverride = async (payload: any) => {
    if (!sessionId) return;
    await api.overrideSession(sessionId, payload);
    const ch = createSessionObserverChannel(sessionId, () => {});
    ch.publish({ type: 'therapist_override' });
    ch.close();
    load();
  };

  const sess = data?.session;
  const analytics = data?.analytics;
  const q = sess?.current_question;

  return (
    <TherapistLayout
      title="Optional Live Therapist Observer"
      subtitle={`Synced via BroadcastChannel + WebSocket | Session ${sessionId}`}
    >
      {!sess ? (
        <p className="text-sm text-slate-500">Connecting to live session stream...</p>
      ) : (
        <div className="space-y-6">
          {/* Immediate Therapist Controls */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                <Eye className="w-3.5 h-3.5" />
                Status: {sess.status.toUpperCase()}
              </span>
              <span className="text-xs text-slate-500">
                Participant: <strong>{sess.participant_id}</strong> &bull; Objective: <strong className="capitalize">{sess.active_objective_id.replace(/_/g, ' ')}</strong>
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {sess.status === 'active' ? (
                <button
                  type="button"
                  onClick={async () => {
                    await api.pauseSession(sess.id, false);
                    load();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold"
                >
                  <Pause className="w-3.5 h-3.5" /> Pause
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await api.resumeSession(sess.id);
                    load();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-calmteal-600 text-white text-xs font-bold"
                >
                  <Play className="w-3.5 h-3.5" /> Resume
                </button>
              )}

              <button
                type="button"
                onClick={() => sendOverride({ action: 'toggle_audio', audio_enabled: !sess.audio_enabled })}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold"
              >
                {sess.audio_enabled ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {sess.audio_enabled ? 'Disable Audio' : 'Enable Audio'}
              </button>

              <button
                type="button"
                onClick={() => sendOverride({ action: 'confirm_human_prompt' })}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-lavender-100 text-lavender-800 text-xs font-bold"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Log Human Prompt ({sess.confirmed_human_prompts})
              </button>

              <button
                type="button"
                onClick={() => sendOverride({ action: 'offer_break' })}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 text-amber-800 text-xs font-semibold"
              >
                <Coffee className="w-3.5 h-3.5" /> Offer Break
              </button>

              <button
                type="button"
                onClick={async () => {
                  await api.endSession(sess.id, { stop_reason: 'therapist_observer_stop', initiated_by: 'therapist' });
                  navigate(`/sessions/${sess.id}/analytics`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                <Square className="w-3.5 h-3.5" /> End Session
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Current Live Question + Overrides */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-5 space-y-4">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Activity className="w-4 h-4 text-lavender-600" />
                Currently Displayed to Child
              </h2>
              {q ? (
                <div className="space-y-2 text-sm">
                  <div className="p-3 rounded-xl bg-lavender-50 dark:bg-slate-900">
                    <div className="text-xs text-slate-500">Question ({q.activityType.replace(/_/g, ' ')})</div>
                    <div className="font-bold text-slate-900 dark:text-white">{q.questionText}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900">
                      <span className="text-slate-500">Difficulty:</span> <strong>{q.difficulty}</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900">
                      <span className="text-slate-500">Assistance Level:</span> <strong>Level {q.assistanceLevel}</strong>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-calmteal-50 dark:bg-calmteal-950/30 text-xs">
                    <strong>Strategy:</strong> {q.adaptationStrategy.replace(/_/g, ' ')}
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{q.educationalRationale}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">Session completed or stopped.</p>
              )}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-700 space-y-2">
                <div className="text-xs font-bold text-slate-500">Therapist Difficulty &amp; Activity Overrides</div>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => sendOverride({ action: 'set_difficulty', difficulty: d })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                        sess.current_difficulty === d ? 'bg-lavender-600 text-white border-lavender-600' : 'hover:bg-slate-50'
                      }`}
                    >
                      Diff {d}
                    </button>
                  ))}
                  {['emotion_explorer', 'social_story', 'memory_match', 'picture_communication'].map((act) => (
                    <button
                      key={act}
                      type="button"
                      onClick={() => sendOverride({ action: 'switch_activity', activity_type: act })}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-calmteal-300 text-calmteal-700 hover:bg-calmteal-50 capitalize"
                    >
                      {act.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Adaptation & Response Timeline */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">Live Response &amp; Adaptation History</h2>
                <Link to={`/sessions/${sess.id}/analytics`} className="text-xs font-semibold text-lavender-600 hover:underline">
                  Full Analytics
                </Link>
              </div>

              {(analytics?.timeline || []).length === 0 ? (
                <p className="text-sm text-slate-500">Waiting for child&apos;s first response...</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {analytics.timeline.map((item: any) => (
                    <div key={item.step} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                      <div className="flex items-center justify-between font-bold">
                        <span>#{item.step} &bull; {item.activity_type.replace(/_/g, ' ')}</span>
                        <span className="capitalize text-calmteal-700 dark:text-calmteal-300">{item.correctness.replace(/_/g, ' ')}</span>
                      </div>
                      <div className="text-slate-600 dark:text-slate-300">
                        Strategy: {item.strategy} &bull; Latency: {item.response_time_ms}ms
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </TherapistLayout>
  );
};
