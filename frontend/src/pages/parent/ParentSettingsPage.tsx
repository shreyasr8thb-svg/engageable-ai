import React from 'react';
import { Globe, RotateCcw, Shield } from 'lucide-react';
import { ParentLayout } from '../../layouts/ParentLayout';
import { useAccessibilityStore } from '../../stores/useAccessibilityStore';
import { useCollabStore } from '../../stores/useCollabStore';
import type { LangCode } from '../../types/collab';

export const ParentSettingsPage: React.FC = () => {
  const { currentUser, setLanguagePreference, resetDemoData, authSource } = useCollabStore();
  const { config, update } = useAccessibilityStore();

  return (
    <ParentLayout
      title="Parent Settings & Language"
      subtitle="Configure language, calm audio/animation settings, and privacy preferences."
    >
      <div className="max-w-3xl space-y-5">
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 p-6 space-y-4">
          <div className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white">
            <Globe className="w-5 h-5 text-lavender-600" />
            Interface &amp; Narration Language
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
                className={`px-4 py-2 rounded-xl border-2 text-sm font-bold ${
                  (currentUser?.preferred_language || config.preferred_language) === code
                    ? 'border-calmteal-600 bg-calmteal-50 text-calmteal-900'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Voice Speed ({config.voice_speed}x)
              </label>
              <input
                type="range"
                min={0.7}
                max={1.2}
                step={0.05}
                value={config.voice_speed}
                onChange={(e) => update({ voice_speed: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Text Size
              </label>
              <select
                value={config.text_size}
                onChange={(e) => update({ text_size: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              >
                <option value="normal">Standard</option>
                <option value="large">Large (Recommended)</option>
                <option value="xlarge">Extra Large</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={config.reduced_motion}
              onChange={(e) => update({ reduced_motion: e.target.checked })}
            />
            <span>Reduce motion &amp; animations for sensory comfort</span>
          </label>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 p-6 space-y-3">
          <div className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white">
            <Shield className="w-5 h-5 text-emerald-600" />
            Privacy &amp; Demo Controls
          </div>
          <p className="text-xs text-slate-600">
            Session Mode: <strong>{authSource === 'supabase' ? 'Supabase Cloud Auth' : 'Local Demo Mode (Same-Browser Sync)'}</strong>
          </p>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Hackathon Demo Data
          </button>
        </div>
      </div>
    </ParentLayout>
  );
};
