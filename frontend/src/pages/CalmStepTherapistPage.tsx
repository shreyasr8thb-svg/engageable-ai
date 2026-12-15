import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Database,
  ExternalLink,
  Lightbulb,
  Sparkles,
  Timer,
  Wand2,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CALMSTEP_ACTIVITIES, type AdaptationMode, type CalmStepCategory } from '../data/calmstepActivities';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { isSupabaseClientConfigured } from '../services/supabase';
import { useCalmStepStore } from '../stores/useCalmStepStore';

/**
 * Separate Therapist Live Co-Pilot Dashboard (/therapist).
 * Synchronised in real time with the Child 3D Stage via BroadcastChannel + Supabase/local fallback.
 */
export const CalmStepTherapistPage: React.FC = () => {
  const {
    activeActivity,
    adaptationMode,
    sustainedEngagementSec,
    sustainedStreak,
    independentCount,
    cueCount,
    promptCount,
    resetRecoveries,
    webcamInterestScore,
    webcamActive,
    webcamStateLabel,
    lastAdaptationReason,
    events,
    demoModeLoaded,
    baselineBenchmark,
    aiSummaryText,
    aiTwistLoading,
    setAdaptationMode,
    setActiveActivity,
    logResponse,
    triggerCalmReset,
    advanceNextDynamic,
    loadDemoDataset,
    generateAiTwist,
    generateAiSummary,
  } = useCalmStepStore();

  const [categoryFilter, setCategoryFilter] = useState<'All' | CalmStepCategory>('All');
  const [showPostSummary, setShowPostSummary] = useState(false);

  // Format MM:SS
  const mins = Math.floor(sustainedEngagementSec / 60);
  const secs = sustainedEngagementSec % 60;
  const durationDisplay = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  useEffect(() => {
    if (showPostSummary && !aiSummaryText) {
      generateAiSummary();
    }
  }, [showPostSummary]);

  const baseSec = baselineBenchmark.baselineSustainedSec;
  const engGainPct = baseSec > 0 ? Math.round(((sustainedEngagementSec - baseSec) / baseSec) * 100) : 0;
  const basePrompts = baselineBenchmark.baselinePrompts;
  const promptReductionPct = basePrompts > 0 ? Math.round(((basePrompts - promptCount) / basePrompts) * 100) : 0;

  const filteredActivities =
    categoryFilter === 'All'
      ? CALMSTEP_ACTIVITIES
      : CALMSTEP_ACTIVITIES.filter((a) => a.category === categoryFilter);

  const chartData = events.map((ev) => ({
    step: `#${ev.step}`,
    learningCurve: ev.learningCurveScore,
    interest: ev.interestScore,
    title: ev.activityTitle,
  }));

  return (
    <TherapistLayout
      title="CalmStep 3D — Therapist Live Co-Pilot"
      subtitle="Synchronised real-time controls, one-tap logging, webcam interest & learning curve analytics"
    >
      {/* Top Action & Sync Strip */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-calmteal-100 text-calmteal-900 font-bold">
            <Database className="w-3.5 h-3.5" />
            {isSupabaseClientConfigured() ? 'Supabase Sync Active' : 'Local Sync + Supabase Ready'}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lavender-100 text-lavender-900 font-bold">
            Webcam Interest: {webcamInterestScore}% ({webcamActive ? 'Live Camera' : webcamStateLabel})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadDemoDataset(!demoModeLoaded)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
              demoModeLoaded
                ? 'bg-amber-100 border-amber-300 text-amber-900'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
            }`}
          >
            {demoModeLoaded ? 'Reset Demo Dataset' : 'Load Demo Dataset'}
          </button>

          <button
            type="button"
            onClick={() => setShowPostSummary((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lavender-600 text-white text-xs font-bold hover:bg-lavender-700"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            {showPostSummary ? 'Hide Comparison' : 'Post-Session Comparison'}
          </button>

          <Link
            to="/child"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-calmteal-600 text-white text-xs font-bold hover:bg-calmteal-700"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Child 3D Stage
          </Link>
        </div>
      </div>

      {/* Live Session Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
          <div className="text-xs font-semibold text-slate-500 flex items-center gap-1">
            <Timer className="w-3.5 h-3.5 text-lavender-600" /> Engagement Time
          </div>
          <div className="text-2xl font-extrabold mt-1">{durationDisplay}</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
          <div className="text-xs font-semibold text-slate-500">Sustained Streak</div>
          <div className="text-2xl font-extrabold text-calmteal-700 dark:text-calmteal-300 mt-1">{sustainedStreak}</div>
        </div>
        <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800 p-4">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Independent</div>
          <div className="text-2xl font-extrabold text-emerald-900 dark:text-emerald-100 mt-1">{independentCount}</div>
        </div>
        <div className="bg-blue-50 dark:bg-blue-950/30 rounded-2xl border border-blue-200 dark:border-blue-800 p-4">
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-300">With Cue</div>
          <div className="text-2xl font-extrabold text-blue-900 dark:text-blue-100 mt-1">{cueCount}</div>
        </div>
        <div className="bg-amber-50 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-800 p-4">
          <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">With Prompt</div>
          <div className="text-2xl font-extrabold text-amber-900 dark:text-amber-100 mt-1">{promptCount}</div>
        </div>
      </div>

      {/* Main Co-Pilot Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-lavender-700 dark:text-lavender-300 uppercase">
                Active 3D Activity (#{activeActivity.number} • {activeActivity.category})
              </span>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{activeActivity.title}</h2>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-700 font-bold capitalize">
              Mode: {adaptationMode.replace(/_/g, ' ')}
            </span>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-200 bg-lavender-50/70 dark:bg-slate-900 p-3.5 rounded-xl">
            <strong>Child Prompt:</strong> {activeActivity.promptText}
          </p>

          {/* Discreet Room-Bridge Tip */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-calmteal-50 dark:bg-calmteal-950/30 border border-calmteal-200 dark:border-calmteal-800 text-xs text-calmteal-900 dark:text-calmteal-200">
            <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-calmteal-600" />
            <div>
              <strong>Room-Bridge Tip (In-Room Action):</strong> {activeActivity.roomBridgeTip}
            </div>
          </div>

          {/* One-Tap Response Logging */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase text-slate-500">One-Tap Live Response Logging</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => logResponse('independent')}
                className="py-3.5 px-4 rounded-xl bg-emerald-600 text-white font-extrabold text-sm hover:bg-emerald-700"
              >
                <CheckCircle2 className="w-4 h-4 inline mr-1.5" />
                Independent
              </button>
              <button
                type="button"
                onClick={() => logResponse('with_cue')}
                className="py-3.5 px-4 rounded-xl bg-blue-600 text-white font-extrabold text-sm hover:bg-blue-700"
              >
                With Cue
              </button>
              <button
                type="button"
                onClick={() => logResponse('with_prompt')}
                className="py-3.5 px-4 rounded-xl bg-amber-600 text-white font-extrabold text-sm hover:bg-amber-700"
              >
                With Prompt
              </button>
            </div>
          </div>

          {/* 4 Real-Time Therapist Adaptation Controls */}
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
            <div className="text-xs font-bold uppercase text-slate-500">Real-Time Adaptation Modes (No Restart)</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'standard', label: 'Standard (3)' },
                  { id: 'simplified', label: 'Simplified (2)' },
                  { id: 'visual_cue_zoom', label: 'Visual Cue + Zoom' },
                  { id: 'calm_reset', label: '15s Calm Reset' },
                ] as Array<{ id: AdaptationMode; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => (m.id === 'calm_reset' ? triggerCalmReset() : setAdaptationMode(m.id))}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                    adaptationMode === m.id
                      ? 'bg-lavender-600 text-white border-lavender-600'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-lavender-400'
                  }`}
                >
                  {m.id === 'calm_reset' && <Wind className="w-3.5 h-3.5 inline mr-1" />}
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={advanceNextDynamic}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold"
            >
              Next Dynamic Activity <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={aiTwistLoading}
              onClick={generateAiTwist}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-lavender-600 to-calmteal-600 text-white text-xs font-bold"
            >
              <Wand2 className="w-3.5 h-3.5" />
              {aiTwistLoading ? 'Generating Twist...' : 'Generate Fresh 3D Activity Twist (Grok/AI)'}
            </button>
          </div>

          <p className="text-xs text-slate-500">
            <strong>Engine Reason:</strong> {lastAdaptationReason}
          </p>
        </div>

        {/* Live Learning Curve + Interest Chart */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <Activity className="w-4 h-4 text-lavender-600" />
                Live Learning Curve &amp; Interest
              </h3>
              <p className="text-xs text-slate-500">Tracks child learning progression &amp; webcam/task interest</p>
            </div>
          </div>

          {chartData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="step" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="learningCurve" name="Learning Curve" stroke="#743ee6" fill="#dfd6fd" strokeWidth={2.5} />
                  <Area type="monotone" dataKey="interest" name="Interest %" stroke="#0d9488" fill="#ccfbf1" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-2">
              <Sparkles className="w-6 h-6 text-lavender-400" />
              <p>Log responses or click <strong>Load Demo Dataset</strong> to view the live Learning Curve &amp; Interest graph.</p>
            </div>
          )}
        </div>
      </div>

      {/* Post-Session Baseline Comparison Dashboard */}
      {showPostSummary && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-calmteal-300 dark:border-calmteal-800 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold">Post-Session Comparison vs. Baseline Benchmark</h2>
            <button
              type="button"
              onClick={generateAiSummary}
              className="px-3.5 py-1.5 rounded-xl bg-lavender-600 text-white text-xs font-bold"
            >
              Refresh Grok/AI Summary
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-calmteal-50 dark:bg-calmteal-950/30">
              <div className="text-slate-500">Sustained Engagement Gain</div>
              <div className="text-xl font-extrabold text-calmteal-800 dark:text-calmteal-200">
                {engGainPct >= 0 ? `+${engGainPct}%` : `${engGainPct}%`}
              </div>
              <div className="text-[11px] text-slate-500">
                {Math.round(sustainedEngagementSec / 60 * 10) / 10}m vs {Math.round(baseSec / 60 * 10) / 10}m baseline
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-lavender-50 dark:bg-lavender-950/30">
              <div className="text-slate-500">Therapist Prompt Reduction</div>
              <div className="text-xl font-extrabold text-lavender-800 dark:text-lavender-200">
                {promptReductionPct >= 0 ? `+${promptReductionPct}%` : `${promptReductionPct}%`}
              </div>
              <div className="text-[11px] text-slate-500">
                {promptCount} prompts vs {basePrompts} baseline
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900">
              <div className="text-slate-500">Calm Reset Recoveries</div>
              <div className="text-xl font-extrabold">{resetRecoveries}</div>
              <div className="text-[11px] text-slate-500">Smooth returns without dropout</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900">
              <div className="text-slate-500">Avg Interaction Interest</div>
              <div className="text-xl font-extrabold">{webcamInterestScore}%</div>
              <div className="text-[11px] text-slate-500">Observed webcam / task focus</div>
            </div>
          </div>

          {aiSummaryText && (
            <div className="p-4 rounded-xl bg-lavender-50/70 dark:bg-slate-900 border border-lavender-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200">
              <strong>Therapist Summary:</strong> {aiSummaryText}
            </div>
          )}
        </div>
      )}

      {/* Full 24 Preset Activities Selector */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 dark:border-slate-700 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold">24 Creative 3D Preset Activities</h2>
          <div className="flex flex-wrap gap-2">
            {(['All', 'Emotions', 'Communication', 'Social Situations'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  categoryFilter === cat
                    ? 'bg-lavender-600 text-white border-lavender-600'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredActivities.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => setActiveActivity(act)}
              className={`text-left p-3.5 rounded-2xl border transition ${
                activeActivity.id === act.id
                  ? 'border-lavender-600 bg-lavender-50 dark:bg-lavender-950/40'
                  : 'border-slate-200 dark:border-slate-700 hover:border-lavender-400'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                <span>#{act.number} • {act.category}</span>
                {act.isEasyWin && <span className="text-calmteal-700">Easy Win</span>}
              </div>
              <div className="font-bold text-sm text-slate-900 dark:text-white mt-1">{act.title}</div>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{act.roomBridgeTip}</p>
            </button>
          ))}
        </div>
      </div>
    </TherapistLayout>
  );
};
