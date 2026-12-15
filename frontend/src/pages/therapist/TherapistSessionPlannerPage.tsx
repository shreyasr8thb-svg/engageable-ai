import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  BrainCircuit,
  CheckCircle2,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { TherapistLayout } from '../../layouts/TherapistLayout';
import { useCollabStore } from '../../stores/useCollabStore';
import type { CollabActivityType, SessionPlan, SessionPlanActivity } from '../../types/collab';

const ACTIVITY_OPTIONS: Array<{ type: CollabActivityType; label: string }> = [
  { type: 'emotion_recognition', label: 'Emotion Recognition' },
  { type: 'interactive_story', label: 'Interactive Storytelling' },
  { type: 'picture_matching', label: 'Picture Matching' },
  { type: 'routine_sequencing', label: 'Daily Routine Sequencing' },
  { type: 'communication_board', label: 'AAC Communication Board' },
  { type: 'sensory_break', label: 'Sensory Breathing Break' },
  { type: 'story_3d_video', label: 'Interactive 3D Story Clip' },
];

export const TherapistSessionPlannerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    currentUser,
    children,
    connections,
    observations,
    plans,
    plannerLoading,
    lastPlannerSource,
    generateSessionPlan,
    updateSessionPlan,
    approveSessionPlan,
    assignHomeActivity,
    startTherapySession,
  } = useCollabStore();

  const approvedIds = connections
    .filter((c) => c.therapist_id === currentUser?.id && c.status === 'approved')
    .map((c) => c.child_id);
  const approvedChildren = children.filter((c) => approvedIds.includes(c.id));

  const [childId, setChildId] = useState(searchParams.get('child') || approvedChildren[0]?.id || children[0]?.id || '');
  const [objective, setObjective] = useState(
    'Teach emotion identification and calm sharing turns using favorite animals'
  );
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(1);
  const preObs = searchParams.get('obs');
  const [selectedObsIds, setSelectedObsIds] = useState<string[]>(preObs ? [preObs] : []);
  const [editingPlanId, setEditingPlanId] = useState<string>(plans[0]?.id || '');

  const childObs = observations.filter((o) => o.child_id === childId);
  const activePlan: SessionPlan | undefined =
    plans.find((p) => p.id === editingPlanId) || plans.find((p) => p.child_id === childId) || plans[0];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!childId) return;
    const plan = await generateSessionPlan({
      childId,
      objective,
      selectedObservationIds: selectedObsIds,
      difficultyLevel: difficulty,
    });
    setEditingPlanId(plan.id);
  };

  const moveActivity = (idx: number, dir: -1 | 1) => {
    if (!activePlan) return;
    const list = [...activePlan.activities];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    updateSessionPlan({
      ...activePlan,
      activities: list.map((a, i) => ({ ...a, sort_order: i })),
    });
  };

  const removeActivity = (id: string) => {
    if (!activePlan || activePlan.activities.length <= 1) return;
    updateSessionPlan({
      ...activePlan,
      activities: activePlan.activities.filter((a) => a.id !== id).map((a, i) => ({ ...a, sort_order: i })),
    });
  };

  const addActivity = (type: CollabActivityType) => {
    if (!activePlan) return;
    const meta = ACTIVITY_OPTIONS.find((o) => o.type === type);
    const nextItem: SessionPlanActivity = {
      id: `pact_${Date.now().toString(36)}`,
      plan_id: activePlan.id,
      sort_order: activePlan.activities.length,
      activity_type: type,
      title: meta?.label || 'New Activity',
      instructions: 'Follow visual cues together at the child’s pace.',
      duration_minutes: 5,
      visual_materials: 'Illustrated visual tiles',
      communication_support: 'Voice narration + large touch cards',
      difficulty_level: activePlan.difficulty_level,
    };
    updateSessionPlan({
      ...activePlan,
      activities: [...activePlan.activities, nextItem],
    });
  };

  return (
    <TherapistLayout
      title="AI-Assisted Session Planner"
      subtitle="Combines child interests & parent home observations (zero PII sent to AI; full rule-based fallback)."
    >
      <div className="p-3.5 rounded-2xl bg-lavender-50 border border-lavender-200 text-xs text-lavender-900 flex items-center gap-2 font-semibold">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        Anonymized Planning: Child names, parent emails, photos, and videos are NEVER sent to Gemini AI. Suggestions require therapist review and are never diagnoses.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Generator Form */}
        <form onSubmit={handleGenerate} className="lg:col-span-5 bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
          <h2 className="text-base font-extrabold flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-lavender-600" />
            Generate Personalized Plan
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Connected Child</label>
            <select
              value={childId}
              onChange={(e) => setChildId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            >
              {(approvedChildren.length ? approvedChildren : children).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.first_name} ({c.age_years}y) — Likes {c.favorite_animals.join(', ') || 'Stories'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Therapist Session Objective</label>
            <textarea
              rows={3}
              required
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Starting Difficulty</label>
            <div className="flex gap-2">
              {([1, 2, 3] as Array<1 | 2 | 3>).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-bold ${
                    difficulty === lvl ? 'bg-calmteal-600 text-white border-calmteal-600' : 'border-slate-300 text-slate-600'
                  }`}
                >
                  Level {lvl}
                </button>
              ))}
            </div>
          </div>

          {childObs.length > 0 && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Include Home Observation Context ({childObs.length})
              </label>
              <div className="max-h-36 overflow-y-auto space-y-1.5">
                {childObs.map((o) => {
                  const checked = selectedObsIds.includes(o.id);
                  return (
                    <label key={o.id} className="flex items-start gap-2 p-2 rounded-xl bg-slate-50 border text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setSelectedObsIds((prev) =>
                            e.target.checked ? [...prev, o.id] : prev.filter((id) => id !== o.id)
                          )
                        }
                      />
                      <span>
                        <strong>{o.mood}:</strong> {o.difficulties_experienced || o.activities_performed || o.additional_notes}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={plannerLoading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-lavender-600 to-calmteal-600 text-white text-sm font-bold flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60"
          >
            <BrainCircuit className="w-4 h-4" />
            {plannerLoading ? 'Generating Plan...' : 'Generate Personalized Session Plan'}
          </button>

          <p className="text-[11px] text-slate-400 text-center">
            Engine source: <strong>{lastPlannerSource}</strong>
          </p>
        </form>

        {/* Right: Editable & Approvable Plan */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
          {activePlan ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-lavender-100 text-lavender-900 text-[11px] font-bold uppercase">
                      {activePlan.status}
                    </span>
                    <span className="text-[11px] text-slate-400">{activePlan.ai_provider_label}</span>
                  </div>
                  <input
                    type="text"
                    value={activePlan.title}
                    onChange={(e) => updateSessionPlan({ ...activePlan, title: e.target.value })}
                    className="text-lg font-extrabold text-slate-900 dark:text-white mt-1 bg-transparent border-b border-transparent focus:border-lavender-400 outline-none w-full"
                  />
                  <p className="text-xs text-slate-600 mt-0.5">Objective: {activePlan.objective}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {activePlan.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => approveSessionPlan(activePlan.id)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve Plan
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      approveSessionPlan(activePlan.id);
                      startTherapySession(activePlan.child_id, activePlan);
                      navigate('/therapist/room');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-calmteal-600 text-white text-xs font-bold hover:bg-calmteal-700"
                  >
                    <Activity className="w-3.5 h-3.5" /> Launch Interactive Therapy Room
                  </button>
                </div>
              </div>

              {/* Editable Activities Playlist */}
              <div className="space-y-2.5">
                {activePlan.activities.map((act, idx) => (
                  <div key={act.id} className="p-3.5 rounded-2xl bg-lavender-50/50 dark:bg-slate-900 border border-lavender-100 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-lavender-900">
                        {idx + 1}. {act.title} ({act.duration_minutes}m)
                      </span>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => moveActivity(idx, -1)} aria-label="Move up" className="p-1 rounded hover:bg-white">
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => moveActivity(idx, 1)} aria-label="Move down" className="p-1 rounded hover:bg-white">
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => removeActivity(act.id)} aria-label="Remove activity" className="p-1 rounded text-rose-600 hover:bg-white">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={act.instructions}
                      onChange={(e) => {
                        const updated = activePlan.activities.map((item) =>
                          item.id === act.id ? { ...item, instructions: e.target.value } : item
                        );
                        updateSessionPlan({ ...activePlan, activities: updated });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                    <div className="text-[11px] text-slate-500">
                      Materials: {act.visual_materials} • Support: {act.communication_support}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Activity:
                </span>
                {ACTIVITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => addActivity(opt.type)}
                    className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-bold hover:border-lavender-400"
                  >
                    + {opt.label}
                  </button>
                ))}
              </div>

              {activePlan.home_practice_notes && (
                <div className="p-3.5 rounded-2xl bg-calmteal-50 border border-calmteal-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span>
                    <strong>Suggested Home Practice:</strong> {activePlan.home_practice_notes}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      assignHomeActivity({
                        child_id: activePlan.child_id,
                        title: `Home Practice: ${activePlan.title}`,
                        instructions: activePlan.home_practice_notes,
                        expected_duration_min: 6,
                        illustration_key: 'animal_sharing',
                        voice_prompt: activePlan.home_practice_notes,
                      })
                    }
                    className="px-3 py-1.5 rounded-xl bg-calmteal-600 text-white font-bold"
                  >
                    Send to Parent Home Activities
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-slate-500">Select a child and click Generate to craft a personalised plan.</p>
          )}
        </div>
      </div>
    </TherapistLayout>
  );
};
