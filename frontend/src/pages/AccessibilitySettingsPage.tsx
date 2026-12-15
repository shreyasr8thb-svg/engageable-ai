import React from 'react';
import { Link } from 'react-router-dom';
import { Accessibility, Sparkles } from 'lucide-react';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { useAccessibilityStore } from '../stores/useAccessibilityStore';

export const AccessibilitySettingsPage: React.FC = () => {
  const { config, update } = useAccessibilityStore();

  const ToggleRow = ({
    label,
    desc,
    checked,
    onChange,
  }: {
    label: string;
    desc: string;
    checked: boolean;
    onChange: (val: boolean) => void;
  }) => (
    <label className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-900/50">
      <div>
        <div className="font-semibold text-sm">{label}</div>
        <div className="text-xs text-slate-500">{desc}</div>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-5 h-5 accent-lavender-600"
      />
    </label>
  );

  return (
    <TherapistLayout title="Accessibility Settings" subtitle="WCAG 2.2 AA sensory-friendly, motor, audio, and visual preferences">
      <div className="flex flex-wrap gap-2">
        <Link to="/settings/accessibility" className="px-4 py-2 rounded-xl bg-lavender-600 text-white text-xs font-bold">
          Accessibility Preferences
        </Link>
        <Link to="/settings/ai" className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
          AI Engine &amp; System Settings
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-bold">
          <Accessibility className="w-5 h-5 text-lavender-600" />
          <span>Sensory, Motor &amp; Communication Controls</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ToggleRow
            label="Large Touch Targets"
            desc="Expands child activity buttons and spacing for easier tapping."
            checked={config.large_targets}
            onChange={(v) => update({ large_targets: v })}
          />
          <ToggleRow
            label="High Contrast Mode"
            desc="Boosts foreground/background contrast for low-vision accessibility."
            checked={config.high_contrast}
            onChange={(v) => update({ high_contrast: v })}
          />
          <ToggleRow
            label="Reduced Motion"
            desc="Minimises animations and mascot motion transitions."
            checked={config.reduced_motion}
            onChange={(v) => update({ reduced_motion: v })}
          />
          <ToggleRow
            label="Gentle Sound Effects"
            desc="Plays soft, non-startling chimes on participation."
            checked={config.sound_effects}
            onChange={(v) => update({ sound_effects: v })}
          />
          <ToggleRow
            label="Buddy Mascot Enabled"
            desc="Show or hide the animated Buddy tutor companion."
            checked={config.mascot_enabled}
            onChange={(v) => update({ mascot_enabled: v })}
          />
          <ToggleRow
            label="Learning Garden Rewards"
            desc="Show gentle effort-based flowers and stickers."
            checked={config.rewards_enabled}
            onChange={(v) => update({ rewards_enabled: v })}
          />
          <ToggleRow
            label="Simple Language Prompts"
            desc="Keep instructions short, concrete, and predictable."
            checked={config.simple_language}
            onChange={(v) => update({ simple_language: v })}
          />
          <ToggleRow
            label="Therapist Dark Mode"
            desc="Switch therapist workspace to dark slate palette."
            checked={config.dark_mode}
            onChange={(v) => update({ dark_mode: v })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold mb-1">Text Size</label>
            <select
              value={config.text_size}
              onChange={(e) => update({ text_size: e.target.value as any })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              <option value="standard">Standard</option>
              <option value="large">Large (Recommended)</option>
              <option value="xl">Extra Large</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Voice Speed ({config.voice_speed}x)</label>
            <input
              type="range"
              min={0.7}
              max={1.25}
              step={0.05}
              value={config.voice_speed}
              onChange={(e) => update({ voice_speed: Number(e.target.value) })}
              className="w-full accent-calmteal-600 mt-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Processing Cue Time ({config.processing_time_seconds}s)</label>
            <input
              type="range"
              min={8}
              max={45}
              step={1}
              value={config.processing_time_seconds}
              onChange={(e) => update({ processing_time_seconds: Number(e.target.value) })}
              className="w-full accent-lavender-600 mt-2"
            />
          </div>
        </div>
      </div>
    </TherapistLayout>
  );
};
