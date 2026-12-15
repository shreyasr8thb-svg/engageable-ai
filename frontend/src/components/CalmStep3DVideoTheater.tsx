import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { CheckCircle2, Eye, Hand, Pause, Play, RotateCcw, Sparkles as SparkleIcon } from 'lucide-react';
import type { CalmStep3DVideo } from '../data/calmstep3DVideos';
import { playSoftHarmonic } from '../services/speech';

interface Props {
  video: CalmStep3DVideo;
  isPlaying: boolean;
  eyeComfortMode: boolean;
  audioEnabled?: boolean;
  compactPreview?: boolean;
  onTogglePlay?: () => void;
  onReplay?: () => void;
  onToggleEyeComfort?: () => void;
  onChildReact?: (reactionLabel: string) => void;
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
  activeBoostId: string | null;
  discoveredIds: string[];
  eyeComfortMode: boolean;
  onPropClick: (propId: string, idx: number) => void;
}> = ({ videoId, isPlaying, activeBoostId, discoveredIds, eyeComfortMode, onPropClick }) => {
  const actorRef = useRef<THREE.Group>(null);
  const helperRef = useRef<THREE.Group>(null);
  const berryRef = useRef<THREE.Mesh>(null);
  const timeRef = useRef(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.cursor = hoveredId ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredId]);

  useFrame((_, delta) => {
    if (isPlaying) timeRef.current += delta;
    const t = timeRef.current;

    if (actorRef.current) {
      if (videoId === 'vid_sunny_balloon') {
        const boost = activeBoostId === 'balloon' ? 0.55 : 0;
        actorRef.current.position.y = Math.sin(t * 0.9) * 0.38 + 0.35 + boost;
        actorRef.current.rotation.y = activeBoostId === 'balloon' ? t * 1.4 : Math.sin(t * 0.5) * 0.28;
      } else if (videoId === 'vid_raincloud_rainbow') {
        actorRef.current.position.x = Math.sin(t * 0.6) * 0.35;
        actorRef.current.position.y = activeBoostId === 'cloud' ? 0.55 : 0.25;
      } else if (videoId === 'vid_wobbly_tower') {
        const allSteadied = discoveredIds.includes('helper') || discoveredIds.length >= 2;
        const wobbleAmp = allSteadied ? 0.005 : 0.13;
        actorRef.current.rotation.z = Math.sin(t * 4) * wobbleAmp;
        actorRef.current.position.y = -0.1;
      } else if (videoId === 'vid_berry_train') {
        actorRef.current.position.x = Math.sin(t * 0.85) * 1.25;
        actorRef.current.position.y = -0.25 + Math.abs(Math.sin(t * 3)) * 0.05;
      } else {
        const s = 1 + Math.sin(t * 1.0) * 0.16 + (activeBoostId === 'lantern' ? 0.18 : 0);
        actorRef.current.scale.setScalar(s);
        actorRef.current.position.y = Math.sin(t * 0.6) * 0.14 + 0.15;
      }
    }

    if (helperRef.current) {
      const pulledIn = activeBoostId === 'helper' || activeBoostId === 'orb' || activeBoostId === 'sun';
      helperRef.current.position.x = pulledIn ? 0.95 : Math.cos(t * 0.8) * 1.45;
      helperRef.current.position.y = pulledIn ? 0.95 : Math.sin(t * 1.2) * 0.25 + 0.55;
    }

    if (berryRef.current) {
      berryRef.current.position.x =
        activeBoostId === 'berry' ? Math.sin(t * 5) * 0.75 : Math.sin(t * 1.8) * 0.35;
      berryRef.current.position.y = 0.55 + (activeBoostId === 'berry' ? 0.35 : 0);
    }
  });

  const bgColor = eyeComfortMode ? '#f5efe6' : '#e0f2fe';
  const emissiveFor = (id: string) => (hoveredId === id || activeBoostId === id ? 0.45 : discoveredIds.includes(id) ? 0.2 : 0.05);

  return (
    <group>
      <color attach="background" args={[videoId === 'vid_star_lantern' ? '#1e293b' : bgColor]} />
      <ambientLight intensity={eyeComfortMode ? 0.68 : 0.88} color={eyeComfortMode ? '#fffbeb' : '#ffffff'} />
      <directionalLight position={[4, 6, 4]} intensity={eyeComfortMode ? 0.75 : 1.0} color={eyeComfortMode ? '#fef3c7' : '#ffffff'} />

      {/* Ground */}
      <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.6, 48]} />
        <meshStandardMaterial color={videoId === 'vid_star_lantern' ? '#0f172a' : '#d1fae5'} roughness={0.92} />
      </mesh>

      <group ref={actorRef}>
        {videoId === 'vid_sunny_balloon' && (
          <group>
            <mesh
              position={[0, 0.55, 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId('balloon');
              }}
              onPointerOut={() => setHoveredId(null)}
              onClick={(e) => {
                e.stopPropagation();
                onPropClick('balloon', 0);
              }}
            >
              <sphereGeometry args={[0.92, 32, 32]} />
              <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={emissiveFor('balloon')} roughness={0.6} />
            </mesh>
            <RoundedBox args={[0.58, 0.42, 0.58]} radius={0.08} position={[0, -0.68, 0]}>
              <meshStandardMaterial color="#fbbf24" roughness={0.7} />
            </RoundedBox>
            <mesh position={[0, -0.22, 0.28]}>
              <sphereGeometry args={[0.18, 16, 16]} />
              <meshStandardMaterial color="#a78bfa" />
            </mesh>
          </group>
        )}

        {videoId === 'vid_raincloud_rainbow' && (
          <group>
            <mesh
              position={[0, -0.1, -0.6]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId('rainbow_pink');
              }}
              onPointerOut={() => setHoveredId(null)}
              onClick={(e) => {
                e.stopPropagation();
                onPropClick('rainbow_pink', 1);
              }}
            >
              <torusGeometry args={[1.65, 0.16, 16, 48, Math.PI]} />
              <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={emissiveFor('rainbow_pink')} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.1, -0.58]}>
              <torusGeometry args={[1.4, 0.15, 16, 48, Math.PI]} />
              <meshStandardMaterial color="#fbbf24" roughness={0.55} />
            </mesh>
            <mesh
              position={[0, -0.1, -0.56]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId('rainbow_mint');
              }}
              onPointerOut={() => setHoveredId(null)}
              onClick={(e) => {
                e.stopPropagation();
                onPropClick('rainbow_mint', 2);
              }}
            >
              <torusGeometry args={[1.15, 0.15, 16, 48, Math.PI]} />
              <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={emissiveFor('rainbow_mint')} roughness={0.55} />
            </mesh>
            <group
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId('cloud');
              }}
              onPointerOut={() => setHoveredId(null)}
              onClick={(e) => {
                e.stopPropagation();
                onPropClick('cloud', 0);
              }}
            >
              <mesh position={[-0.45, 0.35, 0.25]}>
                <sphereGeometry args={[0.45, 24, 24]} />
                <meshStandardMaterial color="#e2e8f0" emissive="#93c5fd" emissiveIntensity={emissiveFor('cloud')} roughness={0.8} />
              </mesh>
              <mesh position={[0.1, 0.48, 0.25]}>
                <sphereGeometry args={[0.55, 24, 24]} />
                <meshStandardMaterial color="#f8fafc" emissive="#93c5fd" emissiveIntensity={emissiveFor('cloud')} roughness={0.8} />
              </mesh>
            </group>
          </group>
        )}

        {videoId === 'vid_wobbly_tower' && (
          <group>
            <RoundedBox
              args={[1.2, 0.52, 1.2]}
              radius={0.1}
              position={[0, -0.75, 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId('block_base');
              }}
              onPointerOut={() => setHoveredId(null)}
              onClick={(e) => {
                e.stopPropagation();
                onPropClick('block_base', 0);
              }}
            >
              <meshStandardMaterial color="#8b5cf6" emissive="#7c3aed" emissiveIntensity={emissiveFor('block_base')} roughness={0.6} />
            </RoundedBox>
            <RoundedBox args={[0.95, 0.5, 0.95]} radius={0.1} position={[0, -0.2, 0]}>
              <meshStandardMaterial color="#14b8a6" roughness={0.6} />
            </RoundedBox>
            <RoundedBox
              args={[0.75, 0.5, 0.75]}
              radius={0.1}
              position={[0, 0.35, 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId('block_top');
              }}
              onPointerOut={() => setHoveredId(null)}
              onClick={(e) => {
                e.stopPropagation();
                onPropClick('block_top', 1);
              }}
            >
              <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={emissiveFor('block_top')} roughness={0.6} />
            </RoundedBox>
          </group>
        )}

        {videoId === 'vid_berry_train' && (
          <group>
            <RoundedBox
              args={[1.25, 0.72, 0.88]}
              radius={0.12}
              position={[-0.78, 0, 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId('train_left');
              }}
              onPointerOut={() => setHoveredId(null)}
              onClick={(e) => {
                e.stopPropagation();
                onPropClick('train_left', 0);
              }}
            >
              <meshStandardMaterial color="#8b5cf6" emissive="#7c3aed" emissiveIntensity={emissiveFor('train_left')} roughness={0.55} />
            </RoundedBox>
            <RoundedBox
              args={[1.2, 0.68, 0.88]}
              radius={0.12}
              position={[0.78, 0, 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId('train_right');
              }}
              onPointerOut={() => setHoveredId(null)}
              onClick={(e) => {
                e.stopPropagation();
                onPropClick('train_right', 2);
              }}
            >
              <meshStandardMaterial color="#14b8a6" emissive="#0d9488" emissiveIntensity={emissiveFor('train_right')} roughness={0.55} />
            </RoundedBox>
            <mesh
              ref={berryRef}
              position={[0, 0.55, 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId('berry');
              }}
              onPointerOut={() => setHoveredId(null)}
              onClick={(e) => {
                e.stopPropagation();
                onPropClick('berry', 1);
              }}
            >
              <sphereGeometry args={[0.28, 20, 20]} />
              <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={emissiveFor('berry')} roughness={0.45} />
            </mesh>
          </group>
        )}

        {videoId === 'vid_star_lantern' && (
          <group>
            <mesh
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId('lantern');
              }}
              onPointerOut={() => setHoveredId(null)}
              onClick={(e) => {
                e.stopPropagation();
                onPropClick('lantern', 0);
              }}
            >
              <sphereGeometry args={[1.0, 32, 32]} />
              <meshStandardMaterial color="#fcd34d" emissive="#f59e0b" emissiveIntensity={0.3 + emissiveFor('lantern')} roughness={0.45} />
            </mesh>
            <mesh
              rotation={[Math.PI / 3, 0, 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId('ring');
              }}
              onPointerOut={() => setHoveredId(null)}
              onClick={(e) => {
                e.stopPropagation();
                onPropClick('ring', 1);
              }}
            >
              <torusGeometry args={[1.48, 0.08, 16, 48]} />
              <meshStandardMaterial color="#5eead4" emissive="#14b8a6" emissiveIntensity={emissiveFor('ring')} roughness={0.5} />
            </mesh>
          </group>
        )}
      </group>

      {/* Interactive Companion Orb (Sun / Helper / Moon) */}
      <group
        ref={helperRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId('orb_main');
        }}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => {
          e.stopPropagation();
          const targetId =
            videoId === 'vid_sunny_balloon'
              ? 'sun'
              : videoId === 'vid_wobbly_tower'
              ? 'helper'
              : 'orb';
          onPropClick(targetId, 1);
        }}
      >
        <Float speed={1.5} floatIntensity={0.25}>
          <mesh>
            <sphereGeometry args={[0.36, 24, 24]} />
            <meshStandardMaterial
              color={videoId === 'vid_wobbly_tower' ? '#38bdf8' : '#fde047'}
              emissive="#f59e0b"
              emissiveIntensity={hoveredId === 'orb_main' ? 0.65 : 0.25}
              roughness={0.5}
            />
          </mesh>
        </Float>
      </group>

      {/* Floating Star Prop for Sunny Balloon */}
      {videoId === 'vid_sunny_balloon' && (
        <Float speed={1.8} floatIntensity={0.4}>
          <mesh
            position={[-1.65, 0.95, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredId('star');
            }}
            onPointerOut={() => setHoveredId(null)}
            onClick={(e) => {
              e.stopPropagation();
              onPropClick('star', 2);
            }}
          >
            <octahedronGeometry args={[0.32]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={emissiveFor('star')} />
          </mesh>
        </Float>
      )}

      {activeBoostId && <Sparkles count={28} scale={4.6} size={3.8} speed={0.55} color="#fbbf24" />}
      <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 1.95} minPolarAngle={Math.PI / 3.2} />
    </group>
  );
};

export const CalmStep3DVideoTheater: React.FC<Props> = ({
  video,
  isPlaying,
  eyeComfortMode,
  audioEnabled = true,
  compactPreview = false,
  onTogglePlay,
  onReplay,
  onToggleEyeComfort,
  onChildReact,
}) => {
  const [elapsed, setElapsed] = useState(0);
  const [activeBoostId, setActiveBoostId] = useState<string | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [lastReactionNote, setLastReactionNote] = useState('');

  useEffect(() => {
    setElapsed(0);
    setActiveBoostId(null);
    setDiscoveredIds([]);
    setLastReactionNote('');
  }, [video.id]);

  useEffect(() => {
    if (!isPlaying) return;
    const t = window.setInterval(() => {
      setElapsed((e) => (e >= video.durationSec ? 0 : e + 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [isPlaying, video.id, video.durationSec]);

  const interactiveTargets = Array.isArray(video?.interactiveTargets) ? video.interactiveTargets : [];

  const handleInteractiveProp = (propId: string, idx: number, customLabel?: string) => {
    const target = interactiveTargets.find((t) => t.id === propId);
    const label = customLabel || target?.label || 'Tapped 3D Prop';
    const note = target?.rewardMessage || `Nice interactive reaction: ${label}!`;

    playSoftHarmonic(idx, audioEnabled);
    setActiveBoostId(propId);
    setLastReactionNote(note);
    if (target && !discoveredIds.includes(propId)) {
      setDiscoveredIds((prev) => [...prev, propId]);
    }
    onChildReact?.(`3D Interaction: ${label}`);
    window.setTimeout(() => setActiveBoostId(null), 1100);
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
        aria-label={`Interactive 3D Story Video: ${video.title}`}
        className={`relative w-full ${compactPreview ? 'h-48' : 'h-72 sm:h-88'} rounded-3xl overflow-hidden border-2 border-lavender-200 dark:border-slate-700 shadow-sm`}
      >
        <VideoWebGLErrorBoundary fallback={fallbackBox}>
          <Canvas camera={{ position: [0, 0.65, 5.7], fov: 44 }} dpr={[1, 1.5]}>
            <StoryClipScene3D
              videoId={video.id}
              isPlaying={isPlaying}
              activeBoostId={activeBoostId}
              discoveredIds={discoveredIds}
              eyeComfortMode={eyeComfortMode}
              onPropClick={handleInteractiveProp}
            />
          </Canvas>
        </VideoWebGLErrorBoundary>

        {eyeComfortMode && <div className="pointer-events-none absolute inset-0 bg-amber-100/20 mix-blend-multiply" />}

        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <span className="px-3 py-1 rounded-full bg-white/95 dark:bg-slate-800/95 text-xs font-extrabold text-slate-800 dark:text-slate-100 border border-lavender-200">
            3D Story &bull; {video.title}
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50/95 text-emerald-800 text-[11px] font-bold border border-emerald-200">
            <Eye className="w-3.5 h-3.5" />
            {eyeComfortMode ? 'Eye-Comfort Shield On' : 'Standard'}
          </span>
        </div>

        <div className="absolute bottom-0 inset-x-0 bg-white/90 dark:bg-slate-900/90 px-4 py-2 flex items-center gap-3 pointer-events-none">
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
            {elapsed}s / {video.durationSec}s
          </span>
          <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-calmteal-500 transition-all" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="text-[11px] font-bold text-lavender-700 dark:text-lavender-300">
            Drag to look &bull; Tap 3D objects ({discoveredIds.length}/{interactiveTargets.length})
          </span>
        </div>
      </div>

      {!compactPreview && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border-2 border-lavender-200 dark:border-slate-700 p-4 space-y-4">
          {/* Interactive 3D Discovery Buttons (Synced with clicking inside the 3D scene!) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <Hand className="w-3.5 h-3.5 text-lavender-600" />
                Touch Objects Inside 3D Video or Tap Below to Play:
              </span>
              <span className="text-calmteal-700 dark:text-calmteal-300">
                {discoveredIds.length} / {interactiveTargets.length} Explored!
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {interactiveTargets.map((target, idx) => {
                const found = discoveredIds.includes(target.id);
                return (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => handleInteractiveProp(target.id, idx)}
                    className={`py-3 px-4 rounded-2xl border-2 font-child font-extrabold text-sm flex items-center justify-center gap-2 transition ${
                      found
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                        : 'bg-lavender-50 dark:bg-slate-900 border-lavender-200 dark:border-slate-700 hover:border-lavender-400'
                    }`}
                  >
                    <span>{target.label}</span>
                    {found && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <div>
              <p className="font-child text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {video.narrationText}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{video.promptQuestion}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onTogglePlay && (
                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lavender-600 text-white text-xs font-bold hover:bg-lavender-700"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? 'Pause Clip' : 'Play Clip'}
                </button>
              )}
              {onReplay && (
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
              )}
              {onToggleEyeComfort && (
                <button
                  type="button"
                  onClick={onToggleEyeComfort}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {eyeComfortMode ? 'Warm Tint On' : 'Enable Warm Tint'}
                </button>
              )}
            </div>
          </div>

          {/* Child Feeling Reaction Pad */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Happy / Smile', emoji: '😊', style: 'bg-emerald-50 border-emerald-300 text-emerald-900' },
              { label: 'Surprised / Ooh!', emoji: '😮', style: 'bg-amber-50 border-amber-300 text-amber-900' },
              { label: 'Calm & Cozy', emoji: '😌', style: 'bg-calmteal-50 border-calmteal-300 text-calmteal-900' },
              { label: 'Need Help / Pause', emoji: '🤝', style: 'bg-lavender-50 border-lavender-300 text-lavender-900' },
            ].map((btn, i) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => handleInteractiveProp('feeling_pad', i, btn.label)}
                className={`min-h-[68px] px-3 py-3 rounded-2xl border-2 font-child font-extrabold text-sm flex items-center justify-center gap-2 hover:opacity-90 ${btn.style}`}
              >
                <span className="text-xl">{btn.emoji}</span>
                <span>{btn.label}</span>
              </button>
            ))}
          </div>

          {lastReactionNote && (
            <div className="text-center text-sm font-bold text-calmteal-700 dark:text-calmteal-300">
              {lastReactionNote}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
