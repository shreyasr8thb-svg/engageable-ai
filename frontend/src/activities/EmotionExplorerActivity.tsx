import React from 'react';
import { ActivityIllustration } from '../assets/Illustrations';
import type { NextQuestionPayload } from '../types';

interface Props {
  question: NextQuestionPayload;
  largeTargets: boolean;
  onAnswer: (value: string, method?: string) => void;
  disabled?: boolean;
}

export const EmotionExplorerActivity: React.FC<Props> = ({
  question,
  largeTargets,
  onAnswer,
  disabled,
}) => {
  const cols = question.answerOptions.length <= 2 ? 'sm:grid-cols-2 max-w-2xl' : question.answerOptions.length === 3 ? 'sm:grid-cols-3 max-w-4xl' : 'sm:grid-cols-2 lg:grid-cols-4 max-w-5xl';

  return (
    <div className="space-y-5">
      <div className={`grid grid-cols-1 ${cols} gap-4 mx-auto`}>
        {question.answerOptions.map((opt, idx) => (
          <button
            key={opt.id}
            type="button"
            disabled={disabled}
            onClick={() => onAnswer(opt.id, 'picture_selection')}
            aria-label={`Option ${idx + 1}: ${opt.label}`}
            className={`group flex flex-col items-center justify-center rounded-3xl bg-white dark:bg-slate-800 border-2 border-lavender-200 dark:border-slate-700 hover:border-lavender-500 hover:shadow-lg active:scale-[0.98] transition-all ${
              largeTargets ? 'p-6 min-h-[210px]' : 'p-4 min-h-[170px]'
            } disabled:opacity-60`}
          >
            <ActivityIllustration
              assetId={opt.assetId}
              className="w-28 h-28 sm:w-32 sm:h-32 transition-transform group-hover:scale-105"
            />
            <span className="mt-3 font-child text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">
              {opt.label}
            </span>
            {opt.description && (
              <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">{opt.description}</span>
            )}
            <span className="mt-2 text-[11px] font-medium px-2 py-0.5 rounded-full bg-lavender-50 dark:bg-slate-700 text-lavender-700 dark:text-lavender-300">
              Key {idx + 1}
            </span>
          </button>
        ))}
      </div>

      <p className="text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
        Faces give us helpful clues, and asking gently helps us understand how someone truly feels.
      </p>
    </div>
  );
};
