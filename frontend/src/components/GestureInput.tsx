import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Hand } from 'lucide-react';
import type { AnswerOption } from '../types';

interface Props {
  options: AnswerOption[];
  onSelectByGesture: (optionId: string) => void;
}

/**
 * Optional local camera-based accessible gesture selector (P2).
 * - Requires explicit therapist/user consent click
 * - Processes motion zones locally in-browser on <canvas>
 * - NEVER stores, records, or uploads video footage
 * - NEVER performs emotion diagnosis, gaze tracking, or identity recognition
 */
export const GestureInput: React.FC<Props> = ({ options, onSelectByGesture }) => {
  const [consented, setConsented] = useState(false);
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detectedZone, setDetectedZone] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setActive(false);
    setDetectedZone(null);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera API unavailable in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setActive(true);
    } catch {
      setError('Camera permission declined or device unavailable. Touch/click controls remain active.');
    }
  };

  // Lightweight local zone-motion check (left / center / right hand wave) without uploading frames
  useEffect(() => {
    if (!active || options.length === 0) return;
    let prevData: Uint8ClampedArray | null = null;
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');

    const interval = window.setInterval(() => {
      if (!videoRef.current || !ctx || videoRef.current.readyState < 2) return;
      ctx.drawImage(videoRef.current, 0, 0, 96, 72);
      const frame = ctx.getImageData(0, 0, 96, 72).data;
      if (prevData) {
        const zoneCount = Math.min(3, options.length);
        const zoneMotion = new Array(zoneCount).fill(0);
        for (let y = 0; y < 72; y += 2) {
          for (let x = 0; x < 96; x += 2) {
            const idx = (y * 96 + x) * 4;
            const diff = Math.abs(frame[idx] - prevData[idx]) + Math.abs(frame[idx + 1] - prevData[idx + 1]);
            if (diff > 55) {
              // Mirror X so user's right wave maps to right card
              const mirroredX = 95 - x;
              const z = Math.min(zoneCount - 1, Math.floor((mirroredX / 96) * zoneCount));
              zoneMotion[z] += 1;
            }
          }
        }
        const bestZone = zoneMotion.indexOf(Math.max(...zoneMotion));
        if (zoneMotion[bestZone] > 48) {
          setDetectedZone(bestZone);
        }
      }
      prevData = new Uint8ClampedArray(frame);
    }, 350);

    return () => window.clearInterval(interval);
  }, [active, options]);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Hand className="w-4 h-4 text-lavender-600" />
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Optional Local Hand-Gesture Pointer
          </span>
          {active && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              Camera Active (Local Only — Not Stored)
            </span>
          )}
        </div>

        {!active ? (
          <div className="flex items-center gap-2">
            {!consented ? (
              <button
                type="button"
                onClick={() => setConsented(true)}
                className="px-3 py-1.5 rounded-lg bg-lavender-100 text-lavender-700 hover:bg-lavender-200 font-medium"
              >
                Enable Gesture Consent
              </button>
            ) : (
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-calmteal-600 text-white hover:bg-calmteal-700 font-medium"
              >
                <Camera className="w-3.5 h-3.5" />
                Start Local Camera
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={stopCamera}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 font-semibold"
          >
            <CameraOff className="w-3.5 h-3.5" />
            Disable Camera Now
          </button>
        )}
      </div>

      {consented && !active && !error && (
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          Privacy notice: Video runs strictly in browser memory to detect left/center/right hand waves. Zero frames are saved or sent to servers.
        </p>
      )}
      {error && <p className="mt-2 text-rose-600 dark:text-rose-400">{error}</p>}

      {active && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <video ref={videoRef} autoPlay muted playsInline className="w-28 h-20 rounded-lg object-cover border border-slate-300 -scale-x-100" />
          <div className="flex-1 space-y-1.5">
            <p className="text-slate-600 dark:text-slate-300">Wave left, middle, or right to highlight a choice, then confirm:</p>
            <div className="flex flex-wrap gap-2">
              {options.slice(0, 3).map((opt, idx) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectByGesture(opt.id)}
                  className={`px-3 py-1.5 rounded-lg border font-medium transition ${
                    detectedZone === idx
                      ? 'bg-calmteal-600 text-white border-calmteal-700 ring-2 ring-calmteal-300'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300'
                  }`}
                >
                  Zone {idx + 1}: {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
