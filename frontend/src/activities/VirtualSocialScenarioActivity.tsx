import React, { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { ActivityIllustration } from '../assets/Illustrations';
import type { AnswerOption, NextQuestionPayload } from '../types';

interface Props {
  question: NextQuestionPayload;
  onAnswer: (value: string, method?: string) => void;
  disabled?: boolean;
}

const SCENE_COLORS: Record<string, string> = {
  classroom: 'from-blue-50 to-lavender-50 border-blue-200',
  playground: 'from-emerald-50 to-sky-50 border-emerald-200',
  shop: 'from-amber-50 to-orange-50 border-amber-200',
  home: 'from-rose-50 to-lavender-50 border-rose-200',
  school_bus: 'from-yellow-50 to-sky-50 border-yellow-200',
};

export const VirtualSocialScenarioActivity: React.FC<Props> = ({ question, onAnswer, disabled }) => {
  const [outcome, setOutcome] = useState<AnswerOption | null>(null);
  const sceneKey = question.activityData?.scene || 'classroom';
  const settingTitle = question.activityData?.settingTitle || `${sceneKey.replace('_', ' ')} Scene`;
  const palette = SCENE_COLORS[sceneKey] || SCENE_COLORS.classroom;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className={`rounded-3xl border-2 bg-gradient-to-br ${palette} dark:from-slate-800 dark:to-slate-800 dark:border-slate-700 p-6 shadow-xs`}>
        <div className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200 mb-3 capitalize">
          <MapPin className="w-4 h-4 text-lavender-600" />
          <span>{settingTitle}</span>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <ActivityIllustration assetId={question.illustrationAssetId} className="w-28 h-28 shrink-0" />
          <p className="font-child text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100">
            {question.questionText}
          </p>
        </div>
      </div>

      {outcome ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border-2 border-calmteal-400 p-6 text-center space-y-4">
          <p className="font-child text-xl font-bold text-slate-800 dark:text-slate-100">{outcome.storyOutcome}</p>
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              const id = outcome.id;
              setOutcome(null);
              onAnswer(id, 'picture_selection');
            }}
            className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-calmteal-600 text-white font-bold text-lg hover:bg-calmteal-700"
          >
            Next Step
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {question.answerOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                if (opt.storyOutcome) setOutcome(opt);
                else onAnswer(opt.id, 'picture_selection');
              }}
              className="flex flex-col items-center justify-center p-5 min-h-[160px] rounded-3xl bg-white dark:bg-slate-800 border-2 border-lavender-200 dark:border-slate-700 hover:border-calmteal-500 transition"
            >
              <ActivityIllustration assetId={opt.assetId} className="w-20 h-20" />
              <span className="mt-3 font-child text-lg font-bold text-slate-800 dark:text-slate-100 text-center">
                {opt.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
