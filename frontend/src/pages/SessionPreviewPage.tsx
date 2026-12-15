import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Eye, Play, Save } from 'lucide-react';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { api } from '../services/api';
import { useSessionStore } from '../stores/useSessionStore';
import type { SessionPlan } from '../types';

export const SessionPreviewPage: React.FC = () => {
  const { planId } = useParams<{ planId: string }>();
  const [plan, setPlan] = useState<SessionPlan | null>(null);
  const [mode, setMode] = useState<'grok' | 'gemini' | 'offline_adaptive'>('offline_adaptive');
  const [saving, setSaving] = useState(false);
  const { startSession } = useSessionStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!planId) return;
    api.getPlan(planId).then(setPlan);
    api.getAIStatus().then((st) => {
      if (st.ai_enabled && (st.active_provider === 'grok' || st.active_provider === 'gemini')) {
        setMode(st.active_provider);
      }
    });
  }, [planId]);

  const handleSaveAndApprove = async (asTemplate = false) => {
    if (!plan) return;
    setSaving(true);
    try {
      const updated = await api.updatePlan(plan.id, {
        title: plan.title,
        natural_language_goal: plan.natural_language_goal,
        planned_steps: plan.planned_steps,
        status: 'approved',
        is_template: asTemplate || plan.is_template,
      });
      setPlan(updated);
    } finally {
      setSaving(false);
    }
  };

  const handleLaunch = async (openObserver: boolean) => {
    if (!plan) return;
    await api.updatePlan(plan.id, { status: 'approved' });
    const session = await startSession({
      session_plan_id: plan.id,
      child_id: plan.child_id,
      mode,
      objective_id: plan.primary_objective_id,
      teaching_language: plan.teaching_language,
      audio_enabled: plan.audio_enabled,
      mascot_enabled: plan.mascot_enabled,
      rewards_enabled: plan.rewards_enabled,
    });
    if (openObserver) {
      window.open(`/observer/${session.id}`, '_blank', 'noopener,noreferrer');
    }
    navigate(`/session/${session.id}`);
  };

  if (!plan) {
    return (
      <TherapistLayout title="Session Plan Preview">
        <p className="text-sm text-slate-500">Loading session plan...</p>
      </TherapistLayout>
    );
  }

  return (
    <TherapistLayout
      title="AI-Generated Session Preview"
      subtitle={`Objective Lock: ${plan.primary_objective_id.replace(/_/g, ' ')} | Generated via ${plan.ai_generation_source}`}
    >
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Session Title (Editable)</label>
            <input
              value={plan.title}
              onChange={(e) => setPlan({ ...plan, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Runtime Execution Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              <option value="grok">Grok AI Mode (with automatic Offline Fallback)</option>
              <option value="gemini">Gemini AI Mode (with automatic Offline Fallback)</option>
              <option value="offline_adaptive">Offline Adaptive Mode (100% Local &amp; Deterministic)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Therapist Natural-Language Goal</label>
          <textarea
            rows={2}
            value={plan.natural_language_goal}
            onChange={(e) => setPlan({ ...plan, natural_language_goal: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
        </div>

        <div className="space-y-2.5">
          <h3 className="text-sm font-bold">Planned Adaptive Starting Structure (Dynamically branches during live session)</h3>
          {(plan.planned_steps || []).map((st, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-3 p-3.5 rounded-xl bg-lavender-50/70 dark:bg-slate-900/50 border border-lavender-200 dark:border-slate-700">
              <span className="w-7 h-7 rounded-full bg-lavender-600 text-white text-xs font-bold flex items-center justify-center">
                {idx + 1}
              </span>
              <div className="flex-1 min-w-[200px]">
                <input
                  value={st.focus || ''}
                  onChange={(e) => {
                    const nextSteps = [...plan.planned_steps];
                    nextSteps[idx] = { ...st, focus: e.target.value };
                    setPlan({ ...plan, planned_steps: nextSteps });
                  }}
                  className="w-full bg-transparent text-sm font-semibold border-b border-transparent focus:border-lavender-400 outline-none"
                />
                <div className="text-xs text-slate-500 capitalize">
                  Activity: {(st.activity_type || '').replace(/_/g, ' ')} &bull; Starting Difficulty: {st.difficulty || 1}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveAndApprove(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-lavender-300 text-lavender-700 dark:text-lavender-300 text-xs font-semibold hover:bg-lavender-50"
            >
              <CheckCircle2 className="w-4 h-4" /> Approve Plan
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveAndApprove(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <Save className="w-4 h-4" /> Save Reusable Template
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleLaunch(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-calmteal-500 text-calmteal-700 dark:text-calmteal-300 text-xs font-bold hover:bg-calmteal-50"
            >
              <Eye className="w-4 h-4" /> Launch + Open Live Observer
            </button>
            <button
              type="button"
              onClick={() => handleLaunch(false)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-calmteal-600 text-white text-sm font-bold hover:bg-calmteal-700 shadow-md"
            >
              <Play className="w-4 h-4" /> Start Child Learning Session
            </button>
          </div>
        </div>
      </div>
    </TherapistLayout>
  );
};
