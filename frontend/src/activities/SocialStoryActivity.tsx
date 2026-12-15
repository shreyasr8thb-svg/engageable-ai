import React, { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { ActivityIllustration } from '../assets/Illustrations';
import type { AnswerOption, NextQuestionPayload } from '../types';

interface Props {
  question: NextQuestionPayload;
  largeTargets: boolean;
  onAnswer: (value: string, method?: string) => void;
  disabled?: boolean;
}

export const SocialStoryActivity: React.FC<Props> = ({ question, largeTargets, onAnswer, disabled }) => {
  const [selectedChoice, setSelectedChoice] = useState<AnswerOption | null>(null);
  const panels: Array<{ caption: string; assetId: string }> = question.activityData?.storyPanels || [];

  const handleSelect = (opt: AnswerOption) => {
    if (opt.storyOutcome) {
      setSelectedChoice(opt);
    } else {
      onAnswer(opt.id, 'picture_selection');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Illustrated Story Scene */}
      <div className="bg-white/95 dark:bg-slate-800 rounded-3xl border-2 border-calmteal-200 dark:border-slate-700 p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 text-calmteal-700 dark:text-calmteal-300 text-sm font-semibold mb-3">
          <BookOpen className="w-4 h-4" />
          <span>Interactive Story</span>
        </div>

        {panels.length > 0 ? (
          <div className={`grid grid-cols-1 ${panels.length > 1 ? 'sm:grid-cols-2' : ''} gap-4`}>
            {panels.map((p, i) => (
              <div key={i} className="flex items-center gap-4 bg-lavender-50/70 dark:bg-slate-700/60 rounded-2xl p-4">
                <ActivityIllustration assetId={p.assetId} className="w-20 h-20 shrink-0" />
                <p className="font-child text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100">
                  {p.caption}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-lavender-50/70 dark:bg-slate-700/60 rounded-2xl p-4">
            <ActivityIllustration assetId={question.illustrationAssetId} className="w-24 h-24 shrink-0" />
            <p className="font-child text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100">
              {question.questionText}
            </p>
          </div>
        )}
      </div>

      {/* Story Continuation Outcome View */}
      {selectedChoice ? (
        <div className="bg-calmteal-50 dark:bg-calmteal-950/40 border-2 border-calmteal-300 dark:border-calmteal-700 rounded-3xl p-6 text-center space-y-4">
          <div className="flex justify-center">
            <ActivityIllustration assetId={selectedChoice.assetId} className="w-24 h-24" />
          </div>
          <p className="font-child text-xl font-bold text-slate-800 dark:text-slate-100">
            {selectedChoice.storyOutcome}
          </p>
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              const id = selectedChoice.id;
              setSelectedChoice(null);
              onAnswer(id, 'picture_selection');
            }}
            className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-calmteal-600 text-white font-bold text-lg hover:bg-calmteal-700 shadow-md"
          >
            Continue Story
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {question.answerOptions.map((opt, idx) => (
            <button
              key={opt.id}
              type="button"
              disabled={disabled}
              onClick={() => handleSelect(opt)}
              className={`flex flex-col items-center justify-center rounded-3xl bg-white dark:bg-slate-800 border-2 border-lavender-200 dark:border-slate-700 hover:border-calmteal-500 hover:shadow-md transition ${
                largeTargets ? 'p-5 min-h-[175px]' : 'p-4 min-h-[145px]'
              }`}
            >
              <ActivityIllustration assetId={opt.assetId} className="w-20 h-20" />
              <span className="mt-3 font-child text-lg font-bold text-slate-800 dark:text-slate-100 text-center">
                {opt.label}
              </span>
              <span className="mt-1 text-xs text-slate-400">Choice {idx + 1}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
