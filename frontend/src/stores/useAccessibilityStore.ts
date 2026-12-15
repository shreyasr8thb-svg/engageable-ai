import { create } from 'zustand';
import { api } from '../services/api';
import type { AccessibilityConfig } from '../types';

const DEFAULT_CONFIG: AccessibilityConfig = {
  id: 'global',
  high_contrast: false,
  large_targets: true,
  reduced_motion: false,
  sound_effects: true,
  voice_speed: 0.95,
  text_size: 'large',
  simple_language: true,
  processing_time_seconds: 15,
  input_mode: 'multimodal',
  mascot_enabled: true,
  rewards_enabled: true,
  dark_mode: false,
};

function applyDomAccessibility(cfg: AccessibilityConfig) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', Boolean(cfg.dark_mode));
  root.classList.toggle('high-contrast', Boolean(cfg.high_contrast));
  root.classList.toggle('reduced-motion', Boolean(cfg.reduced_motion));
}

interface AccessibilityState {
  config: AccessibilityConfig;
  loaded: boolean;
  load: () => Promise<void>;
  update: (partial: Partial<AccessibilityConfig>) => Promise<void>;
}

const cached = localStorage.getItem('ea_accessibility');
const initialConfig = cached ? { ...DEFAULT_CONFIG, ...JSON.parse(cached) } : DEFAULT_CONFIG;
applyDomAccessibility(initialConfig);

export const useAccessibilityStore = create<AccessibilityState>((set, get) => ({
  config: initialConfig,
  loaded: false,

  async load() {
    try {
      const remote = await api.getAccessibility();
      const merged = { ...DEFAULT_CONFIG, ...remote };
      localStorage.setItem('ea_accessibility', JSON.stringify(merged));
      applyDomAccessibility(merged);
      set({ config: merged, loaded: true });
    } catch {
      set({ loaded: true });
    }
  },

  async update(partial) {
    const next = { ...get().config, ...partial };
    localStorage.setItem('ea_accessibility', JSON.stringify(next));
    applyDomAccessibility(next);
    set({ config: next });
    try {
      const saved = await api.updateAccessibility(partial);
      set({ config: { ...next, ...saved } });
    } catch {
      // Keep local persistence if offline
    }
  },
}));
