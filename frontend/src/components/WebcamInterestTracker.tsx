import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Eye, Radio } from 'lucide-react';

interface Props {
  onTelemetry: (score: number, active: boolean, label: string) => void;
  onReactionCaptured?: (reactionLabel: string) => void;
  onLivePreviewFrame?: (frameDataUrl: string | null) => void;
  onAttentionDip?: () => void;
}

/**
 * Privacy-First Local Laptop / Tablet Webcam Reaction & Interest Tracker.
 * - Requires explicit toggle permission from therapist/adult
 * - Computes center-frame presence & movement reaction levels strictly in local browser canvas
 * - Can mirror a tiny live preview over local BroadcastChannel to the Therapist tab (never saved or uploaded)
 * - ZERO video saved to disk or sent to any backend server
 */
export const WebcamInterestTracker: React.FC<Props> = ({
  onTelemetry,
  onReactionCaptured,
  onLivePreviewFrame,
  onAttentionDip,
}) => {
  const [enabled, setEnabled] = useState(false);
  const [mirrorToTherapist, setMirrorToTherapist] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState(82);
  const [stateLabel, setStateLabel] = useState('Digital Interaction Tracking');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lowStreakRef = useRef(0);
  const tickCountRef = useRef(0);

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setEnabled(false);
    setStateLabel('Digital Interaction Tracking');
    onTelemetry(78, false, 'Digital Interaction Tracking');
    onLivePreviewFrame?.(null);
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
      onTelemetry(86, true, 'Active Webcam Presence');
    } catch {
      setError('Webcam permission declined. Digital interest tracking stays active.');
    }
  };

  useEffect(() => {
    if (!enabled) return;
    let prev: Uint8ClampedArray | null = null;
    const analysisCanvas = document.createElement('canvas');
    analysisCanvas.width = 64;
    analysisCanvas.height = 48;
    const ctx = analysisCanvas.getContext('2d');

    const previewCanvas = document.createElement('canvas');
    previewCanvas.width = 160;
    previewCanvas.height = 120;
    const pCtx = previewCanvas.getContext('2d');

    const id = window.setInterval(() => {
      if (!videoRef.current || !ctx || videoRef.current.readyState < 2) return;
      ctx.drawImage(videoRef.current, 0, 0, 64, 48);
      const frame = ctx.getImageData(0, 0, 64, 48).data;

      // Optional in-memory local BroadcastChannel preview for Therapist tab (never uploaded or stored)
      if (mirrorToTherapist && pCtx && onLivePreviewFrame) {
        pCtx.drawImage(videoRef.current, 0, 0, 160, 120);
        try {
          onLivePreviewFrame(previewCanvas.toDataURL('image/jpeg', 0.45));
        } catch {
          // ignore
        }
      } else if (!mirrorToTherapist) {
        onLivePreviewFrame?.(null);
      }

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
        const nextScore = ratio > 0.025 ? Math.min(98, Math.round(72 + ratio * 70)) : 45;
        const nextLabel =
          nextScore >= 86
            ? 'Active Expressive Reaction'
            : nextScore >= 64
            ? 'Calm Attentive Viewing'
            : 'Low Visual Engagement';

        setScore(nextScore);
        setStateLabel(nextLabel);
        onTelemetry(nextScore, true, nextLabel);

        tickCountRef.current += 1;
        // Periodically log clear observable reaction milestones (every ~6 seconds when active)
        if (tickCountRef.current % 6 === 0 && onReactionCaptured && nextScore >= 64) {
          onReactionCaptured(
            nextScore >= 86 ? 'Webcam Observed: Active Movement / Expressive Response' : 'Webcam Observed: Calm Attentive Viewing'
          );
        }

        if (nextScore < 55) {
          lowStreakRef.current += 1;
          if (lowStreakRef.current === 8) {
            onReactionCaptured?.('Webcam Observed: Attention Dip (Calm Reset Recommended)');
            onAttentionDip?.();
          }
        } else {
          lowStreakRef.current = 0;
        }
      }
      prev = new Uint8ClampedArray(frame);
    }, 800);

    return () => window.clearInterval(id);
  }, [enabled, mirrorToTherapist]);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-3">
        {enabled && (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-20 h-14 rounded-lg object-cover border-2 border-calmteal-400 -scale-x-100"
          />
        )}
        <div>
          <div className="flex flex-wrap items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
            <Eye className="w-4 h-4 text-calmteal-600" />
            <span>Interaction Interest: {score}%</span>
            <span className="px-2 py-0.5 rounded-full bg-calmteal-50 dark:bg-calmteal-950/40 text-calmteal-800 dark:text-calmteal-200 text-[11px]">
              {stateLabel}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {enabled
              ? 'Camera Active • Local Browser Memory Only (Never Saved or Uploaded to Server).'
              : 'Enable tablet/laptop webcam to capture live reactions & stream locally to Therapist Co-Pilot.'}
          </p>
          {enabled && (
            <label className="inline-flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-lavender-700 dark:text-lavender-300 cursor-pointer">
              <input
                type="checkbox"
                checked={mirrorToTherapist}
                onChange={(e) => setMirrorToTherapist(e.target.checked)}
                className="accent-lavender-600"
              />
              <Radio className="w-3 h-3" />
              Mirror live view to Therapist Co-Pilot tab (local browser only)
            </label>
          )}
          {error && <p className="text-[11px] text-rose-600 font-semibold mt-0.5">{error}</p>}
        </div>
      </div>

      {!enabled ? (
        <button
          type="button"
          onClick={startWebcam}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lavender-600 text-white font-bold hover:bg-lavender-700"
        >
          <Camera className="w-3.5 h-3.5" />
          Enable Live Reaction Webcam
        </button>
      ) : (
        <button
          type="button"
          onClick={stopWebcam}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-700"
        >
          <CameraOff className="w-3.5 h-3.5" />
          Stop Webcam
        </button>
      )}
    </div>
  );
};
