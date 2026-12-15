import React from 'react';
import { Globe, RotateCcw, Sliders } from 'lucide-react';
import { TherapistLayout } from '../../layouts/TherapistLayout';
import { useAccessibilityStore } from '../../stores/useAccessibilityStore';
import { useCollabStore } from '../../stores/useCollabStore';
import type { LangCode } from '../../types/collab';

export const TherapistSettingsPage: React.FC = () => {
  const {
    currentUser,
    thresholds,
    updateThresholds,
    setLanguagePreference,
    resetDemoData,
  } = useCollabStore();
  const { config, update } = useAccessibilityStore();

  return (
    <TherapistLayout
      title="Therapist Settings & Adaptive Engine Controls"
      subtitle="Configure adaptive thresholds, language narration, sensory defaults & hackathon demo state."
    >
      <div className="max-w-3xl space-y-5">
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
          <div className="flex items-center gap-2 font-extrabold">
            <Sliders className="w-5 h-5 text-lavender-600" />
            Adaptive Engagement Engine Thresholds
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold mb-1">
                Inactivity Wait Before Gentle Hint ({thresholds.inactivityHintSeconds}s)
              </label>
              <input
                type="range"
                min={8}
                max={45}
                value={thresholds.inactivityHintSeconds}
                onChange={(e) => updateThresholds({ inactivityHintSeconds: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">
                Consecutive Needs-Support Attempts Before Choice Reduction ({thresholds.consecutiveDifficultiesForSimplify})
              </label>
              <input
                type="range"
                min={1}
                max={4}
                value={thresholds.consecutiveDifficultiesForSimplify}
                onChange={(e) =>
                  updateThresholds({ consecutiveDifficultiesForSimplify: Number(e.target.value) })
                }
                className="w-full"
              />
            </div>
          </div>

          <div className="space-y-2 text-xs font-semibold">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={thresholds.enableAutoHint}
                onChange={(e) => updateThresholds({ enableAutoHint: e.target.checked })}
              />
              Offer optional gentle visual/spoken hint after inactivity threshold
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={thresholds.enableChoiceReduction}
                onChange={(e) => updateThresholds({ enableChoiceReduction: e.target.checked })}
              />
              Automatically suggest reducing answer choices (3 &rarr; 2) after repeated difficulty
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={thresholds.prioritizeEnjoyedThemes}
                onChange={(e) => updateThresholds({ prioritizeEnjoyedThemes: e.target.checked })}
              />
              Prioritise child’s enjoyed animal/character themes in future plans
            </label>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
          <div className="flex items-center gap-2 font-extrabold">
            <Globe className="w-5 h-5 text-calmteal-600" />
            Default Session Language &amp; Sensory Controls
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['en', 'English'],
                ['kn', 'Kannada'],
                ['hi', 'Hindi'],
              ] as Array<[LangCode, string]>
            ).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setLanguagePreference(code);
                  update({ preferred_language: code });
                }}
                className={`px-4 py-2 rounded-xl border-2 text-xs font-bold ${
                  (currentUser?.preferred_language || config.preferred_language) === code
                    ? 'border-calmteal-600 bg-calmteal-50 text-calmteal-900'
                    : 'border-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Hackathon Demo Dataset
          </button>
        </div>
      </div>
    </TherapistLayout>
  );
};
