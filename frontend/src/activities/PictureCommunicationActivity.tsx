import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { ActivityIllustration } from '../assets/Illustrations';
import { speakText } from '../services/speech';
import type { LanguageCode, NextQuestionPayload } from '../types';

interface Props {
  question: NextQuestionPayload;
  language: LanguageCode;
  voiceSpeed: number;
  audioEnabled: boolean;
  onAnswer: (value: string, method?: string) => void;
  disabled?: boolean;
}

const DEFAULT_AAC = [
  { id: 'water', label: 'Water', assetId: 'aac_water' },
  { id: 'food', label: 'Food', assetId: 'aac_food' },
  { id: 'help', label: 'Help', assetId: 'aac_help' },
  { id: 'break', label: 'Break', assetId: 'aac_break' },
  { id: 'rest', label: 'Rest', assetId: 'aac_rest' },
  { id: 'toilet', label: 'Toilet', assetId: 'aac_toilet' },
  { id: 'discomfort', label: 'Discomfort', assetId: 'aac_discomfort' },
  { id: 'yes', label: 'Yes', assetId: 'aac_yes' },
  { id: 'no', label: 'No', assetId: 'aac_no' },
  { id: 'stop', label: 'Stop', assetId: 'aac_stop' },
];

export const PictureCommunicationActivity: React.FC<Props> = ({
  question,
  language,
  voiceSpeed,
  audioEnabled,
  onAnswer,
  disabled,
}) => {
  const [spokenCard, setSpokenCard] = useState<string>('');
  const cards = question.answerOptions.length > 0 ? question.answerOptions : DEFAULT_AAC;

  const handleCardTap = (id: string, label: string) => {
    setSpokenCard(label);
    speakText(label, language, voiceSpeed, audioEnabled);
    if (id === 'break') {
      onAnswer('break', 'picture_selection');
      return;
    }
    if (id === 'stop') {
      onAnswer('stop', 'picture_selection');
      return;
    }
    onAnswer(id, 'picture_selection');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {spokenCard && (
        <div className="flex items-center justify-center gap-2 text-calmteal-700 dark:text-calmteal-300 font-bold text-lg">
          <Volume2 className="w-5 h-5" />
          <span>Selected: &ldquo;{spokenCard}&rdquo;</span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            disabled={disabled}
            onClick={() => handleCardTap(card.id, card.label)}
            className="flex flex-col items-center justify-center p-4 min-h-[140px] rounded-2xl bg-white dark:bg-slate-800 border-2 border-calmteal-200 dark:border-slate-700 hover:border-calmteal-500 hover:shadow-md active:scale-95 transition"
          >
            <ActivityIllustration assetId={card.assetId} className="w-16 h-16" />
            <span className="mt-2 font-child text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
              {card.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
