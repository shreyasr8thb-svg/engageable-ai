import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FileUp, Sparkles, Wand2 } from 'lucide-react';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { api } from '../services/api';
import { extractTextFromPdfFile } from '../services/worksheetImport';
import type { ChildProfile, LanguageCode, SessionPlan } from '../types';

const ACTIVITY_OPTIONS = [
  'emotion_explorer',
  'social_story',
  'memory_match',
  'drag_drop',
  'routine_sequencing',
  'voice_conversation',
  'object_recognition',
  'picture_communication',
  'virtual_social_scenario',
  'therapist_real_world',
];

export const SessionPlannerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [objectives, setObjectives] = useState<any[]>([]);
  const [savedPlans, setSavedPlans] = useState<SessionPlan[]>([]);
  const [loading, setLoading] = useState(false);

  const [childId, setChildId] = useState(searchParams.get('childId') || '');
  const [templateId, setTemplateId] = useState('emotion_recognition');
  const [goal, setGoal] = useState(
    'I want to teach the child how to recognise happiness and sadness, identify facial expressions and respond appropriately in simple social situations.'
  );
  const [duration, setDuration] = useState(15);
  const [numActivities, setNumActivities] = useState(5);
  const [startDiff, setStartDiff] = useState(1);
  const [maxDiff, setMaxDiff] = useState(3);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [processingTime, setProcessingTime] = useState(15);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([
    'emotion_explorer',
    'social_story',
    'memory_match',
    'virtual_social_scenario',
  ]);
  const [worksheetText, setWorksheetText] = useState('');
  const [worksheetName, setWorksheetName] = useState('');

  useEffect(() => {
    api.getChildren().then((list) => {
      setChildren(list);
      if (!childId && list.length > 0) setChildId(list[0].id);
    });
    api.getObjectives().then(setObjectives);
    api.getPlans().then(setSavedPlans);
  }, []);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setWorksheetName(file.name);
    try {
      const text = await extractTextFromPdfFile(file);
      setWorksheetText(text);
    } catch {
      setWorksheetText(`Worksheet uploaded: ${file.name}`);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!childId) return;
    setLoading(true);
    try {
      const plan = await api.generatePlan({
        child_id: childId,
        natural_language_goal: goal,
        template_id: templateId || undefined,
        duration_minutes: duration,
        num_activities: numActivities,
        starting_difficulty: startDiff,
        max_difficulty: maxDiff,
        teaching_language: language,
        permitted_question_types: selectedActivities,
        processing_time_seconds: processingTime,
        worksheet_text: worksheetText || undefined,
      });
      navigate(`/planner/preview/${plan.id}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <TherapistLayout
      title="Smart Session Planner"
      subtitle="Enter a natural-language learning goal or choose a clinical-support template"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-8 bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Select Child Profile</label>
              <select
                value={childId}
                onChange={(e) => {
                  const cid = e.target.value;
                  setChildId(cid);
                  const found = children.find((c) => c.id === cid);
                  if (found) setLanguage(found.preferred_language);
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              >
                {children.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.display_name} ({c.participant_id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Session Objective Template (13 Domains)</label>
              <select
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              >
                {objectives.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title} ({o.domain})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Natural Language Learning Objective (Therapist defines WHAT to teach)
            </label>
            <textarea
              required
              rows={3}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            />
          </div>

          {/* PDF Worksheet Import (PDF.js) */}
          <div className="rounded-xl bg-lavender-50/70 dark:bg-slate-900/50 border border-dashed border-lavender-300 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs">
              <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <FileUp className="w-4 h-4 text-lavender-600" />
                Optional PDF Worksheet Import (PDF.js local extraction)
              </div>
              <p className="text-slate-500">
                {worksheetName ? `Loaded: ${worksheetName} (${worksheetText.length} chars)` : 'Convert an educational PDF worksheet into adaptive interactive steps.'}
              </p>
            </div>
            <label className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-lavender-200 text-xs font-semibold cursor-pointer hover:bg-lavender-50">
              Upload PDF
              <input type="file" accept=".pdf" onChange={handlePdfUpload} className="hidden" />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              >
                <option value="en">English</option>
                <option value="kn">Kannada</option>
                <option value="hi">Hindi</option>
                <option value="ta">Tamil</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Duration (min)</label>
              <input
                type="number"
                min={5}
                max={45}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Activities</label>
              <input
                type="number"
                min={2}
                max={12}
                value={numActivities}
                onChange={(e) => setNumActivities(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Start Diff (1-5)</label>
              <input
                type="number"
                min={1}
                max={5}
                value={startDiff}
                onChange={(e) => setStartDiff(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Max Diff (1-5)</label>
              <input
                type="number"
                min={1}
                max={5}
                value={maxDiff}
                onChange={(e) => setMaxDiff(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Processing Cue Time (seconds): {processingTime}s</label>
            <input
              type="range"
              min={8}
              max={40}
              value={processingTime}
              onChange={(e) => setProcessingTime(Number(e.target.value))}
              className="w-full accent-lavender-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2">Permitted Interactive Activity Types</label>
            <div className="flex flex-wrap gap-2">
              {ACTIVITY_OPTIONS.map((act) => (
                <button
                  key={act}
                  type="button"
                  onClick={() =>
                    setSelectedActivities((prev) =>
                      prev.includes(act) ? (prev.length > 1 ? prev.filter((x) => x !== act) : prev) : [...prev, act]
                    )
                  }
                  className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize border ${
                    selectedActivities.includes(act)
                      ? 'bg-calmteal-600 text-white border-calmteal-600'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {act.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !childId}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-lavender-600 to-calmteal-600 text-white font-bold text-sm hover:opacity-95 shadow-md"
          >
            <Wand2 className="w-4 h-4" />
            {loading ? 'Generating Adaptive Plan...' : 'Generate AI Session Preview'}
          </button>
        </form>

        {/* Saved / Approved Plans & Templates */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5 space-y-3 h-fit">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-lavender-600" />
            Saved &amp; Approved Plans
          </h2>
          <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {savedPlans.map((p) => (
              <Link
                key={p.id}
                to={`/planner/preview/${p.id}`}
                className="block rounded-xl border border-slate-200 dark:border-slate-700 p-3 hover:border-lavender-400 transition space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-xs text-slate-900 dark:text-white line-clamp-1">{p.title}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold uppercase">
                    {p.status}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 capitalize">
                  {p.primary_objective_id.replace(/_/g, ' ')} &bull; {p.num_activities} steps &bull; {p.teaching_language.toUpperCase()}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </TherapistLayout>
  );
};
