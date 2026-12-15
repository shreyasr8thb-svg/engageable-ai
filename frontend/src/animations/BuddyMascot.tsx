import React from 'react';
import { motion } from 'framer-motion';

export type BuddyMood =
  | 'idle'
  | 'speaking'
  | 'listening'
  | 'thinking'
  | 'encouragement'
  | 'celebration'
  | 'break';

export type CharacterAvatar = 'buddy' | 'pip' | 'milo' | 'koko';

export const CHARACTER_OPTIONS: Array<{ id: CharacterAvatar; label: string; badge: string }> = [
  { id: 'buddy', label: 'Buddy Robot', badge: '🤖' },
  { id: 'pip', label: 'Pip Puppy', badge: '🐶' },
  { id: 'milo', label: 'Milo Bear', badge: '🐻' },
  { id: 'koko', label: 'Koko Dino', badge: '🦕' },
];

interface BuddyMascotProps {
  mood?: BuddyMood;
  avatar?: CharacterAvatar;
  message?: string;
  enabled?: boolean;
  reducedMotion?: boolean;
  compact?: boolean;
  onSelectAvatar?: (avatar: CharacterAvatar) => void;
}

/**
 * Playful, sensory-friendly animated kid companion SVG suite.
 * Supports 4 kid characters (Buddy Robot, Pip Puppy, Milo Space Bear, Koko Dino)
 * across 7 gentle emotional states while respecting reducedMotion.
 */
export const BuddyMascot: React.FC<BuddyMascotProps> = ({
  mood = 'idle',
  avatar = 'buddy',
  message,
  enabled = true,
  reducedMotion = false,
  compact = false,
  onSelectAvatar,
}) => {
  if (!enabled) return null;

  const animateBody = reducedMotion
    ? {}
    : mood === 'celebration'
    ? { y: [0, -12, 0], rotate: [0, -4, 4, 0], scale: [1, 1.05, 1] }
    : mood === 'encouragement'
    ? { scale: [1, 1.05, 1], y: [0, -4, 0] }
    : mood === 'listening'
    ? { rotate: [0, 4, -2, 0] }
    : mood === 'break'
    ? { scale: [1, 1.04, 1] }
    : { y: [0, -5, 0] };

  const transition =
    mood === 'break'
      ? { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
      : { duration: 2.3, repeat: Infinity, ease: 'easeInOut' };

  const renderEyes = (cx1 = 54, cx2 = 86, cy = 63) => {
    if (mood === 'break') {
      return (
        <>
          <path d={`M${cx1 - 7} ${cy + 1} Q${cx1} ${cy + 7} ${cx1 + 7} ${cy + 1}`} fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <path d={`M${cx2 - 7} ${cy + 1} Q${cx2} ${cy + 7} ${cx2 + 7} ${cy + 1}`} fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    }
    if (mood === 'celebration') {
      return (
        <>
          <path d={`M${cx1 - 7} ${cy + 2} Q${cx1} ${cy - 7} ${cx1 + 7} ${cy + 2}`} fill="none" stroke="#1E293B" strokeWidth="4.2" strokeLinecap="round" />
          <path d={`M${cx2 - 7} ${cy + 2} Q${cx2} ${cy - 7} ${cx2 + 7} ${cy + 2}`} fill="none" stroke="#1E293B" strokeWidth="4.2" strokeLinecap="round" />
        </>
      );
    }
    return (
      <>
        <circle cx={cx1} cy={cy} r="7" fill="#1E293B" />
        <circle cx={cx2} cy={cy} r="7" fill="#1E293B" />
        <circle cx={cx1 + 2.2} cy={cy - 2.5} r="2.3" fill="#FFFFFF" />
        <circle cx={cx2 + 2.2} cy={cy - 2.5} r="2.3" fill="#FFFFFF" />
      </>
    );
  };

  const renderMouth = (cy = 77) => {
    if (mood === 'speaking') {
      return <ellipse cx="70" cy={cy} rx="8.5" ry="6.5" fill="#7C3AED" />;
    }
    if (mood === 'thinking') {
      return <circle cx="72" cy={cy + 1} r="4.2" fill="#64748B" />;
    }
    if (mood === 'celebration') {
      return <path d={`M55 ${cy - 3} Q70 ${cy + 14} 85 ${cy - 3} Z`} fill="#FB7185" stroke="#1E293B" strokeWidth="2.5" />;
    }
    return <path d={`M57 ${cy - 2} Q70 ${cy + 8} 83 ${cy - 2}`} fill="none" stroke="#0F766E" strokeWidth="4.2" strokeLinecap="round" />;
  };

  const renderCharacterSvg = () => {
    if (avatar === 'pip') {
      // Pip the Playful Golden Puppy
      return (
        <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-md" role="img" aria-label={`Pip the Puppy (${mood})`}>
          {(mood === 'speaking' || mood === 'listening' || mood === 'break') && (
            <circle cx="70" cy="74" r="62" fill={mood === 'break' ? '#CCFBF1' : '#FEF3C7'} opacity="0.6" />
          )}
          {/* Floppy Ears */}
          <ellipse cx="24" cy="64" rx="15" ry="29" transform="rotate(-14 24 64)" fill="#D97706" />
          <ellipse cx="116" cy="64" rx="15" ry="29" transform="rotate(14 116 64)" fill="#D97706" />
          {/* Head & Snout */}
          <circle cx="70" cy="70" r="42" fill="#FDE68A" stroke="#B45309" strokeWidth="3.5" />
          <ellipse cx="70" cy="82" rx="22" ry="16" fill="#FFFBEB" />
          <ellipse cx="70" cy="73" rx="8" ry="5.5" fill="#1E293B" />
          {renderEyes(53, 87, 58)}
          <circle cx="42" cy="72" r="5.5" fill="#FDA4AF" opacity="0.8" />
          <circle cx="98" cy="72" r="5.5" fill="#FDA4AF" opacity="0.8" />
          {renderMouth(85)}
          {/* Collar */}
          <rect x="44" y="106" width="52" height="10" rx="5" fill="#14B8A6" />
          <circle cx="70" cy="116" r="6" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
        </svg>
      );
    }

    if (avatar === 'milo') {
      // Milo the Friendly Space Bear
      return (
        <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-md" role="img" aria-label={`Milo the Space Bear (${mood})`}>
          {(mood === 'speaking' || mood === 'listening' || mood === 'break') && (
            <circle cx="70" cy="74" r="62" fill="#E0E7FF" opacity="0.65" />
          )}
          {/* Space Helmet Halo */}
          <circle cx="70" cy="72" r="54" fill="#EEF2FF" stroke="#818CF8" strokeWidth="3" strokeDasharray="6 4" />
          {/* Bear Ears */}
          <circle cx="38" cy="38" r="14" fill="#B45309" />
          <circle cx="38" cy="38" r="7" fill="#FDE68A" />
          <circle cx="102" cy="38" r="14" fill="#B45309" />
          <circle cx="102" cy="38" r="7" fill="#FDE68A" />
          {/* Face */}
          <circle cx="70" cy="72" r="40" fill="#F59E0B" stroke="#92400E" strokeWidth="3.5" />
          <ellipse cx="70" cy="82" rx="19" ry="14" fill="#FEF3C7" />
          <ellipse cx="70" cy="74" rx="7" ry="5" fill="#1E293B" />
          {renderEyes(54, 86, 60)}
          <circle cx="43" cy="72" r="5.5" fill="#FBCFE8" opacity="0.85" />
          <circle cx="97" cy="72" r="5.5" fill="#FBCFE8" opacity="0.85" />
          {renderMouth(84)}
          {/* Star Badge */}
          <polygon points="70,104 73,111 80,112 75,117 76,124 70,120 64,124 65,117 60,112 67,111" fill="#FBBF24" />
        </svg>
      );
    }

    if (avatar === 'koko') {
      // Koko the Smiling Pastel Dino
      return (
        <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-md" role="img" aria-label={`Koko the Dino (${mood})`}>
          {(mood === 'speaking' || mood === 'listening' || mood === 'break') && (
            <circle cx="70" cy="74" r="62" fill="#CCFBF1" opacity="0.65" />
          )}
          {/* Cute Dino Crest */}
          <circle cx="52" cy="28" r="9" fill="#8B5CF6" />
          <circle cx="70" cy="23" r="10" fill="#A78BFA" />
          <circle cx="88" cy="28" r="9" fill="#8B5CF6" />
          {/* Rounded Dino Head */}
          <rect x="27" y="34" width="86" height="78" rx="38" fill="#5EEAD4" stroke="#0D9488" strokeWidth="3.5" />
          <ellipse cx="70" cy="92" rx="28" ry="16" fill="#CCFBF1" />
          {renderEyes(53, 87, 62)}
          <circle cx="42" cy="74" r="5.5" fill="#FBCFE8" />
          <circle cx="98" cy="74" r="5.5" fill="#FBCFE8" />
          {renderMouth(80)}
          {/* Little Waves */}
          <path d="M24 76 Q14 70 16 84" fill="none" stroke="#0D9488" strokeWidth="6" strokeLinecap="round" />
          <path d="M116 76 Q126 70 124 84" fill="none" stroke="#0D9488" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    }

    // Default: Buddy Robot-Owl
    return (
      <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-md" role="img" aria-label={`Buddy companion (${mood})`}>
        {(mood === 'speaking' || mood === 'listening' || mood === 'break') && (
          <circle cx="70" cy="76" r="60" fill={mood === 'break' ? '#CCFBF1' : '#EDE9FE'} opacity="0.65" />
        )}
        <line x1="70" y1="15" x2="70" y2="32" stroke="#7C3AED" strokeWidth="5" strokeLinecap="round" />
        <circle
          cx="70"
          cy="14"
          r="9"
          fill={mood === 'celebration' ? '#FBBF24' : mood === 'listening' ? '#14B8A6' : '#A78BFA'}
        />
        <rect x="26" y="32" width="88" height="78" rx="34" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="4" />
        <rect x="36" y="44" width="68" height="45" rx="20" fill="#F0FDFA" stroke="#5EEAD4" strokeWidth="2.5" />
        {renderEyes(54, 86, 63)}
        <circle cx="43" cy="73" r="5.5" fill="#FBCFE8" />
        <circle cx="97" cy="73" r="5.5" fill="#FBCFE8" />
        {renderMouth(77)}
        <path d="M24 72 Q12 68 14 82" fill="none" stroke="#8B5CF6" strokeWidth="6" strokeLinecap="round" />
        <path
          d={mood === 'celebration' || mood === 'encouragement' ? 'M116 68 Q128 52 126 42' : 'M116 72 Q128 68 126 82'}
          fill="none"
          stroke="#8B5CF6"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="70" cy="100" r="6.5" fill="#CCFBF1" />
        <circle cx="70" cy="100" r="3.2" fill="#14B8A6" />
        {mood === 'celebration' && (
          <>
            <circle cx="17" cy="28" r="5" fill="#FBBF24" />
            <circle cx="123" cy="24" r="5.5" fill="#34D399" />
            <circle cx="124" cy="96" r="4" fill="#A78BFA" />
          </>
        )}
        {mood === 'thinking' && (
          <>
            <circle cx="114" cy="30" r="4.5" fill="#A78BFA" />
            <circle cx="125" cy="18" r="6.5" fill="#C4B5FD" />
          </>
        )}
      </svg>
    );
  };

  return (
    <div className="flex flex-col items-center gap-3" aria-live="polite">
      <div className={`flex items-center gap-4 ${compact ? 'flex-row' : 'flex-col sm:flex-row'}`}>
        <motion.div
          animate={animateBody}
          transition={transition}
          className={`relative shrink-0 ${compact ? 'w-20 h-20' : 'w-32 h-32 sm:w-36 sm:h-36'}`}
        >
          {renderCharacterSvg()}
        </motion.div>

        {message && (
          <div className="relative bg-white/95 dark:bg-slate-800 border-2 border-lavender-300 dark:border-slate-700 rounded-3xl px-6 py-4 shadow-md max-w-xl">
            <p className="font-child text-lg sm:text-xl font-extrabold text-slate-800 dark:text-slate-100 leading-snug">
              {message}
            </p>
          </div>
        )}
      </div>

      {onSelectAvatar && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Choose Friend:</span>
          {CHARACTER_OPTIONS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onSelectAvatar(ch.id)}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                avatar === ch.id
                  ? 'bg-lavender-600 text-white border-lavender-600 shadow-xs'
                  : 'bg-white/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-lavender-200 dark:border-slate-700 hover:border-lavender-400'
              }`}
            >
              <span className="mr-1">{ch.badge}</span>
              {ch.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
