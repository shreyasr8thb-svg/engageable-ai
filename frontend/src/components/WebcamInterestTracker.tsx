import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Eye } from 'lucide-react';

interface Props {
  onTelemetry: (score: number, active: boolean, label: string) => void;
  onAttentionDip?: () => void;
}

/**
 * Privacy-First Local Webcam Interaction & Interest Tracker.
 * - Requires explicit toggle permission from therapist/adult
 * - Computes center-frame presence & gentle motion deltas strictly in local browser canvas
 * - ZERO frames stored, ZERO video uploaded, ZERO clinical/emotion diagnosis
 */
export const WebcamInterestTracker: React.FC<Props> = ({ onTelemetry, onAttentionDip }) => {
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState(82);
  const [stateLabel, setStateLabel] = useState('Digital Interaction Tracking');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lowStreakRef = useRef(0);

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setEnabled(false);
    setStateLabel('Digital Interaction Tracking');
    onTelemetry(78, false, 'Digital Interaction Tracking');
  };

  useEffect(() => () => stopWebcam(), []);

  const startWebcam = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera API unavailable; continuing with digital interaction tracking.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setEnabled(true);
      setStateLabel('Active Webcam Presence');
      onTelemetry(85, true, 'Active Webcam Presence');
    } catch {
      setError('Webcam permission declined. Digital interest tracking stays active.');
    }
  };

  useEffect(() => {
    if (!enabled) return;
    let prev: Uint8ClampedArray | null = null;
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 48;
    const ctx = canvas.getContext('2d');

    const id = window.setInterval(() => {
      if (!videoRef.current || !ctx || videoRef.current.readyState < 2) return;
      ctx.drawImage(videoRef.current, 0, 0, 64, 48);
      const frame = ctx.getImageData(0, 0, 64, 48).data;
      if (prev) {
        let centerMotion = 0;
        let centerSamples = 0;
        for (let y = 8; y < 40; y += 2) {
          for (let x = 14; x < 50; x += 2) {
            const idx = (y * 64 + x) * 4;
            const d = Math.abs(frame[idx] - prev[idx]) + Math.abs(frame[idx + 1] - prev[idx + 1]);
            centerSamples++;
            if (d > 24) centerMotion++;
          }
        }
        const ratio = centerMotion / Math.max(1, centerSamples);
        // Natural attentive seated posture has subtle movement (0.04..0.45)
        const nextScore = ratio > 0.025 ? Math.min(98, Math.round(72 + ratio * 70)) : 42;
        const nextLabel =
          nextScore >= 82 ? 'Highly Interested' : nextScore >= 62 ? 'Steady Focus' : 'Low Visual Engagement';

        setScore(nextScore);
        setStateLabel(nextLabel);
        onTelemetry(nextScore, true, nextLabel);

        if (nextScore < 55) {
          lowStreakRef.current += 1;
          if (lowStreakRef.current === 8) {
            onAttentionDip?.();
          }
        } else {
          lowStreakRef.current = 0;
        }
      }
      prev = new Uint8ClampedArray(frame);
    }, 1000);

    return () => window.clearInterval(id);
  }, [enabled]);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-3">
        {enabled && (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-16 h-12 rounded-lg object-cover border border-calmteal-400 -scale-x-100"
          />
        )}
        <div>
          <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
            <Eye className="w-4 h-4 text-calmteal-600" />
            <span>Interaction Interest: {score}%</span>
            <span className="px-2 py-0.5 rounded-full bg-calmteal-50 dark:bg-calmteal-950/40 text-calmteal-800 dark:text-calmteal-200 text-[11px]">
              {stateLabel}
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            {enabled
              ? 'Webcam runs locally in browser memory only — zero frames saved or uploaded.'
              : 'Optional tablet/laptop webcam check tracks live engagement interest locally.'}
          </p>
          {error && <p className="text-[11px] text-rose-600 font-semibold">{error}</p>}
        </div>
      </div>

      {!enabled ? (
        <button
          type="button"
          onClick={startWebcam}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-lavender-600 text-white font-bold hover:bg-lavender-700"
        >
          <Camera className="w-3.5 h-3.5" />
          Enable Interest Webcam
        </button>
      ) : (
        <button
          type="button"
          onClick={stopWebcam}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-700"
        >
          <CameraOff className="w-3.5 h-3.5" />
          Stop Webcam
        </button>
      )}
    </div>
  );
};
