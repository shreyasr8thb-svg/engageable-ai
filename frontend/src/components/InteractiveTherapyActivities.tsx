import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DndContext, type DragEndEvent, useDraggable, useDroppable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { CheckCircle2, Droplets, HandHeart, PauseCircle, Smile, Sparkles, ThumbsDown, ThumbsUp, Volume2 } from 'lucide-react';
import { playSoftHarmonic, speakText } from '../services/speech';
import type { CollabActivityType, LangCode, SessionPlanActivity } from '../types/collab';

interface ActivityProps {
  activity: SessionPlanActivity;
  choiceCount: 2 | 3;
  difficultyLevel: 1 | 2 | 3;
  audioEnabled: boolean;
  animationsEnabled: boolean;
  language: LangCode;
  voiceSpeed: number;
  favoriteAnimal?: string;
  onRespond: (params: {
    activity_type: CollabActivityType;
    prompt_text: string;
    selected_response: string;
    is_expected?: boolean;
    response_time_ms: number;
    hint_used?: boolean;
  }) => void;
  onRequestSensoryBreak: (reason: string) => void;
  onReturnFromBreak?: () => void;
}

/* ---------- 1. EMOTION RECOGNITION ---------- */
const EMOTIONS = [
  { id: 'happy', label: 'Happiness (Happy)', emoji: '😊', bg: 'bg-amber-50 border-amber-300', mouth: 'M32 62 Q50 78 68 62', brows: 'M28 36 Q37 32 44 36 M56 36 Q63 32 72 36', color: '#fde68a' },
  { id: 'sad', label: 'Sadness (Sad)', emoji: '😢', bg: 'bg-sky-50 border-sky-300', mouth: 'M32 70 Q50 56 68 70', brows: 'M28 38 L42 32 M58 32 L72 38', color: '#bae6fd' },
  { id: 'angry', label: 'Anger (Frustrated)', emoji: '😠', bg: 'bg-rose-50 border-rose-300', mouth: 'M34 68 L66 68', brows: 'M28 32 L44 40 M56 40 L72 32', color: '#fecdd3' },
  { id: 'fear', label: 'Fear (Worried)', emoji: '😨', bg: 'bg-lavender-50 border-lavender-300', mouth: 'M40 66 A10 8 0 1 0 60 66 A10 8 0 1 0 40 66', brows: 'M28 36 Q37 26 44 34 M56 34 Q63 26 72 36', color: '#ddd6fe' },
  { id: 'calm', label: 'Calmness (Peaceful)', emoji: '😌', bg: 'bg-emerald-50 border-emerald-300', mouth: 'M36 64 Q50 70 64 64', brows: 'M28 37 Q37 35 44 37 M56 37 Q63 35 72 37', color: '#a7f3d0' },
];

const EmotionFaceSVG: React.FC<{ item: (typeof EMOTIONS)[number] }> = ({ item }) => (
  <svg viewBox="0 0 100 100" className="w-20 h-20 mx-auto" aria-hidden="true">
    <circle cx="50" cy="50" r="40" fill={item.color} stroke="#334155" strokeWidth="2.5" />
    <path d={item.brows} fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
    <circle cx="37" cy="46" r="4" fill="#1e293b" />
    <circle cx="63" cy="46" r="4" fill="#1e293b" />
    <path d={item.mouth} fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

const EmotionRecognitionGame: React.FC<ActivityProps> = ({
  choiceCount,
  difficultyLevel,
  audioEnabled,
  language,
  voiceSpeed,
  onRespond,
}) => {
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState('');
  const startRef = useRef(Date.now());

  const target = EMOTIONS[round % EMOTIONS.length];
  const options = useMemo(() => {
    const others = EMOTIONS.filter((e) => e.id !== target.id);
    const slice = [target, ...others.slice(0, choiceCount === 2 ? 1 : 2)];
    return round % 2 === 0 ? slice : [...slice].reverse();
  }, [round, choiceCount, target.id]);

  const prompt = `Can you tap the face that shows ${target.label.split(' ')[0]}?`;

  useEffect(() => {
    startRef.current = Date.now();
    if (audioEnabled) speakText(prompt, language, voiceSpeed, true);
  }, [round, audioEnabled]);

  return (
    <div className="space-y-5">
      <div className="text-center space-y-1">
        <span className="text-xs font-extrabold uppercase tracking-wider text-calmteal-700">
          Emotion Explorer • Level {difficultyLevel}
        </span>
        <h3 className="font-child text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
          {prompt}
        </h3>
      </div>

      <div className={`grid grid-cols-1 ${options.length === 2 ? 'sm:grid-cols-2 max-w-xl mx-auto' : 'sm:grid-cols-3'} gap-4`}>
        {options.map((opt, idx) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              const ok = opt.id === target.id;
              playSoftHarmonic(ok ? 2 : 0, audioEnabled);
              onRespond({
                activity_type: 'emotion_recognition',
                prompt_text: prompt,
                selected_response: opt.label,
                is_expected: ok,
                response_time_ms: Date.now() - startRef.current,
              });
              if (ok) {
                setFeedback(`Wonderful! That face shows ${opt.label.split(' ')[0]}!`);
                window.setTimeout(() => {
                  setFeedback('');
                  setRound((r) => r + 1);
                }, 900);
              } else {
                setFeedback(`Good try! Look closely at the mouth & eyebrows for ${target.label.split(' ')[0]}.`);
              }
            }}
            className={`min-h-[140px] p-5 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 transition hover:scale-[1.02] ${opt.bg}`}
          >
            <EmotionFaceSVG item={opt} />
            <span className="font-child text-base font-extrabold text-slate-900">
              {idx + 1}. {opt.label}
            </span>
          </button>
        ))}
      </div>

      {feedback && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-center font-bold text-sm text-emerald-900">
          {feedback}
        </div>
      )}
    </div>
  );
};

/* ---------- 2. INTERACTIVE SOCIAL STORYTELLING ---------- */
interface StoryChoice {
  label: string;
  isHelpful: boolean;
  continuation: string;
}

const STORIES: Array<{
  topic: string;
  setup: (animal: string) => string;
  choices: StoryChoice[];
}> = [
  {
    topic: 'Sharing Toys',
    setup: (animal) =>
      `${animal} is playing with a bright shiny toy train. A friend comes over and asks, "May I have a turn too?"`,
    choices: [
      { label: 'Share & Take Turns', isHelpful: true, continuation: `${animal} says "Yes, your turn after me!" Both friends smile and play happily together!` },
      { label: 'Take a Calm Breath & Ask for a Timer', isHelpful: true, continuation: `${animal} takes a calm breath, finishes one track loop, and passes the train warmly!` },
      { label: 'Hide the Train Away', isHelpful: false, continuation: `Hiding makes play stop. Let's see how sharing brings a big happy smile!` },
    ],
  },
  {
    topic: 'Greeting Friends & Asking for Help',
    setup: (animal) =>
      `${animal} drops its favorite picture book on the classroom floor and sees a friendly helper nearby.`,
    choices: [
      { label: 'Wave "Hello! Please help me"', isHelpful: true, continuation: `${animal} waves kindly and asks for help. Together they pick up the book in seconds!` },
      { label: 'Point to the Help Picture Card', isHelpful: true, continuation: `${animal} taps the Help picture card cleanly, and the friend helps cheerfully!` },
      { label: 'Cry Without Telling Anyone', isHelpful: false, continuation: `It is okay to feel upset — waving or tapping Help lets friends know how to support us!` },
    ],
  },
];

const InteractiveStoryGame: React.FC<ActivityProps> = ({
  activity,
  choiceCount,
  audioEnabled,
  language,
  voiceSpeed,
  favoriteAnimal = 'Ellie Elephant',
  onRespond,
}) => {
  const [storyIdx, setStoryIdx] = useState(() =>
    activity.title.toLowerCase().includes('help') || activity.title.toLowerCase().includes('greet') ? 1 : 0
  );
  const [outcome, setOutcome] = useState<string | null>(null);
  const startRef = useRef(Date.now());

  const story = STORIES[storyIdx % STORIES.length];
  const prompt = story.setup(favoriteAnimal);
  const visibleChoices = choiceCount === 2 ? story.choices.slice(0, 2) : story.choices;

  useEffect(() => {
    startRef.current = Date.now();
    if (audioEnabled) speakText(prompt, language, voiceSpeed, true);
  }, [storyIdx, audioEnabled]);

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-br from-sky-50 to-lavender-50 border-2 border-lavender-200 p-6 text-center space-y-3">
        <span className="inline-block px-3 py-1 rounded-full bg-white text-lavender-800 text-xs font-extrabold">
          Social Story: {story.topic}
        </span>
        <p className="font-child text-lg sm:text-xl font-extrabold text-slate-900 max-w-2xl mx-auto">
          {outcome || prompt}
        </p>
      </div>

      {outcome ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              setOutcome(null);
              setStoryIdx((i) => i + 1);
            }}
            className="px-6 py-3.5 rounded-2xl bg-calmteal-600 text-white font-extrabold text-base hover:bg-calmteal-700"
          >
            Next Story Chapter &rarr;
          </button>
        </div>
      ) : (
        <div className={`grid grid-cols-1 ${visibleChoices.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-3`}>
          {visibleChoices.map((ch, idx) => (
            <button
              key={ch.label}
              type="button"
              onClick={() => {
                playSoftHarmonic(ch.isHelpful ? 3 : 1, audioEnabled);
                if (audioEnabled) speakText(ch.continuation, language, voiceSpeed, true);
                setOutcome(ch.continuation);
                onRespond({
                  activity_type: 'interactive_story',
                  prompt_text: prompt,
                  selected_response: ch.label,
                  is_expected: ch.isHelpful,
                  response_time_ms: Date.now() - startRef.current,
                });
              }}
              className="min-h-[88px] p-4 rounded-2xl border-2 border-lavender-200 bg-white hover:border-calmteal-500 font-child font-extrabold text-base text-slate-900"
            >
              {idx + 1}. {ch.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------- 3. PICTURE MATCHING (Tap + Drag-and-Drop) ---------- */
const MATCH_BANK = [
  { id: 'elephant', label: 'Elephant', emoji: '🐘', color: 'bg-sky-100 border-sky-300' },
  { id: 'star', label: 'Yellow Star', emoji: '⭐', color: 'bg-amber-100 border-amber-300' },
  { id: 'apple', label: 'Red Apple', emoji: '🍎', color: 'bg-rose-100 border-rose-300' },
  { id: 'circle', label: 'Blue Circle', emoji: '🔵', color: 'bg-indigo-100 border-indigo-300' },
];

const DraggableCard: React.FC<{ id: string; children: React.ReactNode; onClick: () => void; className: string }> = ({
  id,
  children,
  onClick,
  className,
}) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;
  return (
    <button ref={setNodeRef} style={style} {...listeners} {...attributes} type="button" onClick={onClick} className={className}>
      {children}
    </button>
  );
};

const DroppableTarget: React.FC<{ id: string; children: React.ReactNode; onClick: () => void; className: string }> = ({
  id,
  children,
  onClick,
  className,
}) => {
  const { isOver, setNodeRef } = useDroppable({ id });
  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onClick}
      className={`${className} ${isOver ? 'ring-4 ring-calmteal-400' : ''}`}
    >
      {children}
    </button>
  );
};

const PictureMatchingGame: React.FC<ActivityProps> = ({
  difficultyLevel,
  choiceCount,
  audioEnabled,
  onRespond,
}) => {
  const pairCount = choiceCount === 2 ? 2 : difficultyLevel >= 2 ? 4 : 3;
  const items = MATCH_BANK.slice(0, pairCount);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const startRef = useRef(Date.now());

  const rightOrder = useMemo(() => [...items].reverse(), [pairCount]);

  const tryMatch = (leftId: string, rightId: string) => {
    const ok = leftId === rightId;
    playSoftHarmonic(ok ? 3 : 0, audioEnabled);
    onRespond({
      activity_type: 'picture_matching',
      prompt_text: 'Match the picture pairs (Animals, Colors, Shapes, Objects)',
      selected_response: `${leftId} -> ${rightId}`,
      is_expected: ok,
      response_time_ms: Date.now() - startRef.current,
    });
    if (ok && !matchedIds.includes(leftId)) {
      setMatchedIds((prev) => [...prev, leftId]);
    }
    setSelectedLeft(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && typeof active.id === 'string' && typeof over.id === 'string') {
      tryMatch(active.id, over.id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h3 className="font-child text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          Tap or Drag Matching Picture Pairs ({matchedIds.length}/{items.length} Matched!)
        </h3>
      </div>

      <DndContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-2 gap-6 max-w-2xl mx-auto">
          <div className="space-y-3">
            {items.map((item) => {
              const matched = matchedIds.includes(item.id);
              return (
                <DraggableCard
                  key={item.id}
                  id={item.id}
                  onClick={() => !matched && setSelectedLeft(item.id)}
                  className={`w-full min-h-[76px] p-4 rounded-2xl border-2 flex items-center gap-3 font-child font-extrabold text-base ${
                    matched
                      ? 'bg-emerald-50 border-emerald-400 opacity-75'
                      : selectedLeft === item.id
                      ? 'ring-4 ring-lavender-400 bg-white border-lavender-500'
                      : item.color
                  }`}
                >
                  <span className="text-3xl">{item.emoji}</span>
                  <span>{item.label}</span>
                </DraggableCard>
              );
            })}
          </div>

          <div className="space-y-3">
            {rightOrder.map((item) => {
              const matched = matchedIds.includes(item.id);
              return (
                <DroppableTarget
                  key={item.id}
                  id={item.id}
                  onClick={() => {
                    if (!matched && selectedLeft) tryMatch(selectedLeft, item.id);
                  }}
                  className={`w-full min-h-[76px] p-4 rounded-2xl border-2 flex items-center justify-between gap-3 font-child font-extrabold text-base ${
                    matched ? 'bg-emerald-50 border-emerald-400' : 'bg-white border-dashed border-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="text-3xl">{item.emoji}</span>
                    <span>{item.label}</span>
                  </span>
                  {matched && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                </DroppableTarget>
              );
            })}
          </div>
        </div>
      </DndContext>
    </div>
  );
};

/* ---------- 4. DAILY ROUTINE SEQUENCING ---------- */
const ROUTINES = [
  {
    name: 'Washing Hands',
    steps: [
      { id: 'wet', label: '1. Turn on Water & Wet Hands', emoji: '💧' },
      { id: 'soap', label: '2. Scrub Gently with Soap', emoji: '🧼' },
      { id: 'dry', label: '3. Rinse & Dry with Towel', emoji: '🧻' },
    ],
  },
  {
    name: 'Brushing Teeth',
    steps: [
      { id: 'paste', label: '1. Put Pea-Size Paste on Brush', emoji: '🪥' },
      { id: 'brush', label: '2. Brush Gently in Circles', emoji: '😁' },
      { id: 'rinse', label: '3. Rinse Mouth with Clean Water', emoji: '💧' },
    ],
  },
];

const RoutineSequencingGame: React.FC<ActivityProps> = ({
  audioEnabled,
  language,
  voiceSpeed,
  onRespond,
}) => {
  const [routineIdx, setRoutineIdx] = useState(0);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const startRef = useRef(Date.now());

  const routine = ROUTINES[routineIdx % ROUTINES.length];
  const shuffled = useMemo(() => [...routine.steps].reverse(), [routineIdx]);

  const expectedNext = routine.steps[pickedIds.length];

  const handleTapStep = (step: (typeof routine.steps)[number]) => {
    if (pickedIds.includes(step.id)) return;
    const ok = expectedNext && step.id === expectedNext.id;
    playSoftHarmonic(ok ? 3 : 0, audioEnabled);
    if (audioEnabled) speakText(step.label, language, voiceSpeed, true);
    onRespond({
      activity_type: 'routine_sequencing',
      prompt_text: `Put ${routine.name} steps in order`,
      selected_response: step.label,
      is_expected: ok,
      response_time_ms: Date.now() - startRef.current,
    });
    if (ok) {
      setPickedIds((prev) => [...prev, step.id]);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-child text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          Tap the Steps in Order: {routine.name}
        </h3>
        <button
          type="button"
          onClick={() => {
            setPickedIds([]);
            setRoutineIdx((i) => i + 1);
          }}
          className="px-3 py-1.5 rounded-xl bg-lavender-100 text-lavender-900 text-xs font-bold"
        >
          Switch Routine
        </button>
      </div>

      {/* Sequence tray */}
      <div className="grid grid-cols-3 gap-3 p-3 rounded-2xl bg-calmteal-50/70 border border-calmteal-200">
        {routine.steps.map((_, idx) => {
          const placed = routine.steps.find((s) => s.id === pickedIds[idx]);
          return (
            <div key={idx} className="min-h-[72px] rounded-xl bg-white border-2 border-dashed border-calmteal-300 p-3 flex flex-col items-center justify-center text-center">
              {placed ? (
                <>
                  <span className="text-2xl">{placed.emoji}</span>
                  <span className="text-xs font-bold text-emerald-800">{placed.label}</span>
                </>
              ) : (
                <span className="text-xs font-bold text-slate-400">Step {idx + 1}</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Selectable cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {shuffled.map((st) => {
          const used = pickedIds.includes(st.id);
          return (
            <button
              key={st.id}
              type="button"
              disabled={used}
              onClick={() => handleTapStep(st)}
              className={`min-h-[96px] p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 font-child font-extrabold text-sm ${
                used ? 'bg-emerald-50 border-emerald-400 opacity-50' : 'bg-white border-lavender-300 hover:border-calmteal-500'
              }`}
            >
              <span className="text-3xl">{st.emoji}</span>
              <span>{st.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- 5. PICTURE COMMUNICATION BOARD (AAC) ---------- */
const AAC_TILES = [
  { id: 'help', label: 'I need help', icon: HandHeart, bg: 'bg-lavender-100 border-lavender-400 text-lavender-950' },
  { id: 'water', label: 'I want water', icon: Droplets, bg: 'bg-sky-100 border-sky-400 text-sky-950' },
  { id: 'break', label: 'I need a break', icon: PauseCircle, bg: 'bg-amber-100 border-amber-400 text-amber-950' },
  { id: 'happy', label: 'I am happy', icon: Smile, bg: 'bg-emerald-100 border-emerald-400 text-emerald-950' },
  { id: 'uncomfortable', label: 'I am uncomfortable', icon: Sparkles, bg: 'bg-rose-100 border-rose-400 text-rose-950' },
  { id: 'yes', label: 'Yes', icon: ThumbsUp, bg: 'bg-teal-100 border-teal-400 text-teal-950' },
  { id: 'no', label: 'No', icon: ThumbsDown, bg: 'bg-slate-100 border-slate-400 text-slate-900' },
];

const CommunicationBoardGame: React.FC<ActivityProps> = ({
  audioEnabled,
  language,
  voiceSpeed,
  onRespond,
  onRequestSensoryBreak,
}) => {
  const [lastSpoken, setLastSpoken] = useState('');

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h3 className="font-child text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          Tap Any Picture Card to Speak &amp; Tell Your Therapist
        </h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {AAC_TILES.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => {
                playSoftHarmonic(2, audioEnabled);
                if (audioEnabled) speakText(tile.label, language, voiceSpeed, true);
                setLastSpoken(tile.label);
                onRespond({
                  activity_type: 'communication_board',
                  prompt_text: 'AAC Picture Communication Board',
                  selected_response: tile.label,
                  is_expected: undefined,
                  response_time_ms: 800,
                });
                if (tile.id === 'break' || tile.id === 'uncomfortable') {
                  onRequestSensoryBreak(`Child expressed: "${tile.label}"`);
                }
              }}
              className={`min-h-[104px] p-4 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 font-child font-extrabold text-base hover:scale-[1.02] transition ${tile.bg}`}
            >
              <Icon className="w-8 h-8" />
              <span>{tile.label}</span>
            </button>
          );
        })}
      </div>

      {lastSpoken && (
        <div className="p-3 rounded-2xl bg-calmteal-50 border border-calmteal-200 text-center text-sm font-extrabold text-calmteal-900 flex items-center justify-center gap-2">
          <Volume2 className="w-4 h-4" />
          Spoke &amp; notified therapist: &ldquo;{lastSpoken}&rdquo;
        </div>
      )}
    </div>
  );
};

/* ---------- 6. CALMING SENSORY BREAK ---------- */
export const SensoryBreakGame: React.FC<{
  animationsEnabled: boolean;
  audioEnabled: boolean;
  onReturn?: () => void;
}> = ({ animationsEnabled, audioEnabled, onReturn }) => {
  const [popped, setPopped] = useState<number[]>([]);
  const bubbles = [0, 1, 2, 3, 4, 5];

  return (
    <div className="rounded-3xl bg-gradient-to-b from-calmteal-50 to-lavender-50 border-2 border-calmteal-200 p-6 text-center space-y-5">
      <div className="space-y-1">
        <h3 className="font-child text-2xl font-extrabold text-calmteal-900">
          Calm Sensory Break
        </h3>
        <p className="text-sm font-semibold text-calmteal-800">
          Take slow gentle breaths. Tap floating bubbles softly if you want — take all the time you need.
        </p>
      </div>

      <motion.div
        animate={animationsEnabled ? { scale: [1, 1.18, 1] } : {}}
        transition={{ duration: 4.5, repeat: animationsEnabled ? Infinity : 0, ease: 'easeInOut' }}
        className="w-36 h-36 mx-auto rounded-full bg-gradient-to-br from-calmteal-200 to-lavender-200 border-4 border-white shadow-md flex items-center justify-center font-child font-extrabold text-calmteal-900"
      >
        Breathe Gently
      </motion.div>

      <div className="flex flex-wrap justify-center gap-4">
        {bubbles.map((b) => {
          const isPopped = popped.includes(b);
          return (
            <motion.button
              key={b}
              type="button"
              animate={animationsEnabled && !isPopped ? { y: [0, -10, 0] } : {}}
              transition={{ duration: 2.5 + b * 0.3, repeat: Infinity }}
              onClick={() => {
                playSoftHarmonic(b, audioEnabled);
                setPopped((p) => (p.includes(b) ? p.filter((x) => x !== b) : [...p, b]));
              }}
              className={`w-16 h-16 rounded-full border-2 text-xs font-extrabold transition ${
                isPopped
                  ? 'bg-white/60 border-dashed border-calmteal-300 text-calmteal-600 scale-90'
                  : 'bg-sky-200/80 border-white text-sky-900 shadow-sm hover:scale-105'
              }`}
            >
              {isPopped ? 'Pop!' : 'Bubble'}
            </motion.button>
          );
        })}
      </div>

      {onReturn && (
        <button
          type="button"
          onClick={onReturn}
          className="px-7 py-3.5 rounded-2xl bg-calmteal-600 text-white font-extrabold text-base hover:bg-calmteal-700 shadow-sm"
        >
          Return to Activity
        </button>
      )}
    </div>
  );
};

export const InteractiveTherapyActivityRenderer: React.FC<ActivityProps> = (props) => {
  switch (props.activity.activity_type) {
    case 'emotion_recognition':
      return <EmotionRecognitionGame {...props} />;
    case 'interactive_story':
      return <InteractiveStoryGame {...props} />;
    case 'picture_matching':
      return <PictureMatchingGame {...props} />;
    case 'routine_sequencing':
      return <RoutineSequencingGame {...props} />;
    case 'communication_board':
      return <CommunicationBoardGame {...props} />;
    case 'sensory_break':
      return (
        <SensoryBreakGame
          animationsEnabled={props.animationsEnabled}
          audioEnabled={props.audioEnabled}
          onReturn={props.onReturnFromBreak}
        />
      );
    default:
      return <EmotionRecognitionGame {...props} />;
  }
};
