import React, { useState } from 'react';
import { CheckCircle2, Clock, Sparkles, Volume2 } from 'lucide-react';
import { ParentLayout } from '../../layouts/ParentLayout';
import { speakText } from '../../services/speech';
import { useCollabStore } from '../../stores/useCollabStore';

export const ParentHomeActivitiesPage: React.FC = () => {
  const { currentUser, children, homeActivities, completeHomeActivity } = useCollabStore();
  const child = children.find((c) => c.parent_id === currentUser?.id) || children[0];
  const mine = homeActivities.filter((a) => a.child_id === child?.id);

  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [fileMap, setFileMap] = useState<Record<string, File | null>>({});

  return (
    <ParentLayout
      title="Home Practice Activities"
      subtitle="Therapist-assigned home exercises personalised to your child's comfort and interests."
    >
      {mine.length === 0 ? (
        <div className="bg-white rounded-2xl border border-lavender-200 p-8 text-center text-sm text-slate-500">
          No home activities assigned yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {mine.map((act) => (
            <div key={act.id} className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-calmteal-100 text-calmteal-900 text-[11px] font-bold">
                    <Sparkles className="w-3 h-3" /> {act.illustration_key.replace(/_/g, ' ')}
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-1.5">
                    {act.title}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 shrink-0">
                  <Clock className="w-3.5 h-3.5" /> {act.expected_duration_min} min
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-lavender-50/70 dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200">
                {act.instructions}
              </div>

              {act.voice_prompt && (
                <button
                  type="button"
                  onClick={() => speakText(act.voice_prompt, child?.preferred_language || 'en', 0.9, true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lavender-100 text-lavender-900 text-xs font-bold hover:bg-lavender-200"
                >
                  <Volume2 className="w-4 h-4" />
                  Play Voice Instructions
                </button>
              )}

              {act.status === 'completed' ? (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                  <div className="font-extrabold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Completed by Parent
                  </div>
                  {act.submission?.parent_feedback && <p>Feedback: {act.submission.parent_feedback}</p>}
                </div>
              ) : (
                <div className="pt-2 border-t border-slate-100 space-y-2.5">
                  <textarea
                    rows={2}
                    value={feedbackMap[act.id] || ''}
                    onChange={(e) => setFeedbackMap((m) => ({ ...m, [act.id]: e.target.value }))}
                    placeholder="Share how your child enjoyed or found this home activity..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="file"
                    accept="image/*,video/*,audio/*"
                    onChange={(e) => setFileMap((m) => ({ ...m, [act.id]: e.target.files?.[0] || null }))}
                    className="text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      completeHomeActivity(
                        act.id,
                        feedbackMap[act.id] || 'Completed smoothly at home.',
                        fileMap[act.id]
                      )
                    }
                    className="w-full py-2.5 rounded-xl bg-calmteal-600 text-white text-sm font-bold hover:bg-calmteal-700"
                  >
                    Mark Activity Completed &amp; Send Feedback
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </ParentLayout>
  );
};
