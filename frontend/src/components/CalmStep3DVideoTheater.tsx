import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { Eye, Pause, Play, RotateCcw, Sparkles as SparkleIcon } from 'lucide-react';
import type { CalmStep3DVideo } from '../data/calmstep3DVideos';

interface Props {
  video: CalmStep3DVideo;
  isPlaying: boolean;
  eyeComfortMode: boolean;
  reducedMotion?: boolean;
  onTogglePlay: () => void;
  onReplay: () => void;
  onToggleEyeComfort: () => void;
  onChildReact: (reactionLabel: string) => void;
}

class VideoWebGLErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const StoryClipScene3D: React.FC<{
  videoId: string;
  isPlaying: boolean;
  pulseBoost: number;
  eyeComfortMode: boolean;
}> = ({ videoId, isPlaying, pulseBoost, eyeComfortMode }) => {
  const actorRef = useRef<THREE.Group>(null);
  const helperRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (isPlaying) {
      timeRef.current += delta;
    }
    const t = timeRef.current;

    if (actorRef.current) {
      if (videoId === 'vid_sunny_balloon') {
        actorRef.current.position.y = Math.sin(t * 0.9) * 0.45 + 0.35 + pulseBoost * 0.25;
        actorRef.current.rotation.y = Math.sin(t * 0.5) * 0.3;
      } else if (videoId === 'vid_raincloud_rainbow') {
        actorRef.current.position.x = Math.sin(t * 0.6) * 0.5;
        actorRef.current.position.y = 0.4 + pulseBoost * 0.2;
      } else if (videoId === 'vid_wobbly_tower') {
        const wobbleAmp = Math.max(0.01, 0.14 - Math.min(0.13, (t % 12) * 0.014));
        actorRef.current.rotation.z = Math.sin(t * 4) * wobbleAmp;
        actorRef.current.position.y = -0.1 + pulseBoost * 0.15;
      } else if (videoId === 'vid_berry_train') {
        actorRef.current.position.x = Math.sin(t * 0.85) * 1.45;
        actorRef.current.position.y = -0.25 + Math.abs(Math.sin(t * 3)) * 0.06;
      } else {
        // Quiet star lantern breathing rhythm
        const s = 1 + Math.sin(t * 1.0) * 0.18 + pulseBoost * 0.1;
        actorRef.current.scale.setScalar(s);
        actorRef.current.position.y = Math.sin(t * 0.6) * 0.15 + 0.2;
      }
    }

    if (helperRef.current) {
      helperRef.current.position.x = Math.cos(t * 0.8) * 1.3;
      helperRef.current.position.y = Math.sin(t * 1.2) * 0.2 + 0.3;
    }
  });

  // Eye-comfort uses gentler, warmer matte tones
  const bgColor = eyeComfortMode ? '#f5efe6' : '#e0f2fe';

  return (
    <group>
      <color attach="background" args={[videoId === 'vid_star_lantern' ? '#1e293b' : bgColor]} />
      <ambientLight intensity={eyeComfortMode ? 0.68 : 0.85} color={eyeComfortMode ? '#fffbeb' : '#ffffff'} />
      <directionalLight position={[4, 6, 4]} intensity={eyeComfortMode ? 0.75 : 1.0} color={eyeComfortMode ? '#fef3c7' : '#ffffff'} />

      {/* Soft Pastel Ground */}
      <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.5, 48]} />
        <meshStandardMaterial color={videoId === 'vid_star_lantern' ? '#0f172a' : '#d1fae5'} roughness={0.9} />
      </mesh>

      <group ref={actorRef}>
        {videoId === 'vid_sunny_balloon' && (
          <group>
            <mesh position={[0, 0.55, 0]}>
              <sphereGeometry args={[0.92, 32, 32]} />
              <meshStandardMaterial color="#f472b6" roughness={0.65} />
            </mesh>
            <RoundedBox args={[0.55, 0.42, 0.55]} radius={0.08} position={[0, -0.68, 0]}>
              <meshStandardMaterial color="#fbbf24" roughness={0.7} />
            </RoundedBox>
            <mesh position={[0, -0.25, 0.28]}>
              <sphereGeometry args={[0.16, 16, 16]} />
              <meshStandardMaterial color="#a78bfa" />
            </mesh>
          </group>
        )}

        {videoId === 'vid_raincloud_rainbow' && (
          <group>
            {/* Rainbow Torus Arch */}
            <mesh position={[0, -0.1, -0.6]}>
              <torusGeometry args={[1.65, 0.14, 16, 48, Math.PI]} />
              <meshStandardMaterial color="#f472b6" roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.1, -0.58]}>
              <torusGeometry args={[1.42, 0.14, 16, 48, Math.PI]} />
              <meshStandardMaterial color="#fbbf24" roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.1, -0.56]}>
              <torusGeometry args={[1.19, 0.14, 16, 48, Math.PI]} />
              <meshStandardMaterial color="#34d399" roughness={0.6} />
            </mesh>
            {/* Friendly Cloud */}
            <mesh position={[-0.45, 0.35, 0.2]}>
              <sphereGeometry args={[0.45, 24, 24]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
            </mesh>
            <mesh position={[0.1, 0.48, 0.2]}>
              <sphereGeometry args={[0.55, 24, 24]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.8} />
            </mesh>
          </group>
        )}

        {videoId === 'vid_wobbly_tower' && (
          <group>
            <RoundedBox args={[1.1, 0.5, 1.1]} radius={0.1} position={[0, -0.75, 0]}>
              <meshStandardMaterial color="#8b5cf6" roughness={0.6} />
            </RoundedBox>
            <RoundedBox args={[0.9, 0.5, 0.9]} radius={0.1} position={[0, -0.2, 0]}>
              <meshStandardMaterial color="#14b8a6" roughness={0.6} />
            </RoundedBox>
            <RoundedBox args={[0.7, 0.5, 0.7]} radius={0.1} position={[0, 0.35, 0]}>
              <meshStandardMaterial color="#fbbf24" roughness={0.6} />
            </RoundedBox>
          </group>
        )}

        {videoId === 'vid_berry_train' && (
          <group>
            <RoundedBox args={[1.25, 0.7, 0.85]} radius={0.12} position={[-0.75, 0, 0]}>
              <meshStandardMaterial color="#8b5cf6" roughness={0.55} />
            </RoundedBox>
            <RoundedBox args={[1.15, 0.65, 0.85]} radius={0.12} position={[0.7, 0, 0]}>
              <meshStandardMaterial color="#14b8a6" roughness={0.55} />
            </RoundedBox>
            <mesh position={[0, 0.52, 0]}>
              <sphereGeometry args={[0.25, 20, 20]} />
              <meshStandardMaterial color="#fbbf24" roughness={0.5} />
            </mesh>
          </group>
        )}

        {videoId === 'vid_star_lantern' && (
          <group>
            <mesh>
              <sphereGeometry args={[1.0, 32, 32]} />
              <meshStandardMaterial color="#fcd34d" emissive="#f59e0b" emissiveIntensity={0.28} roughness={0.45} />
            </mesh>
            <mesh rotation={[Math.PI / 3, 0, 0]}>
              <torusGeometry args={[1.45, 0.06, 16, 48]} />
              <meshStandardMaterial color="#5eead4" roughness={0.5} />
            </mesh>
          </group>
        )}
      </group>

      {/* Companion Helper Orb */}
      <group ref={helperRef}>
        <mesh>
          <sphereGeometry args={[0.28, 20, 20]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.6} />
        </mesh>
      </group>

      {pulseBoost > 0 && <Sparkles count={22} scale={4.2} size={3.2} speed={0.4} color="#f59e0b" />}
    </group>
  );
};

export const CalmStep3DVideoTheater: React.FC<Props> = ({
  video,
  isPlaying,
  eyeComfortMode,
  onTogglePlay,
  onReplay,
  onToggleEyeComfort,
  onChildReact,
}) => {
  const [elapsed, setElapsed] = useState(0);
  const [pulseBoost, setPulseBoost] = useState(0);
  const [lastReactionNote, setLastReactionNote] = useState('');

  useEffect(() => {
    setElapsed(0);
    setLastReactionNote('');
  }, [video.id]);

  useEffect(() => {
    if (!isPlaying) return;
    const t = window.setInterval(() => {
      setElapsed((e) => (e >= video.durationSec ? 0 : e + 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [isPlaying, video.id, video.durationSec]);

  const triggerInteractiveTap = (label: string) => {
    setPulseBoost(1);
    setLastReactionNote(`Nice reaction: ${label}!`);
    onChildReact(label);
    window.setTimeout(() => setPulseBoost(0), 1100);
  };

  const progressPct = Math.min(100, Math.round((elapsed / Math.max(1, video.durationSec)) * 100));

  const fallbackBox = (
    <div className="w-full h-72 sm:h-80 rounded-3xl bg-amber-50 border-2 border-lavender-200 flex flex-col items-center justify-center p-6 text-center">
      <SparkleIcon className="w-10 h-10 text-lavender-600 mb-2" />
      <p className="font-bold text-slate-800">{video.title}</p>
      <p className="text-xs text-slate-600 mt-1 max-w-md">{video.narrationText}</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <div
        onClick={() => triggerInteractiveTap('Tapped 3D Story Scene')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') triggerInteractiveTap('Tapped 3D Story Scene');
        }}
        aria-label={`Interactive 3D Story Video: ${video.title}. Tap to interact.`}
        className="relative w-full h-72 sm:h-80 rounded-3xl overflow-hidden border-2 border-lavender-200 dark:border-slate-700 cursor-pointer shadow-sm"
      >
        <VideoWebGLErrorBoundary fallback={fallbackBox}>
          <Canvas camera={{ position: [0, 0.65, 5.8], fov: 44 }} dpr={[1, 1.5]}>
            <StoryClipScene3D
              videoId={video.id}
              isPlaying={isPlaying}
              pulseBoost={pulseBoost}
              eyeComfortMode={eyeComfortMode}
            />
          </Canvas>
        </VideoWebGLErrorBoundary>

        {/* Soft Blue-Light Warm Eye-Comfort Shield */}
        {eyeComfortMode && (
          <div className="pointer-events-none absolute inset-0 bg-amber-100/20 mix-blend-multiply" />
        )}

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <span className="px-3 py-1 rounded-full bg-white/95 dark:bg-slate-800/95 text-xs font-extrabold text-slate-800 dark:text-slate-100 border border-lavender-200">
            3D Interactive Story &bull; {video.title}
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50/95 text-emerald-800 text-[11px] font-bold border border-emerald-200">
            <Eye className="w-3.5 h-3.5" />
            {eyeComfortMode ? 'Eye-Comfort Shield On (Low Glare)' : 'Standard Brightness'}
          </span>
        </div>

        {/* Bottom Progress Bar */}
        <div className="absolute bottom-0 inset-x-0 bg-white/90 dark:bg-slate-900/90 px-4 py-2 flex items-center gap-3">
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
            {elapsed}s / {video.durationSec}s
          </span>
          <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-calmteal-500 transition-all" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="text-[11px] font-semibold text-lavender-700 dark:text-lavender-300">
            Tap 3D scene to bounce!
          </span>
        </div>
      </div>

      {/* Video Controls + Child Interactive Reaction Buttons */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border-2 border-lavender-200 dark:border-slate-700 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-child text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {video.narrationText}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">{video.promptQuestion}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lavender-600 text-white text-xs font-bold hover:bg-lavender-700"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause Clip' : 'Play Clip'}
            </button>
            <button
              type="button"
              onClick={() => {
                setElapsed(0);
                onReplay();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Replay
            </button>
            <button
              type="button"
              onClick={onToggleEyeComfort}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold"
            >
              <Eye className="w-3.5 h-3.5" />
              {eyeComfortMode ? 'Warm Tint On' : 'Enable Warm Tint'}
            </button>
          </div>
        </div>

        {/* Child Reaction Pad */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Happy / Smile', emoji: '😊', style: 'bg-emerald-50 border-emerald-300 text-emerald-900' },
            { label: 'Surprised / Ooh!', emoji: '😮', style: 'bg-amber-50 border-amber-300 text-amber-900' },
            { label: 'Calm & Cozy', emoji: '😌', style: 'bg-calmteal-50 border-calmteal-300 text-calmteal-900' },
            { label: 'Need Help / Pause', emoji: '🤝', style: 'bg-lavender-50 border-lavender-300 text-lavender-900' },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => triggerInteractiveTap(btn.label)}
              className={`min-h-[68px] px-3 py-3 rounded-2xl border-2 font-child font-extrabold text-sm flex items-center justify-center gap-2 hover:opacity-90 ${btn.style}`}
            >
              <span className="text-xl">{btn.emoji}</span>
              <span>{btn.label}</span>
            </button>
          ))}
        </div>

        {lastReactionNote && (
          <div className="text-center text-xs font-bold text-calmteal-700 dark:text-calmteal-300">
            {lastReactionNote}
          </div>
        )}
      </div>
    </div>
  );
};
