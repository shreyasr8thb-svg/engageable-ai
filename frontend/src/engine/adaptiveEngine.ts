import type { AdaptiveThresholds, CollabActivityType, TherapySessionState } from '../types/collab';

export interface AdaptiveDecision {
  offerHint: boolean;
  hintText: string | null;
  reduceChoices: boolean;
  nextChoiceCount: 2 | 3;
  suggestSensoryBreak: boolean;
  reason: string;
}

export const DEFAULT_ADAPTIVE_THRESHOLDS: AdaptiveThresholds = {
  inactivityHintSeconds: 18,
  consecutiveDifficultiesForSimplify: 2,
  enableAutoHint: true,
  enableChoiceReduction: true,
  prioritizeEnjoyedThemes: true,
};

/**
 * Rule-based Adaptive Engagement Engine.
 * Principles:
 * - Never assumes inactivity equals disengagement (processing time varies).
 * - Never forces participation or punishes incorrect attempts.
 * - Keeps manual therapist prompts completely separate from automated application hints.
 * - Every decision can be overridden immediately by the therapist.
 */
export function evaluateAdaptiveResponse(
  session: TherapySessionState,
  isExpected: boolean | undefined,
  responseTimeMs: number,
  thresholds: AdaptiveThresholds
): AdaptiveDecision {
  const current = session.activities[session.current_activity_index];
  const title = current?.title || 'Current Activity';

  if (isExpected === true) {
    return {
      offerHint: false,
      hintText: null,
      reduceChoices: false,
      nextChoiceCount: session.choice_count,
      suggestSensoryBreak: false,
      reason: `Comfortable independent response on "${title}" (${Math.round(responseTimeMs / 100) / 10}s) — maintaining joyful pace.`,
    };
  }

  if (isExpected === false) {
    const nextDiffStreak = session.consecutive_difficulties + 1;
    if (thresholds.enableChoiceReduction && nextDiffStreak >= thresholds.consecutiveDifficultiesForSimplify) {
      return {
        offerHint: thresholds.enableAutoHint,
        hintText: thresholds.enableAutoHint
          ? `Let's look closely together — only 2 gentle choices are shown now.`
          : null,
        reduceChoices: true,
        nextChoiceCount: 2,
        suggestSensoryBreak: nextDiffStreak >= thresholds.consecutiveDifficultiesForSimplify + 2,
        reason: `${nextDiffStreak} consecutive needs-support responses — simplified to 2 visual choices to reduce visual load.`,
      };
    }

    return {
      offerHint: thresholds.enableAutoHint,
      hintText: thresholds.enableAutoHint ? 'Take your time — here is a gentle visual clue!' : null,
      reduceChoices: false,
      nextChoiceCount: session.choice_count,
      suggestSensoryBreak: false,
      reason: 'Offered supportive encouragement without negative scoring.',
    };
  }

  return {
    offerHint: false,
    hintText: null,
    reduceChoices: false,
    nextChoiceCount: session.choice_count,
    suggestSensoryBreak: false,
    reason: 'Open-ended or expressive response recorded calmly.',
  };
}

export function evaluateInactivitySupport(
  idleSeconds: number,
  session: TherapySessionState,
  thresholds: AdaptiveThresholds
): { shouldOfferGentleHint: boolean; hintText: string } {
  if (!thresholds.enableAutoHint || session.status !== 'active') {
    return { shouldOfferGentleHint: false, hintText: '' };
  }
  const waitSec = Math.max(thresholds.inactivityHintSeconds, session.response_wait_sec || 15);
  if (idleSeconds === waitSec) {
    return {
      shouldOfferGentleHint: true,
      hintText: 'Take all the time you need! Tap any picture when ready, or tap "Hear Again".',
    };
  }
  return { shouldOfferGentleHint: false, hintText: '' };
}

export function rankPreferredActivityType(
  likedThemes: string[],
  availableTypes: CollabActivityType[]
): CollabActivityType {
  if (likedThemes.length === 0) return availableTypes[0] || 'emotion_recognition';
  const joined = likedThemes.join(' ').toLowerCase();
  if ((joined.includes('animal') || joined.includes('story')) && availableTypes.includes('interactive_story')) {
    return 'interactive_story';
  }
  if (joined.includes('match') && availableTypes.includes('picture_matching')) {
    return 'picture_matching';
  }
  return availableTypes[0] || 'emotion_recognition';
}
