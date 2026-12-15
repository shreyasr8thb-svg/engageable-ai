import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Edit3, Info, Plus, Scale, X } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { api } from '../services/api';

export const ChildLearningProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [child, setChild] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [editingObs, setEditingObs] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [showBaselineForm, setShowBaselineForm] = useState(false);
  const [baseForm, setBaseForm] = useState({
    objective_id: 'emotion_recognition',
    label: 'Traditional Therapist Flashcard Baseline',
    session_date: new Date().toISOString().slice(0, 10),
    meaningful_participation_minutes: 7,
    independent_task_rate: 45,
    activity_completion_rate: 60,
    confirmed_human_prompts: 8,
    prep_time_minutes: 20,
    doc_time_minutes: 15,
    condition_notes: '',
  });

  const load = () => {
    if (!id) return;
    api.getChild(id).then(setChild).catch(() => {});
    api.getChildAnalytics(id).then(setAnalytics).catch(() => {});
  };

  useEffect(load, [id]);

  const handleReviewObs = async (obsId: string, status: string, edited?: string) => {
    await api.reviewObservation(obsId, {
      therapist_status: status,
      therapist_edited_text: edited,
    });
    setEditingObs(null);
    load();
  };

  const handleAddBaseline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    await api.createBaseline({ child_id: id, ...baseForm });
    setShowBaselineForm(false);
    load();
  };

  return (
    <TherapistLayout
      title={child ? `${child.display_name} — Learning Profile` : 'Child Learning Profile'}
      subtitle={child ? `Participant ${child.participant_id} | Non-diagnostic evidence-based skill profile` : ''}
    >
      <div className="rounded-2xl bg-lavender-50 dark:bg-slate-800 border border-lavender-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 max-w-2xl">
          <Info className="w-4 h-4 text-lavender-600 shrink-0 mt-0.5" />
          <span>
            This automatic learning profile summarises directly observed task counts and format patterns. It marks insufficient evidence (&lt;3 samples) and never acts as a clinical diagnostic assessment.
          </span>
        </div>
        <Link
          to={`/planner?childId=${id}`}
          className="px-4 py-2 rounded-xl bg-calmteal-600 text-white text-xs font-semibold hover:bg-calmteal-700"
        >
          Plan Adaptive Session
        </Link>
      </div>

      {/* Skill Mastery Section */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5 space-y-4">
        <h2 className="text-base font-bold">Skill-Specific Learning Map</h2>
        {!analytics?.skills?.length ? (
          <p className="text-sm text-slate-500 py-6">No skill records yet. Complete a learning session to populate skill observations.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analytics.skills.map((sk: any) => {
              const measurable = sk.independent_correct + sk.assisted_correct + sk.incorrect_responses;
              return (
                <div key={sk.id} className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold capitalize text-sm">{sk.skill_id.replace(/_/g, ' ')}</h3>
                      <p className="text-xs text-slate-500 capitalize">Objective: {sk.objective_id.replace(/_/g, ' ')}</p>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize ${
                        sk.evidence_sufficiency === 'insufficient'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-calmteal-100 text-calmteal-800'
                      }`}
                    >
                      {sk.evidence_sufficiency} evidence (n={measurable})
                    </span>
                  </div>

                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-lavender-500 to-calmteal-500"
                      style={{ width: `${Math.round(sk.estimated_mastery * 100)}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    <div className="bg-emerald-50 dark:bg-emerald-950/30 p-2 rounded-xl">
                      <div className="font-bold text-emerald-700 dark:text-emerald-300">{sk.independent_correct}</div>
                      <div className="text-[10px] text-slate-500">Independent</div>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-950/30 p-2 rounded-xl">
                      <div className="font-bold text-blue-700 dark:text-blue-300">{sk.assisted_correct}</div>
                      <div className="text-[10px] text-slate-500">Assisted</div>
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-950/30 p-2 rounded-xl">
                      <div className="font-bold text-amber-700 dark:text-amber-300">{sk.incorrect_responses}</div>
                      <div className="text-[10px] text-slate-500">Incorrect</div>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-950/30 p-2 rounded-xl">
                      <div className="font-bold text-purple-700 dark:text-purple-300">{sk.uncertain_responses + sk.skipped_responses}</div>
                      <div className="text-[10px] text-slate-500">Uncert/Skip</div>
                    </div>
                  </div>

                  {sk.effective_teaching_strategies?.length > 0 && (
                    <div className="text-xs text-calmteal-800 dark:text-calmteal-300">
                      <strong>Effective formats:</strong> {sk.effective_teaching_strategies.join('; ')}
                    </div>
                  )}
                  {sk.possible_learning_barriers?.length > 0 && (
                    <div className="text-xs text-amber-800 dark:text-amber-300">
                      <strong>Hypotheses tested:</strong> {sk.possible_learning_barriers.join('; ')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Session Progression Chart */}
      {analytics?.session_progression?.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5">
          <h2 className="text-base font-bold mb-3">Session-by-Session Progress</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.session_progression.map((s: any, i: number) => ({ ...s, label: `S${i + 1} (${s.mode})` }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="independent_correct" name="Independent" fill="#14b8a6" radius={[5, 5, 0, 0]} />
                <Bar dataKey="assisted_correct" name="Assisted" fill="#3b82f6" radius={[5, 5, 0, 0]} />
                <Bar dataKey="incorrect" name="Incorrect" fill="#f59e0b" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* AI Observations Review */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5 space-y-4">
        <h2 className="text-base font-bold">AI-Generated Observations (Confirm, Edit, or Reject)</h2>
        {!analytics?.observations?.length ? (
          <p className="text-sm text-slate-500">No observations recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {analytics.observations.map((obs: any) => (
              <div key={obs.id} className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-lavender-700 dark:text-lavender-300">
                    {obs.skill_id.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 font-semibold capitalize">
                    Status: {obs.therapist_status}
                  </span>
                </div>

                {editingObs === obs.id ? (
                  <div className="space-y-2">
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={3}
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-sm bg-white dark:bg-slate-900"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleReviewObs(obs.id, 'edited', editText)}
                        className="px-3 py-1.5 rounded-lg bg-calmteal-600 text-white text-xs font-semibold"
                      >
                        Save Therapist Edit
                      </button>
                      <button type="button" onClick={() => setEditingObs(null)} className="px-3 py-1.5 rounded-lg border text-xs">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-800 dark:text-slate-100">{obs.observation_text}</p>
                )}

                <p className="text-xs text-slate-500">{obs.evidence_summary} &bull; {obs.evidence_limitation}</p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleReviewObs(obs.id, 'confirmed')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100"
                  >
                    <Check className="w-3.5 h-3.5" /> Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingObs(obs.id);
                      setEditText(obs.observation_text);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-lavender-50 text-lavender-700 text-xs font-semibold hover:bg-lavender-100"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReviewObs(obs.id, 'rejected')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Baseline Comparison Section */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <Scale className="w-4 h-4 text-calmteal-600" />
              Traditional vs. AI-Assisted Baseline Comparison
            </h2>
            <p className="text-xs text-slate-500">
              Separates therapist-confirmed human prompts from automated digital prompts; handles zero denominators with N/A.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBaselineForm(!showBaselineForm)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-lavender-600 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Record Baseline Measurement
          </button>
        </div>

        {showBaselineForm && (
          <form onSubmit={handleAddBaseline} className="rounded-2xl border border-lavender-200 dark:border-slate-700 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Baseline Label</label>
              <input
                value={baseForm.label}
                onChange={(e) => setBaseForm({ ...baseForm, label: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border text-xs bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Observed Meaningful Participation (min)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={baseForm.meaningful_participation_minutes}
                onChange={(e) => setBaseForm({ ...baseForm, meaningful_participation_minutes: Number(e.target.value) })}
                className="w-full px-3 py-1.5 rounded-lg border text-xs bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Confirmed Human Prompts</label>
              <input
                type="number"
                min="0"
                value={baseForm.confirmed_human_prompts}
                onChange={(e) => setBaseForm({ ...baseForm, confirmed_human_prompts: Number(e.target.value) })}
                className="w-full px-3 py-1.5 rounded-lg border text-xs bg-white dark:bg-slate-900"
              />
            </div>
            <div className="sm:col-span-3 flex justify-end gap-2">
              <button type="button" onClick={() => setShowBaselineForm(false)} className="px-3 py-1.5 rounded-lg border text-xs">
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 rounded-lg bg-calmteal-600 text-white text-xs font-semibold">
                Save Baseline
              </button>
            </div>
          </form>
        )}

        {(analytics?.baseline_comparisons || []).map((comp: any) => (
          <div key={comp.baseline_id} className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold">
                {comp.baseline_label}{' '}
                {comp.is_simulated && (
                  <span className="ml-2 text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800">SIMULATED</span>
                )}
              </div>
              <div className="text-xs text-slate-500">Objective: {comp.objective_id?.replace(/_/g, ' ')}</div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-lavender-50 dark:bg-slate-700/50">
                <div className="text-slate-500">Engagement Improvement</div>
                <div className="text-lg font-extrabold text-lavender-700 dark:text-lavender-300">
                  {comp.engagement_improvement_display}
                </div>
                <div className="text-[10px] text-slate-500">
                  Baseline {comp.baseline_metrics?.meaningful_participation_minutes ?? 'N/A'}m vs Adaptive {comp.adaptive_metrics?.session_duration_minutes ?? 'N/A'}m
                </div>
              </div>
              <div className="p-3 rounded-xl bg-calmteal-50 dark:bg-calmteal-950/30">
                <div className="text-slate-500">Human Prompt Reduction</div>
                <div className="text-lg font-extrabold text-calmteal-700 dark:text-calmteal-300">
                  {comp.therapist_prompt_reduction_display}
                </div>
                <div className="text-[10px] text-slate-500">
                  Confirmed human: {comp.baseline_metrics?.confirmed_human_prompts ?? 'N/A'} vs {comp.adaptive_metrics?.confirmed_human_prompts ?? 'N/A'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/40">
                <div className="text-slate-500">Digital Prompts (Adaptive)</div>
                <div className="text-lg font-extrabold">{comp.adaptive_metrics?.automated_digital_prompts ?? 0}</div>
                <div className="text-[10px] text-slate-500">Status: {comp.adaptive_metrics?.digital_prompts_status || 'measured'}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/40">
                <div className="text-slate-500">Independent Task Rate</div>
                <div className="text-lg font-extrabold">
                  {comp.baseline_metrics?.independent_task_rate ?? 'N/A'}% → {comp.adaptive_metrics?.independent_task_rate ?? 'N/A'}%
                </div>
                <div className="text-[10px] text-slate-500">Measured vs Baseline</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </TherapistLayout>
  );
};
