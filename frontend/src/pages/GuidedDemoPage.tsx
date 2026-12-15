import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BrainCircuit, CheckCircle2, Play, Sparkles } from 'lucide-react';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { api } from '../services/api';
import { useSessionStore } from '../stores/useSessionStore';

/**
 * Guided Hackathon Demonstration ("Understanding Emotions").
 * Proves that different child response patterns produce dynamically different subsequent questions.
 */
export const GuidedDemoPage: React.FC = () => {
  const { startSession } = useSessionStore();
  const [trace, setTrace] = useState<any[] | null>(null);
  const [runningTrace, setRunningTrace] = useState(false);
  const [mode, setMode] = useState<'offline_adaptive' | 'gemini' | 'grok'>('offline_adaptive');
  const navigate = useNavigate();

  const launchInteractiveDemo = async () => {
    const sess = await startSession({
      session_plan_id: 'plan_demo_emotions',
      child_id: 'ch_aarav',
      mode,
      objective_id: 'emotion_recognition',
      teaching_language: 'en',
    });
    navigate(`/session/${sess.id}`);
  };

  // Run a live side-by-side adaptive branching comparison using real backend calls!
  const runBranchingComparison = async () => {
    setRunningTrace(true);
    try {
      // Branch A: Child misses "Which face is happy?" -> simplifies to "Can you find the smiling face?" (2 choices) -> then animal puppy
      const sA = await api.startSession({
        session_plan_id: 'plan_demo_emotions',
        child_id: 'ch_aarav',
        mode,
        objective_id: 'emotion_recognition',
      });
      const rA1 = await api.submitResponse(sA.session.id, {
        question_id: sA.current_question.questionId,
        response_value: 'sad',
        response_method: 'touch',
        response_time_ms: 4200,
      });
      const rA2 = await api.submitResponse(sA.session.id, {
        question_id: rA1.next_question.questionId,
        response_value: rA1.next_question.correctAnswer,
        response_method: 'touch',
        response_time_ms: 2800,
      });

      // Branch B: Child answers independently & correctly -> skips 2-choice simplification and moves directly to animal/social context
      const sB = await api.startSession({
        session_plan_id: 'plan_demo_emotions',
        child_id: 'ch_aarav',
        mode,
        objective_id: 'emotion_recognition',
      });
      const rB1 = await api.submitResponse(sB.session.id, {
        question_id: sB.current_question.questionId,
        response_value: sB.current_question.correctAnswer,
        response_method: 'touch',
        response_time_ms: 1900,
      });

      setTrace([
        {
          branch: 'Path A — Child selects incorrect face ("sad") on Q1',
          sessionId: sA.session.id,
          q1: sA.current_question.questionText,
          q2: rA1.next_question.questionText,
          q2Choices: rA1.next_question.answerOptions.length,
          q2Strategy: rA1.next_question.adaptationStrategy,
          q2Rationale: rA1.next_question.educationalRationale,
          q3: rA2.next_question.questionText,
        },
        {
          branch: 'Path B — Child answers independently & correctly ("happy") on Q1',
          sessionId: sB.session.id,
          q1: sB.current_question.questionText,
          q2: rB1.next_question.questionText,
          q2Choices: rB1.next_question.answerOptions.length,
          q2Strategy: rB1.next_question.adaptationStrategy,
          q2Rationale: rB1.next_question.educationalRationale,
        },
      ]);
    } finally {
      setRunningTrace(false);
    }
  };

  return (
    <TherapistLayout
      title='Guided Demonstration — "Understanding Emotions"'
      subtitle="Fictional participant Aarav (EA-101) | Interest: Animals & Toys | Objective: Happiness & Sadness"
    >
      <div className="bg-gradient-to-r from-lavender-600 to-calmteal-600 rounded-3xl p-6 sm:p-8 text-white space-y-4 shadow-md">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>CUREX Hackathon Live Scenario</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold">Every Response Shapes the Next Question</h2>
        <p className="text-sm sm:text-base text-lavender-50 max-w-3xl">
          Start Buddy&apos;s interactive session as Aarav. Try tapping an incorrect face on &ldquo;Which face is happy?&rdquo; to see Buddy dynamically switch to &ldquo;Can you find the smiling face?&rdquo; (2 choices), then progress to animal-themed illustrations and Milo the bear&apos;s toy story — while preserving the emotion recognition objective.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as any)}
            className="px-4 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-bold"
          >
            <option value="offline_adaptive">Offline Adaptive Mode (Instant Deterministic)</option>
            <option value="gemini">Google Gemini Mode (with Offline Fallback)</option>
            <option value="grok">Grok AI Mode (with Offline Fallback)</option>
          </select>

          <button
            type="button"
            onClick={launchInteractiveDemo}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-lavender-800 font-extrabold text-sm hover:bg-lavender-50 shadow"
          >
            <Play className="w-4 h-4" />
            Launch Child Session Now
          </button>

          <button
            type="button"
            disabled={runningTrace}
            onClick={runBranchingComparison}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-900/30 border border-white/40 text-white font-bold text-sm hover:bg-slate-900/50"
          >
            <BrainCircuit className="w-4 h-4" />
            {runningTrace ? 'Comparing Paths...' : 'Verify Live Adaptive Branching'}
          </button>
        </div>
      </div>

      {trace && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trace.map((item, idx) => (
            <div key={idx} className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-lavender-200 dark:border-slate-700 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-lavender-700 dark:text-lavender-300">
                <CheckCircle2 className="w-4 h-4 text-calmteal-600" />
                <span>{item.branch}</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
                  <strong>Q1:</strong> {item.q1}
                </div>
                <div className="p-3 rounded-xl bg-calmteal-50 dark:bg-calmteal-950/30 border border-calmteal-200 dark:border-calmteal-800 space-y-1">
                  <div>
                    <strong>Generated Q2:</strong> {item.q2} ({item.q2Choices} choices)
                  </div>
                  <div className="text-calmteal-800 dark:text-calmteal-300">
                    <strong>Strategy:</strong> {item.q2Strategy}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">{item.q2Rationale}</div>
                </div>
                {item.q3 && (
                  <div className="p-3 rounded-xl bg-lavender-50 dark:bg-slate-900">
                    <strong>Follow-up Q3 after success:</strong> {item.q3}
                  </div>
                )}
              </div>
              <Link
                to={`/sessions/${item.sessionId}/analytics`}
                className="inline-flex items-center gap-1 text-xs font-bold text-lavender-600 hover:underline"
              >
                Inspect Recorded Event Analytics <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </TherapistLayout>
  );
};
