import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import type { AdaptationMode, CalmStepSceneType } from '../data/calmstepActivities';

interface StageProps {
  sceneType: CalmStepSceneType;
  adaptationMode: AdaptationMode;
  reaction: string | null;
  resetSecondsLeft: number;
  reducedMotion?: boolean;
}

/** Gentle error boundary so environments without WebGL seamlessly render an interactive 3D-styled fallback */
class WebGLErrorBoundary extends React.Component<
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

const GentleCameraRig: React.FC<{ zoomActive: boolean }> = ({ zoomActive }) => {
  useFrame(({ camera }) => {
    const targetZ = zoomActive ? 4.8 : 6.1;
    const targetY = zoomActive ? 0.55 : 0.7;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.04);
    camera.lookAt(0, 0.2, 0);
  });
  return null;
};

const CalmResetSanctuary3D: React.FC<{ secondsLeft: number }> = ({ secondsLeft }) => {
  const sphereRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // Smooth 4-second inhale/exhale cycle
    const breath = 1 + Math.sin(t * 1.1) * 0.22;
    if (sphereRef.current) {
      sphereRef.current.scale.setScalar(breath);
      sphereRef.current.position.y = Math.sin(t * 0.7) * 0.12;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.2;
      ringRef.current.scale.setScalar(1.05 + Math.cos(t * 1.1) * 0.12);
    }
  });

  return (
    <group>
      <mesh ref={sphereRef} position={[0, 0.3, 0]}>
        <sphereGeometry args={[1.15, 32, 32]} />
        <meshStandardMaterial color="#5eead4" emissive="#14b8a6" emissiveIntensity={0.35} roughness={0.25} />
      </mesh>
      <mesh ref={ringRef} position={[0, 0.3, -0.1]}>
        <torusGeometry args={[1.65, 0.07, 16, 48]} />
        <meshStandardMaterial color="#c4b5fd" emissive="#8b5cf6" emissiveIntensity={0.25} />
      </mesh>
      <Sparkles count={18} scale={5} size={3} speed={0.25} color="#a78bfa" />
      {/* Gentle floating pastel lantern orbs */}
      <mesh position={[-2.1, 1.1, -0.8]}>
        <sphereGeometry args={[0.25, 20, 20]} />
        <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[2.1, 0.9, -0.6]}>
        <sphereGeometry args={[0.22, 20, 20]} />
        <meshStandardMaterial color="#fbcfe8" emissive="#ec4899" emissiveIntensity={0.2} />
      </mesh>
      <pointLight position={[0, 1.5, 2]} intensity={0.9} color="#ccfbf1" />
      <mesh position={[0, -1.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.8, 32]} />
        <meshStandardMaterial color={secondsLeft > 0 ? '#eef2ff' : '#f0fdfa'} />
      </mesh>
    </group>
  );
};

const SceneProps3D: React.FC<{
  sceneType: CalmStepSceneType;
  reaction: string | null;
  cueActive: boolean;
}> = ({ sceneType, reaction, cueActive }) => {
  const mainGroup = useRef<THREE.Group>(null);
  const propRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Mesh>(null);
  const doorRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const celebrating = Boolean(reaction);

    if (mainGroup.current) {
      if (celebrating) {
        mainGroup.current.position.y = Math.abs(Math.sin(t * 6)) * 0.32;
        mainGroup.current.rotation.y = Math.sin(t * 4) * 0.25;
      } else {
        mainGroup.current.position.y = Math.sin(t * 1.4) * 0.06;
        mainGroup.current.rotation.y = THREE.MathUtils.lerp(mainGroup.current.rotation.y, 0, 0.08);
      }
    }

    if (propRef.current) {
      if (sceneType === 'wobble_tower' && !celebrating) {
        propRef.current.rotation.z = Math.sin(t * 4.5) * 0.09;
      } else if (sceneType === 'magic_bubble') {
        const targetS = celebrating ? 1.55 : 1 + Math.sin(t * 1.6) * 0.06;
        propRef.current.scale.setScalar(THREE.MathUtils.lerp(propRef.current.scale.x, targetS, 0.08));
      } else if (sceneType === 'beat_ball') {
        propRef.current.position.x = celebrating ? Math.sin(t * 5) * 1.5 : Math.sin(t * 1.2) * 0.4;
      } else if (sceneType === 'train_lineup') {
        propRef.current.position.x = celebrating ? ((t * 1.8) % 3) - 1.5 : 0;
      } else {
        propRef.current.rotation.z = THREE.MathUtils.lerp(propRef.current.rotation.z, 0, 0.1);
      }
    }

    if (lidRef.current) {
      const targetRot = celebrating ? -1.1 : 0;
      lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, targetRot, 0.1);
    }

    if (doorRef.current) {
      const targetDoorRot = celebrating ? -1.25 : 0;
      doorRef.current.rotation.y = THREE.MathUtils.lerp(doorRef.current.rotation.y, targetDoorRot, 0.1);
    }
  });

  const bgDim = cueActive ? 0.35 : 1.0;

  return (
    <group>
      {/* Calm Therapy Floor Platform */}
      <mesh position={[0, -1.25, 0]} receiveShadow>
        <cylinderGeometry args={[3.4, 3.6, 0.25, 48]} />
        <meshStandardMaterial color={cueActive ? '#cbd5e1' : '#e0e7ff'} opacity={bgDim} transparent={cueActive} />
      </mesh>

      {/* Primary Interactive Character / Prop Stage */}
      <group ref={mainGroup} position={[0, 0, 0]}>
        {(sceneType === 'weather_cloud' || sceneType === 'grumpy_dragon') && (
          <group>
            {/* Cloud or Cozy Dragon Body */}
            <mesh position={[-0.6, 0.5, 0]}>
              <sphereGeometry args={[0.55, 24, 24]} />
              <meshStandardMaterial color={reaction ? '#fde047' : sceneType === 'grumpy_dragon' ? '#4ade80' : '#93c5fd'} />
            </mesh>
            <mesh position={[0, 0.7, 0]}>
              <sphereGeometry args={[0.68, 24, 24]} />
              <meshStandardMaterial color={reaction ? '#facc15' : sceneType === 'grumpy_dragon' ? '#22c55e' : '#bfdbfe'} />
            </mesh>
            <mesh position={[0.6, 0.5, 0]}>
              <sphereGeometry args={[0.52, 24, 24]} />
              <meshStandardMaterial color={reaction ? '#fde047' : sceneType === 'grumpy_dragon' ? '#4ade80' : '#93c5fd'} />
            </mesh>
            {/* Friendly Eyes */}
            <mesh position={[-0.22, 0.72, 0.58]}>
              <sphereGeometry args={[0.09, 16, 16]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0.22, 0.72, 0.58]}>
              <sphereGeometry args={[0.09, 16, 16]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          </group>
        )}

        {(sceneType === 'wobble_tower' || sceneType === 'oops_spill' || sceneType === 'high_five_stamp') && (
          <group ref={propRef}>
            <RoundedBox args={[1.2, 0.55, 1.2]} radius={0.1} position={[0, -0.8, 0]}>
              <meshStandardMaterial color="#8b5cf6" />
            </RoundedBox>
            <RoundedBox args={[0.95, 0.55, 0.95]} radius={0.1} position={[0, -0.22, 0]}>
              <meshStandardMaterial color="#14b8a6" />
            </RoundedBox>
            <RoundedBox args={[0.7, 0.55, 0.7]} radius={0.1} position={[0, 0.36, 0]}>
              <meshStandardMaterial color="#fbbf24" emissive={cueActive ? '#f59e0b' : '#000000'} emissiveIntensity={cueActive ? 0.35 : 0} />
            </RoundedBox>
          </group>
        )}

        {(sceneType === 'surprise_box' || sceneType === 'mystery_bag' || sceneType === 'help_cape' || sceneType === 'treasure_animals') && (
          <group>
            <RoundedBox args={[1.45, 1.15, 1.45]} radius={0.12} position={[0, -0.45, 0]}>
              <meshStandardMaterial color="#a78bfa" />
            </RoundedBox>
            <mesh ref={lidRef} position={[0, 0.22, -0.7]}>
              <boxGeometry args={[1.55, 0.22, 1.55]} />
              <meshStandardMaterial color="#f59e0b" />
            </mesh>
            <mesh position={[0, 0.75, 0]}>
              <octahedronGeometry args={[0.35]} />
              <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={cueActive || reaction ? 0.5 : 0.15} />
            </mesh>
          </group>
        )}

        {sceneType === 'magic_bubble' && (
          <group ref={propRef} position={[0, 0.2, 0]}>
            <mesh>
              <sphereGeometry args={[0.95, 32, 32]} />
              <meshStandardMaterial color="#7dd3fc" transparent opacity={0.72} roughness={0.1} metalness={0.1} />
            </mesh>
            <mesh position={[-0.3, 0.35, 0.75]}>
              <sphereGeometry args={[0.14, 16, 16]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>
        )}

        {(sceneType === 'secret_door' || sceneType === 'playground_group') && (
          <group position={[0, -0.2, 0]}>
            <RoundedBox args={[1.6, 2.0, 0.2]} radius={0.08} position={[0, 0, -0.25]}>
              <meshStandardMaterial color="#c4b5fd" />
            </RoundedBox>
            <mesh ref={doorRef} position={[-0.65, 0, 0]}>
              <boxGeometry args={[1.25, 1.75, 0.14]} />
              <meshStandardMaterial color="#7c3aed" />
            </mesh>
            <mesh position={[0.25, 0, 0.12]}>
              <sphereGeometry args={[0.12, 16, 16]} />
              <meshStandardMaterial color="#fbbf24" />
            </mesh>
          </group>
        )}

        {(sceneType === 'traffic_light' || sceneType === 'library_playground') && (
          <group position={[0, 0.1, 0]}>
            <RoundedBox args={[0.85, 2.1, 0.6]} radius={0.12}>
              <meshStandardMaterial color="#334155" />
            </RoundedBox>
            <mesh position={[0, 0.6, 0.32]}>
              <sphereGeometry args={[0.22, 20, 20]} />
              <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.32]}>
              <sphereGeometry args={[0.22, 20, 20]} />
              <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.2} />
            </mesh>
            <mesh position={[0, -0.6, 0.32]}>
              <sphereGeometry args={[0.24, 20, 20]} />
              <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={reaction || cueActive ? 0.9 : 0.5} />
            </mesh>
          </group>
        )}

        {(sceneType === 'train_lineup' || sceneType === 'beat_ball' || sceneType === 'hula_ring' || sceneType === 'snack_plate') && (
          <group ref={propRef}>
            {/* Left & Right Buddy Spheres */}
            <mesh position={[-1.4, -0.45, 0]}>
              <sphereGeometry args={[0.55, 24, 24]} />
              <meshStandardMaterial color="#8b5cf6" />
            </mesh>
            <mesh position={[1.4, -0.45, 0]}>
              <sphereGeometry args={[0.55, 24, 24]} />
              <meshStandardMaterial color="#14b8a6" />
            </mesh>
            {/* Center Ball / Ring / Plate */}
            <mesh position={[0, -0.55, 0.25]}>
              {sceneType === 'hula_ring' ? (
                <torusGeometry args={[0.95, 0.09, 16, 40]} />
              ) : (
                <sphereGeometry args={[0.42, 24, 24]} />
              )}
              <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={cueActive || reaction ? 0.55 : 0.2} />
            </mesh>
          </group>
        )}

        {(sceneType === 'monster_face' ||
          sceneType === 'giggle_buddy' ||
          sceneType === 'voice_animals' ||
          sceneType === 'emotion_mirror' ||
          sceneType === 'silly_offer' ||
          sceneType === 'robot_combo') && (
          <group>
            {/* Playful Rounded 3D Character Head & Body */}
            <RoundedBox args={[1.35, 1.35, 1.1]} radius={0.38} position={[0, 0.15, 0]}>
              <meshStandardMaterial
                color={sceneType === 'monster_face' ? '#a78bfa' : sceneType === 'robot_combo' ? '#38bdf8' : '#2dd4bf'}
                emissive={cueActive ? '#8b5cf6' : '#000000'}
                emissiveIntensity={cueActive ? 0.2 : 0}
              />
            </RoundedBox>
            {/* Expressive Eyes */}
            <mesh position={[-0.28, 0.35, 0.54]}>
              <sphereGeometry args={[0.14, 16, 16]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0.28, 0.35, 0.54]}>
              <sphereGeometry args={[0.14, 16, 16]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.28, 0.35, 0.65]}>
              <sphereGeometry args={[0.07, 16, 16]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0.28, 0.35, 0.65]}>
              <sphereGeometry args={[0.07, 16, 16]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            {/* Smile */}
            <mesh position={[0, -0.05, 0.56]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.26, 0.055, 12, 24, Math.PI]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            {/* Goofy Ears / Antenna */}
            <mesh position={[-0.78, 0.5, 0]}>
              <sphereGeometry args={[0.22, 16, 16]} />
              <meshStandardMaterial color="#f472b6" />
            </mesh>
            <mesh position={[0.78, 0.5, 0]}>
              <sphereGeometry args={[0.22, 16, 16]} />
              <meshStandardMaterial color="#f472b6" />
            </mesh>
          </group>
        )}
      </group>

      {cueActive && (
        <Float speed={1.5} floatIntensity={0.4}>
          <mesh position={[0, 1.55, 0]}>
            <octahedronGeometry args={[0.22]} />
            <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={0.75} />
          </mesh>
        </Float>
      )}

      {reaction && <Sparkles count={24} scale={4.2} size={3.6} speed={0.5} color="#fbbf24" />}
    </group>
  );
};

export const CalmStepStage3D: React.FC<StageProps> = ({
  sceneType,
  adaptationMode,
  reaction,
  resetSecondsLeft,
  reducedMotion = false,
}) => {
  const isReset = adaptationMode === 'calm_reset';
  const cueActive = adaptationMode === 'visual_cue_zoom';

  const fallbackUI = (
    <div className="w-full h-72 sm:h-80 rounded-3xl bg-gradient-to-b from-sky-100 via-lavender-50 to-calmteal-50 border-2 border-lavender-200 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-lavender-400 to-calmteal-400 animate-pulse flex items-center justify-center text-white font-extrabold text-xl shadow-md">
        {isReset ? `${resetSecondsLeft}s` : '3D'}
      </div>
      <p className="mt-3 text-sm font-bold text-slate-700">
        {isReset ? 'Calm Breathing Sanctuary' : `Interactive Scene: ${sceneType.replace(/_/g, ' ')}`}
      </p>
    </div>
  );

  return (
    <div className="relative w-full h-72 sm:h-80 rounded-3xl overflow-hidden border-2 border-lavender-200 dark:border-slate-700 bg-gradient-to-b from-sky-100 via-lavender-50 to-teal-50 dark:from-slate-900 dark:to-slate-800 shadow-inner">
      <WebGLErrorBoundary fallback={fallbackUI}>
        <Canvas camera={{ position: [0, 0.7, 6.1], fov: 44 }} dpr={[1, 1.5]}>
          <color attach="background" args={[isReset ? '#0f172a' : cueActive ? '#eef2ff' : '#f0f9ff']} />
          <ambientLight intensity={cueActive ? 0.55 : 0.85} />
          <directionalLight position={[4, 6, 4]} intensity={1.1} />
          <pointLight position={[-3, 2, 3]} intensity={0.5} color="#c4b5fd" />
          <GentleCameraRig zoomActive={cueActive && !reducedMotion} />
          {isReset ? (
            <CalmResetSanctuary3D secondsLeft={resetSecondsLeft} />
          ) : (
            <SceneProps3D sceneType={sceneType} reaction={reaction} cueActive={cueActive} />
          )}
        </Canvas>
      </WebGLErrorBoundary>

      {/* Non-distracting status pill */}
      <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
        <span className="px-3 py-1 rounded-full bg-white/90 dark:bg-slate-800/90 text-xs font-bold text-slate-800 dark:text-slate-100 border border-lavender-200 dark:border-slate-700">
          {isReset
            ? `Calm Reset Sanctuary • ${resetSecondsLeft}s`
            : cueActive
            ? 'Visual Cue + Declutter Zoom'
            : adaptationMode === 'simplified'
            ? 'Simplified Mode (2 Choices)'
            : 'Interactive 3D Stage'}
        </span>
      </div>
    </div>
  );
};
