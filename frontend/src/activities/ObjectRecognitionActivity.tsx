import React from 'react';
import { ActivityIllustration } from '../assets/Illustrations';
import type { NextQuestionPayload } from '../types';

interface Props {
  question: NextQuestionPayload;
  largeTargets: boolean;
  onAnswer: (value: string, method?: string) => void;
  disabled?: boolean;
}

export const ObjectRecognitionActivity: React.FC<Props> = ({
  question,
  largeTargets,
  onAnswer,
  disabled,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {question.presentationFormat === 'visual_counting' && (
        <div className="flex justify-center">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border-2 border-lavender-200 dark:border-slate-700 p-5">
            <ActivityIllustration assetId={question.illustrationAssetId} className="w-44 h-28" />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {question.answerOptions.map((opt, idx) => (
          <button
            key={opt.id}
            type="button"
            disabled={disabled}
            onClick={() => onAnswer(opt.id, 'picture_selection')}
            className={`flex flex-col items-center justify-center rounded-3xl bg-white dark:bg-slate-800 border-2 border-lavender-200 dark:border-slate-700 hover:border-calmteal-500 hover:shadow-lg transition ${
              largeTargets ? 'p-6 min-h-[200px]' : 'p-4 min-h-[160px]'
            }`}
          >
            <ActivityIllustration assetId={opt.assetId} className="w-24 h-24 sm:w-28 sm:h-28" />
            <span className="mt-3 font-child text-xl font-bold text-slate-800 dark:text-slate-100">
              {opt.label}
            </span>
            <span className="mt-1 text-xs text-slate-400">Key {idx + 1}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
