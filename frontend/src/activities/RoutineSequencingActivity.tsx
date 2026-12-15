import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check } from 'lucide-react';
import { ActivityIllustration } from '../assets/Illustrations';
import type { NextQuestionPayload } from '../types';

interface Props {
  question: NextQuestionPayload;
  onAnswer: (value: string, method?: string, extra?: { retry_count?: number }) => void;
  disabled?: boolean;
}

export const RoutineSequencingActivity: React.FC<Props> = ({ question, onAnswer, disabled }) => {
  const steps: Array<{ id: string; label: string; assetId: string; correctOrder: number }> =
    question.activityData?.steps || [];

  const initialOrder = useMemo(() => {
    // Rotate order deterministically so the child gets to put it in order
    if (steps.length <= 1) return steps;
    return [...steps.slice(1), steps[0]];
  }, [question.questionId]);

  const [ordered, setOrdered] = useState(initialOrder);
  const [feedback, setFeedback] = useState('');
  const [retries, setRetries] = useState(0);

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= ordered.length) return;
    const copy = [...ordered];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setOrdered(copy);
    setFeedback('');
  };

  const checkOrder = () => {
    const isCorrect = ordered.every((s, i) => s.correctOrder === i + 1);
    if (isCorrect) {
      onAnswer(ordered.map((s) => s.id).join(','), 'matching', { retry_count: retries });
    } else {
      setRetries((r) => r + 1);
      setFeedback('Almost there! Check what happens FIRST, then NEXT, then LAST.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {ordered.map((step, idx) => (
        <div
          key={step.id}
          className="flex items-center justify-between gap-4 bg-white dark:bg-slate-800 rounded-2xl border-2 border-lavender-200 dark:border-slate-700 p-4 shadow-xs"
        >
          <div className="flex items-center gap-4">
            <span className="w-10 h-10 rounded-full bg-lavender-100 dark:bg-lavender-900/40 text-lavender-700 dark:text-lavender-300 font-bold flex items-center justify-center text-lg">
              {idx + 1}
            </span>
            <ActivityIllustration assetId={step.assetId} className="w-14 h-14 shrink-0" />
            <span className="font-child text-lg font-bold text-slate-800 dark:text-slate-100">{step.label}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={`Move ${step.label} up`}
              disabled={idx === 0 || disabled}
              onClick={() => move(idx, -1)}
              className="p-3 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-lavender-100 disabled:opacity-40"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label={`Move ${step.label} down`}
              disabled={idx === ordered.length - 1 || disabled}
              onClick={() => move(idx, 1)}
              className="p-3 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-lavender-100 disabled:opacity-40"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
          </div>
        </div>
      ))}

      {feedback && <p className="text-center text-amber-700 dark:text-amber-300 font-semibold text-sm">{feedback}</p>}

      <div className="flex justify-center pt-2">
        <button
          type="button"
          disabled={disabled}
          onClick={checkOrder}
          className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-calmteal-600 text-white font-bold text-lg hover:bg-calmteal-700 shadow-md"
        >
          <Check className="w-5 h-5" />
          Check My Routine Order
        </button>
      </div>
    </div>
  );
};
