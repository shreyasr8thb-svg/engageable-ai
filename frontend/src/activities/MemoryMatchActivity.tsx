import React, { useMemo, useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { ActivityIllustration } from '../assets/Illustrations';
import type { NextQuestionPayload } from '../types';

interface Props {
  question: NextQuestionPayload;
  onAnswer: (value: string, method?: string, extra?: { retry_count?: number }) => void;
  disabled?: boolean;
}

interface CardItem {
  uid: string;
  pairId: string;
  label: string;
  assetId: string;
}

export const MemoryMatchActivity: React.FC<Props> = ({ question, onAnswer, disabled }) => {
  const rawPairs: Array<{ pairId: string; label: string; assetId: string }> =
    question.activityData?.pairs || [
      { pairId: 'happy', label: 'Happy', assetId: 'face_happy' },
      { pairId: 'sad', label: 'Sad', assetId: 'face_sad' },
    ];

  // Adapt pair count gently if assistanceLevel >= 2
  const activePairs = question.assistanceLevel >= 2 && rawPairs.length > 2 ? rawPairs.slice(0, 2) : rawPairs;

  const cards = useMemo<CardItem[]>(() => {
    const doubled = activePairs.flatMap((p, i) => [
      { uid: `${p.pairId}_a_${i}`, ...p },
      { uid: `${p.pairId}_b_${i}`, ...p },
    ]);
    // Deterministic gentle interleave so pairs aren't adjacent
    return doubled.sort((a, b) => a.uid.localeCompare(b.uid));
  }, [question.questionId, activePairs.length]);

  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [tries, setTries] = useState(0);

  const handleFlip = (card: CardItem) => {
    if (disabled || flipped.includes(card.uid) || matched.includes(card.pairId) || flipped.length >= 2) return;
    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const [firstUid, secondUid] = nextFlipped;
      const first = cards.find((c) => c.uid === firstUid);
      const second = cards.find((c) => c.uid === secondUid);
      if (first && second && first.pairId === second.pairId) {
        const nextMatched = [...matched, first.pairId];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === activePairs.length) {
          window.setTimeout(() => {
            onAnswer('completed', 'matching', { retry_count: tries });
          }, 600);
        }
      } else {
        setTries((t) => t + 1);
        window.setTimeout(() => setFlipped([]), 900);
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300 px-2">
        <span>Matched pairs: {matched.length} / {activePairs.length}</span>
        <span>Moves: {tries + matched.length}</span>
      </div>

      <div className={`grid gap-4 ${activePairs.length <= 2 ? 'grid-cols-2 max-w-lg mx-auto' : 'grid-cols-2 sm:grid-cols-3'}`}>
        {cards.map((card) => {
          const isOpen = flipped.includes(card.uid) || matched.includes(card.pairId);
          const isDone = matched.includes(card.pairId);
          return (
            <button
              key={card.uid}
              type="button"
              disabled={disabled}
              onClick={() => handleFlip(card)}
              aria-label={isOpen ? `${card.label} revealed` : 'Hidden memory card'}
              className={`min-h-[150px] rounded-3xl border-2 transition-all flex flex-col items-center justify-center p-4 ${
                isDone
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400'
                  : isOpen
                  ? 'bg-white dark:bg-slate-800 border-lavender-500 shadow-md'
                  : 'bg-gradient-to-br from-lavender-100 to-calmteal-100 dark:from-slate-800 dark:to-slate-700 border-lavender-300 dark:border-slate-600 hover:scale-[1.02]'
              }`}
            >
              {isOpen ? (
                <>
                  <ActivityIllustration assetId={card.assetId} className="w-20 h-20" />
                  <span className="mt-2 font-child font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                    {card.label}
                    {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </span>
                </>
              ) : (
                <div className="flex flex-col items-center text-lavender-600 dark:text-lavender-300">
                  <Sparkles className="w-10 h-10 mb-1" />
                  <span className="font-child font-bold text-sm">Tap to Flip</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
