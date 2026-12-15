import React, { useRef, useState } from 'react';
import { Mic, MicOff, ShieldAlert } from 'lucide-react';
import { ActivityIllustration } from '../assets/Illustrations';
import { isSpeechRecognitionSupported, startSpeechRecognition } from '../services/speech';
import { t } from '../translations';
import type { LanguageCode, NextQuestionPayload } from '../types';

interface Props {
  question: NextQuestionPayload;
  language: LanguageCode;
  onAnswer: (value: string, method?: string, extra?: { speech_confidence?: number }) => void;
  disabled?: boolean;
}

export const VoiceConversationActivity: React.FC<Props> = ({
  question,
  language,
  onAnswer,
  disabled,
}) => {
  const [micConsent, setMicConsent] = useState(false);
  const [listening, setListening] = useState(false);
  const [heardText, setHeardText] = useState<string>('');
  const stopRef = useRef<(() => void) | null>(null);
  const dict = t(language);
  const supported = isSpeechRecognitionSupported();

  const toggleMic = () => {
    if (listening) {
      stopRef.current?.();
      setListening(false);
      return;
    }
    setHeardText('');
    setListening(true);
    stopRef.current = startSpeechRecognition(
      language,
      (transcript, confidence) => {
        setListening(false);
        setHeardText(`"${transcript}" (${Math.round(confidence * 100)}% clarity)`);
        onAnswer(transcript, 'spoken', { speech_confidence: confidence });
      },
      () => {
        setListening(false);
        setHeardText(dict.unclearSpeechHint);
        // Submit explicitly as unclear spoken input -> backend marks 'uncertain', NEVER 'incorrect'
        onAnswer('[inaudible]', 'spoken', { speech_confidence: 0.25 });
      }
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-3xl border-2 border-lavender-200 dark:border-slate-700 p-5 text-center space-y-3">
        {!micConsent ? (
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 bg-lavender-50 dark:bg-slate-700 px-3 py-1.5 rounded-full">
              <ShieldAlert className="w-4 h-4 text-lavender-600" />
              <span>
                Browser speech recognition is optional. When enabled, audio may be processed by the browser speech service; no audio is stored by EngageAble AI.
              </span>
            </div>
            {supported && (
              <div>
                <button
                  type="button"
                  onClick={() => setMicConsent(true)}
                  className="px-4 py-2 rounded-xl bg-lavender-100 text-lavender-800 hover:bg-lavender-200 text-sm font-semibold"
                >
                  Allow Optional Voice Reply
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={toggleMic}
              className={`inline-flex items-center gap-2 px-7 py-4 rounded-2xl font-bold text-lg text-white shadow-md transition ${
                listening ? 'bg-rose-600 hover:bg-rose-700 animate-pulse' : 'bg-calmteal-600 hover:bg-calmteal-700'
              }`}
            >
              {listening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              {listening ? dict.listeningNow : dict.speakAnswer}
            </button>
            {heardText && <p className="text-sm text-slate-600 dark:text-slate-300">{heardText}</p>}
          </div>
        )}
      </div>

      {/* Picture & Touch Alternative Cards Always Available */}
      <div>
        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-3">
          Or tap a picture card anytime:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {question.answerOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={disabled}
              onClick={() => onAnswer(opt.id, 'picture_selection')}
              className="flex flex-col items-center p-5 rounded-3xl bg-white dark:bg-slate-800 border-2 border-lavender-200 dark:border-slate-700 hover:border-calmteal-500 shadow-xs"
            >
              <ActivityIllustration assetId={opt.assetId} className="w-20 h-20" />
              <span className="mt-2 font-child text-lg font-bold text-slate-800 dark:text-slate-100">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
