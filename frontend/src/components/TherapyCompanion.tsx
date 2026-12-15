import React from 'react';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import type { CompanionAvatar } from '../types/collab';

interface Props {
  avatar: CompanionAvatar;
  childName?: string;
  mood?: 'welcome' | 'encourage' | 'celebrate' | 'break';
  message: string;
  animationsEnabled?: boolean;
  onSelectAvatar?: (avatar: CompanionAvatar) => void;
  onSpeak?: () => void;
  compact?: boolean;
}

const COMPANIONS: Array<{
  id: CompanionAvatar;
  name: string;
  badgeColor: string;
  primary: string;
  secondary: string;
}> = [
  { id: 'elephant', name: 'Ellie Elephant', badgeColor: 'bg-sky-100 border-sky-300 text-sky-900', primary: '#93c5fd', secondary: '#bfdbfe' },
  { id: 'rabbit', name: 'Pip Rabbit', badgeColor: 'bg-pink-100 border-pink-300 text-pink-900', primary: '#fbcfe8', secondary: '#fce7f3' },
  { id: 'panda', name: 'Pogo Panda', badgeColor: 'bg-emerald-100 border-emerald-300 text-emerald-900', primary: '#e2e8f0', secondary: '#334155' },
  { id: 'teddy', name: 'Bramble Teddy', badgeColor: 'bg-amber-100 border-amber-300 text-amber-900', primary: '#fcd34d', secondary: '#fde68a' },
];

const CompanionIllustration: React.FC<{ avatar: CompanionAvatar; mood: Props['mood'] }> = ({ avatar, mood }) => {
  const happyEyes = mood === 'celebrate' || mood === 'encourage';
  const resting = mood === 'break';

  return (
    <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-sm" aria-hidden="true">
      {avatar === 'elephant' && (
        <g>
          <ellipse cx="26" cy="58" rx="18" ry="26" fill="#93c5fd" stroke="#3b82f6" strokeWidth="2.5" />
          <ellipse cx="94" cy="58" rx="18" ry="26" fill="#93c5fd" stroke="#3b82f6" strokeWidth="2.5" />
          <ellipse cx="26" cy="59" rx="10" ry="17" fill="#fbcfe8" />
          <ellipse cx="94" cy="59" rx="10" ry="17" fill="#fbcfe8" />
          <circle cx="60" cy="58" r="32" fill="#bfdbfe" stroke="#3b82f6" strokeWidth="2.5" />
          <path d="M54 64 Q54 88 68 85 Q74 84 72 78 Q64 78 64 64" fill="#93c5fd" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {avatar === 'rabbit' && (
        <g>
          <ellipse cx="44" cy="28" rx="10" ry="24" fill="#fce7f3" stroke="#ec4899" strokeWidth="2.5" />
          <ellipse cx="76" cy="28" rx="10" ry="24" fill="#fce7f3" stroke="#ec4899" strokeWidth="2.5" />
          <ellipse cx="44" cy="30" rx="5" ry="15" fill="#fbcfe8" />
          <ellipse cx="76" cy="30" rx="5" ry="15" fill="#fbcfe8" />
          <circle cx="60" cy="64" r="31" fill="#fdf2f8" stroke="#ec4899" strokeWidth="2.5" />
          <polygon points="56,64 64,64 60,70" fill="#f472b6" />
        </g>
      )}

      {avatar === 'panda' && (
        <g>
          <circle cx="34" cy="34" r="13" fill="#334155" />
          <circle cx="86" cy="34" r="13" fill="#334155" />
          <circle cx="60" cy="62" r="32" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
          <ellipse cx="46" cy="56" rx="9" ry="11" fill="#334155" transform="rotate(-12 46 56)" />
          <ellipse cx="74" cy="56" rx="9" ry="11" fill="#334155" transform="rotate(12 74 56)" />
          <ellipse cx="60" cy="67" rx="5" ry="3.5" fill="#1e293b" />
        </g>
      )}

      {avatar === 'teddy' && (
        <g>
          <circle cx="33" cy="35" r="13" fill="#f59e0b" stroke="#b45309" strokeWidth="2.5" />
          <circle cx="87" cy="35" r="13" fill="#f59e0b" stroke="#b45309" strokeWidth="2.5" />
          <circle cx="33" cy="35" r="6" fill="#fde68a" />
          <circle cx="87" cy="35" r="6" fill="#fde68a" />
          <circle cx="60" cy="62" r="32" fill="#fcd34d" stroke="#b45309" strokeWidth="2.5" />
          <ellipse cx="60" cy="69" rx="14" ry="11" fill="#fef3c7" />
          <ellipse cx="60" cy="65" rx="5" ry="3.5" fill="#78350f" />
        </g>
      )}

      {/* Eyes */}
      {resting ? (
        <>
          <path d="M41 56 Q46 60 51 56" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M69 56 Q74 60 79 56" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : happyEyes ? (
        <>
          <circle cx="46" cy="55" r="4" fill={avatar === 'panda' ? '#ffffff' : '#1e293b'} />
          <circle cx="74" cy="55" r="4" fill={avatar === 'panda' ? '#ffffff' : '#1e293b'} />
          <circle cx="47.5" cy="53.5" r="1.4" fill={avatar === 'panda' ? '#1e293b' : '#ffffff'} />
          <circle cx="75.5" cy="53.5" r="1.4" fill={avatar === 'panda' ? '#1e293b' : '#ffffff'} />
        </>
      ) : (
        <>
          <circle cx="46" cy="56" r="3.8" fill={avatar === 'panda' ? '#ffffff' : '#1e293b'} />
          <circle cx="74" cy="56" r="3.8" fill={avatar === 'panda' ? '#ffffff' : '#1e293b'} />
        </>
      )}

      {/* Gentle Smile */}
      {avatar !== 'elephant' && (
        <path
          d={mood === 'celebrate' ? 'M49 74 Q60 85 71 74' : 'M51 74 Q60 81 69 74'}
          fill="none"
          stroke="#1e293b"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}

      {/* Cheeks */}
      <circle cx="38" cy="67" r="4.5" fill="#fda4af" opacity="0.65" />
      <circle cx="82" cy="67" r="4.5" fill="#fda4af" opacity="0.65" />
    </svg>
  );
};

export const TherapyCompanion: React.FC<Props> = ({
  avatar,
  childName,
  mood = 'encourage',
  message,
  animationsEnabled = true,
  onSelectAvatar,
  onSpeak,
  compact = false,
}) => {
  const activeMeta = COMPANIONS.find((c) => c.id === avatar) || COMPANIONS[0];

  const animateProps = !animationsEnabled
    ? {}
    : mood === 'celebrate'
    ? { y: [0, -10, 0], scale: [1, 1.05, 1] }
    : mood === 'break'
    ? { scale: [1, 1.04, 1], opacity: [0.95, 1, 0.95] }
    : { y: [0, -4, 0] };

  return (
    <div className="bg-white/95 dark:bg-slate-800 rounded-3xl border-2 border-lavender-200 dark:border-slate-700 p-4 sm:p-5 shadow-xs space-y-3">
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <motion.div
          animate={animateProps}
          transition={{ duration: mood === 'break' ? 4 : 2.6, repeat: animationsEnabled ? Infinity : 0, ease: 'easeInOut' }}
          className="shrink-0"
        >
          <CompanionIllustration avatar={avatar} mood={mood} />
        </motion.div>

        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
            <span className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-extrabold ${activeMeta.badgeColor}`}>
              {activeMeta.name} {childName ? `• Friend to ${childName}` : ''}
            </span>
            {onSpeak && (
              <button
                type="button"
                onClick={onSpeak}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-calmteal-100 text-calmteal-900 text-xs font-extrabold hover:bg-calmteal-200"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Hear Voice
              </button>
            )}
          </div>
          <p className="font-child text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
            {message}
          </p>
        </div>
      </div>

      {!compact && onSelectAvatar && (
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
          <span className="text-xs font-bold text-slate-500 mr-1">Pick Companion:</span>
          {COMPANIONS.map((comp) => (
            <button
              key={comp.id}
              type="button"
              onClick={() => onSelectAvatar(comp.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-extrabold border-2 transition ${
                avatar === comp.id
                  ? `${comp.badgeColor} shadow-xs scale-[1.03]`
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {comp.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
