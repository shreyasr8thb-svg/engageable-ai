import React, { useState } from 'react';
import { BarChart3, PlusCircle, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TherapistLayout } from '../../layouts/TherapistLayout';
import { useCollabStore } from '../../stores/useCollabStore';

export const TherapistAnalyticsPage: React.FC = () => {
  const { children, metrics, recordBaselineMetrics } = useCollabStore();
  const [childId, setChildId] = useState(children[0]?.id || '');
  const [label, setLabel] = useState('Baseline: Traditional Flashcards');
  const [durationMin, setDurationMin] = useState(20);
  const [engagementMin, setEngagementMin] = useState(7);
  const [longestMin, setLongestMin] = useState(3);
  const [manualPrompts, setManualPrompts] = useState(14);
  const [completedActs, setCompletedActs] = useState(2);
  const [obsNote, setObsNote] = useState('');

  const childMetrics = metrics.filter((m) => m.child_id === childId);
  const baselines = childMetrics.filter((m) => m.is_baseline);
  const assisted = childMetrics.filter((m) => !m.is_baseline);

  const avgBaseEngSec =
    baselines.length > 0
      ? baselines.reduce((a, b) => a + b.sustained_engagement_sec, 0) / baselines.length
      : 0;
  const avgAppEngSec =
    assisted.length > 0
      ? assisted.reduce((a, b) => a + b.sustained_engagement_sec, 0) / assisted.length
      : 0;
  const engChangePct =
    avgBaseEngSec > 0 ? Math.round(((avgAppEngSec - avgBaseEngSec) / avgBaseEngSec) * 100) : null;

  const avgBasePromptsPerMin =
    baselines.length > 0
      ? baselines.reduce((a, b) => a + b.manual_therapist_prompts / Math.max(1, b.total_duration_sec / 60), 0) / baselines.length
      : 0;
  const avgAppPromptsPerMin =
    assisted.length > 0
      ? assisted.reduce((a, b) => a + b.manual_therapist_prompts / Math.max(1, b.total_duration_sec / 60), 0) / assisted.length
      : 0;
  const promptChangePct =
    avgBasePromptsPerMin > 0
      ? Math.round(((avgAppPromptsPerMin - avgBasePromptsPerMin) / avgBasePromptsPerMin) * 100)
      : null;

  const chartData = childMetrics.map((m, idx) => ({
    name: `${m.is_baseline ? 'Base' : 'App'} #${idx + 1}`,
    engagementMin: Math.round((m.sustained_engagement_sec / 60) * 10) / 10,
    manualPrompts: m.manual_therapist_prompts,
    automatedHints: m.automated_hints,
    completed: m.activities_completed,
  }));

  const handleSaveBaseline = (e: React.FormEvent) => {
    e.preventDefault();
    recordBaselineMetrics({
      child_id: childId,
      is_baseline: true,
      is_simulated: false,
      session_label: label,
      total_duration_sec: durationMin * 60,
      sustained_engagement_sec: engagementMin * 60,
      longest_engagement_interval_sec: longestMin * 60,
      manual_therapist_prompts: manualPrompts,
      automated_hints: 0,
      activities_completed: completedActs,
      avg_response_time_ms: 0,
      break_duration_sec: 0,
      therapist_observations: obsNote,
    });
    setObsNote('');
  };

  return (
    <TherapistLayout
      title="Session Analytics & Baseline Comparison"
      subtitle="Compare traditional therapist-led sessions against interactive app-assisted sessions (manual prompts kept separate from automated hints)."
    >
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 p-4">
          <div className="text-xs font-bold text-slate-500">Child Selected</div>
          <select
            value={childId}
            onChange={(e) => setChildId(e.target.value)}
            className="mt-1 w-full px-2.5 py-1.5 rounded-xl border text-sm font-bold"
          >
            {children.map((c) => (
              <option key={c.id} value={c.id}>{c.first_name}</option>
            ))}
          </select>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-calmteal-200 p-4">
          <div className="text-xs font-bold text-slate-500">Sustained Engagement Change</div>
          <div className="text-2xl font-extrabold text-calmteal-700 mt-1">
            {engChangePct !== null ? `${engChangePct >= 0 ? `+${engChangePct}%` : `${engChangePct}%`}` : 'N/A'}
          </div>
          <div className="text-[11px] text-slate-400">
            {Math.round(avgBaseEngSec / 60 * 10) / 10}m base vs {Math.round(avgAppEngSec / 60 * 10) / 10}m app
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 p-4">
          <div className="text-xs font-bold text-slate-500">Manual Prompting Rate Change</div>
          <div className="text-2xl font-extrabold text-lavender-700 mt-1">
            {promptChangePct !== null ? `${promptChangePct}%` : 'N/A'}
          </div>
          <div className="text-[11px] text-slate-400">
            {avgBasePromptsPerMin.toFixed(2)}/m base vs {avgAppPromptsPerMin.toFixed(2)}/m app
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-amber-200 p-4">
          <div className="text-xs font-bold text-slate-500">Recorded Sessions</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {childMetrics.length}
          </div>
          <div className="text-[11px] text-amber-700 font-semibold">
            {childMetrics.some((m) => m.is_simulated) ? 'Includes Simulated Demo Baseline' : 'Measured Only'}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-3">
          <h3 className="font-extrabold text-sm flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-calmteal-600" />
            Manual Therapist Prompts vs Automated Hints (Kept Separate)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="manualPrompts" name="Manual Therapist Prompts" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                <Bar dataKey="automatedHints" name="Automated App Hints" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-3">
          <h3 className="font-extrabold text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-lavender-600" />
            Sustained Engagement &amp; Completed Activities Trend
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="engagementMin" name="Sustained Engagement (min)" stroke="#0d9488" strokeWidth={2.5} />
                <Line type="monotone" dataKey="completed" name="Activities Completed" stroke="#f59e0b" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Record Traditional Baseline Session */}
      <form onSubmit={handleSaveBaseline} className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
        <h3 className="font-extrabold text-base flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-lavender-600" />
          Record Traditional Baseline Session (Non-App Comparison Reference)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-xs">
          <div className="col-span-2">
            <label className="block font-bold mb-1">Baseline Label</label>
            <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} className="w-full px-3 py-2 rounded-xl border" />
          </div>
          <div>
            <label className="block font-bold mb-1">Total Min</label>
            <input type="number" min={1} value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border" />
          </div>
          <div>
            <label className="block font-bold mb-1">Engaged Min</label>
            <input type="number" min={0} value={engagementMin} onChange={(e) => setEngagementMin(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border" />
          </div>
          <div>
            <label className="block font-bold mb-1">Manual Prompts</label>
            <input type="number" min={0} value={manualPrompts} onChange={(e) => setManualPrompts(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border" />
          </div>
          <div>
            <label className="block font-bold mb-1">Activities Done</label>
            <input type="number" min={0} value={completedActs} onChange={(e) => setCompletedActs(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={obsNote}
            onChange={(e) => setObsNote(e.target.value)}
            placeholder="Therapist baseline observations..."
            className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border text-xs"
          />
          <input
            type="number"
            min={1}
            value={longestMin}
            onChange={(e) => setLongestMin(Number(e.target.value))}
            aria-label="Longest sustained interval minutes"
            className="w-24 px-3 py-2 rounded-xl border text-xs"
            title="Longest streak (min)"
          />
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-lavender-600 text-white text-xs font-bold">
            Save Baseline Record
          </button>
        </div>
      </form>
    </TherapistLayout>
  );
};
