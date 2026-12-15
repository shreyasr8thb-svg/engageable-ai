import React from 'react';
import { motion } from 'framer-motion';
import { Trees } from 'lucide-react';
import type { LearningReward } from '../types';

interface Props {
  rewards: LearningReward[];
  enabled?: boolean;
  title?: string;
  reducedMotion?: boolean;
}

const RewardSvg: React.FC<{ type: LearningReward['reward_type'] }> = ({ type }) => {
  if (type === 'butterfly') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
        <ellipse cx="14" cy="15" rx="9" ry="7" fill="#93C5FD" />
        <ellipse cx="26" cy="15" rx="9" ry="7" fill="#93C5FD" />
        <ellipse cx="15" cy="25" rx="7" ry="6" fill="#C4B5FD" />
        <ellipse cx="25" cy="25" rx="7" ry="6" fill="#C4B5FD" />
        <rect x="18.5" y="11" width="3" height="18" rx="1.5" fill="#1E293B" />
      </svg>
    );
  }
  if (type === 'tree') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
        <rect x="17" y="23" width="6" height="13" rx="2" fill="#92400E" />
        <circle cx="20" cy="16" r="11" fill="#34D399" />
        <circle cx="14" cy="19" r="7" fill="#10B981" />
        <circle cx="26" cy="19" r="7" fill="#10B981" />
      </svg>
    );
  }
  if (type === 'sticker') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
        <polygon
          points="20,4 25,14 36,15 28,23 30,34 20,28 10,34 12,23 4,15 15,14"
          fill="#FBBF24"
          stroke="#D97706"
          strokeWidth="2"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse key={deg} cx="20" cy="10" rx="5" ry="7" fill="#F9A8D4" transform={`rotate(${deg} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="6" fill="#FDE047" />
    </svg>
  );
};

/**
 * Gentle Virtual Learning Garden.
 * Rewards participation and effort — never removes rewards on mistakes or breaks.
 */
export const LearningGarden: React.FC<Props> = ({
  rewards,
  enabled = true,
  title = 'Learning Garden',
  reducedMotion = false,
}) => {
  if (!enabled) return null;

  return (
    <div className="bg-gradient-to-r from-emerald-50 via-calmteal-50 to-lavender-50 dark:from-emerald-950/30 dark:to-slate-800 border-2 border-emerald-200 dark:border-emerald-800 rounded-3xl p-4 shadow-xs">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 font-bold text-sm">
          <Trees className="w-4 h-4" />
          <span>{title}</span>
        </div>
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300">
          {rewards.length} {rewards.length === 1 ? 'bloom' : 'blooms'} grown
        </span>
      </div>

      {rewards.length === 0 ? (
        <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 font-medium">
          Every activity you try plants a colourful flower, tree, or butterfly in your garden!
        </p>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {rewards.map((r) => (
            <motion.div
              key={r.id}
              initial={reducedMotion ? undefined : { scale: 0.5, opacity: 0 }}
              animate={reducedMotion ? undefined : { scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              title={r.message}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 text-xs font-bold text-emerald-900 dark:text-emerald-200 shadow-xs"
            >
              <RewardSvg type={r.reward_type} />
              <span className="capitalize">{r.reward_type}</span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
