import React from 'react';
import { CheckCircle2, Eye, HelpCircle } from 'lucide-react';
import { ActivityIllustration } from '../assets/Illustrations';
import type { NextQuestionPayload } from '../types';

interface Props {
  question: NextQuestionPayload;
  onAnswer: (value: string, method?: string, extra?: { outcome_override?: string }) => void;
  disabled?: boolean;
}

/**
 * Therapist-Led Real-World Activity.
 * Does NOT require continuous screen interaction.
 * Records completion as 'not_measurable' (unknown) unless confirmed by the therapist.
 */
export const RealWorldActivity: React.FC<Props> = ({ question, onAnswer, disabled }) => {
  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-slate-800 rounded-3xl border-2 border-calmteal-300 dark:border-slate-700 p-6 sm:p-8 text-center space-y-5 shadow-sm">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-calmteal-50 dark:bg-calmteal-950/40 text-calmteal-700 dark:text-calmteal-300 text-xs font-bold">
        <Eye className="w-4 h-4" />
        Real-World Off-Screen Activity
      </div>

      <div className="flex justify-center">
        <ActivityIllustration assetId={question.illustrationAssetId} className="w-28 h-28" />
      </div>

      <p className="font-child text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">
        {question.questionText}
      </p>

      <p className="text-sm text-slate-600 dark:text-slate-300">
        No screen tapping needed while exploring together! When ready, choose an option below:
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onAnswer('therapist_confirmed', 'therapist_confirmed')}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-calmteal-600 text-white font-bold hover:bg-calmteal-700"
        >
          <CheckCircle2 className="w-5 h-5" />
          Therapist Confirmed Done
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onAnswer('completed_unverified', 'none', { outcome_override: 'not_measurable' })}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-200"
        >
          <HelpCircle className="w-5 h-5" />
          Continue (Record as Unverified)
        </button>
      </div>
    </div>
  );
};
