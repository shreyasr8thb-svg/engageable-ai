import type { LanguageCode } from '../types';

const BCP47_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  kn: 'kn-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
};

export interface SpeechResult {
  spoken: boolean;
  voiceAvailableForLanguage: boolean;
}

/** Stop any active TTS playback immediately (used on break/stop controls). */
export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore in restricted environments
    }
  }
}

/**
 * Speak text in the requested language WITHOUT silently substituting a different language.
 * If no matching voice exists for kn/hi/ta, returns voiceAvailableForLanguage: false so the UI
 * displays translated text + picture instructions clearly.
 */
export function speakText(
  text: string,
  language: LanguageCode = 'en',
  rate = 0.92,
  enabled = true,
  onStart?: () => void,
  onEnd?: () => void
): SpeechResult {
  if (!enabled || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return { spoken: false, voiceAvailableForLanguage: true };
  }

  stopSpeech();

  const voices = window.speechSynthesis.getVoices();
  const targetPrefix = language.toLowerCase();
  const matchingVoice = voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));

  // If voices list has loaded and a non-English language has NO matching voice, do NOT silently speak English
  if (language !== 'en' && voices.length > 0 && !matchingVoice) {
    onEnd?.();
    return { spoken: false, voiceAvailableForLanguage: false };
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = matchingVoice ? matchingVoice.lang : BCP47_MAP[language];
    if (matchingVoice) utterance.voice = matchingVoice;
    utterance.rate = Math.max(0.6, Math.min(1.4, rate));
    utterance.pitch = 1.05;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return { spoken: true, voiceAvailableForLanguage: true };
  } catch {
    onEnd?.();
    return { spoken: false, voiceAvailableForLanguage: language === 'en' };
  }
}

/** Gentle, non-startling Web Audio chime for participation feedback. */
export function playGentleChime(enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // gentle C5
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.14); // E5
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // ignore WebAudio autoplay restrictions
  }
}

/** Play a calm pentatonic sine note for interactive 3D object taps. */
export function playSoftHarmonic(stepIndex: number, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;
  const notes = [523.25, 587.33, 659.25, 783.99, 880.0]; // C5 D5 E5 G5 A5
  const freq = notes[Math.abs(stepIndex) % notes.length];
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.055, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.44);
  } catch {
    // ignore
  }
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
}

/**
 * Optional browser speech recognition — only invoked when explicitly enabled & consented.
 * Returns { transcript, confidence } so low confidence is classified as 'uncertain', not incorrect.
 */
export function startSpeechRecognition(
  language: LanguageCode,
  onResult: (transcript: string, confidence: number) => void,
  onUncertainOrError: (reason: string) => void
): () => void {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) {
    onUncertainOrError('Browser speech recognition is unavailable.');
    return () => {};
  }
  const recognition = new SR();
  recognition.lang = BCP47_MAP[language];
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event: any) => {
    const res = event.results?.[0]?.[0];
    const transcript = res?.transcript?.trim() || '';
    const confidence = typeof res?.confidence === 'number' && res.confidence > 0 ? res.confidence : 0.55;
    if (!transcript) {
      onUncertainOrError('unclear_empty');
      return;
    }
    onResult(transcript, confidence);
  };
  recognition.onerror = (e: any) => {
    onUncertainOrError(e?.error || 'speech_recognition_error');
  };
  recognition.start();
  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}
