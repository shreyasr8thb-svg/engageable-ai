import React from 'react';
import { Star, TrendingUp } from 'lucide-react';
import type { CalmStepLoggedEvent } from '../stores/useCalmStepStore';

interface Props {
  score: number;
  events: CalmStepLoggedEvent[];
  totalClimbed?: number;
}

/**
 * Child-Friendly Visual Learning Curve ("My Growing Steps Hill").
 * Shows steady progress as warm stepping stones & stars climbing gently upward — never drops or punishes!
 */
export const ChildLearningCurve: React.FC<Props> = ({ score, events, totalClimbed }) => {
  const stepCount = totalClimbed ?? events.length;
  const milestones = [
    { step: 1, label: 'Start!', threshold: 25 },
    { step: 2, label: 'Exploring', threshold: 45 },
    { step: 3, label: 'Growing', threshold: 65 },
    { step: 4, label: 'Shining', threshold: 80 },
    { step: 5, label: 'Super Star!', threshold: 92 },
  ];

  return (
    <div className="bg-white/95 dark:bg-slate-800 rounded-3xl border-2 border-lavender-200 dark:border-slate-700 p-4 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-lavender-800 dark:text-lavender-200">
          <TrendingUp className="w-4 h-4 text-calmteal-600" />
          <span>My Learning Hill (Every Try Helps Me Grow!)</span>
        </div>
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
          {stepCount} {stepCount === 1 ? 'step' : 'steps'} climbed
        </span>
      </div>

      {/* Ascending visual stepping-stone curve */}
      <div className="grid grid-cols-5 gap-2 items-end h-24 pt-2">
        {milestones.map((m, idx) => {
          const reached = score >= m.threshold;
          const heightPct = 36 + idx * 16;
          return (
            <div key={m.step} className="flex flex-col items-center justify-end h-full">
              <div
                style={{ height: `${heightPct}%` }}
                className={`w-full rounded-2xl flex flex-col items-center justify-center p-1 transition-all border-2 ${
                  reached
                    ? 'bg-gradient-to-t from-calmteal-500 to-lavender-500 text-white border-lavender-400 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-400 border-slate-200 dark:border-slate-600'
                }`}
              >
                <Star className={`w-4 h-4 ${reached ? 'fill-amber-300 text-amber-300' : ''}`} />
                <span className="text-[10px] font-bold mt-0.5 text-center leading-tight">{m.label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
