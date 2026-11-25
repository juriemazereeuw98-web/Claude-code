import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { Grain, Vignette } from './ui/Overlay';

export const Cam = ({ pos, look, fov = 40, roll = 0 }: { pos: [number, number, number]; look: [number, number, number]; fov?: number; roll?: number }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera; c.position.set(...pos); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(...look); c.fov = fov; c.near = 0.1; c.far = 300; c.updateProjectionMatrix();
  });
  return null;
};

export const Scene = ({ children, bg, night = false, overlay, grain = 0.06 }: { children: React.ReactNode; bg: string; night?: boolean; overlay?: React.ReactNode; grain?: number }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{ antialias: true, preserveDrawingBuffer: true }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = night ? 1.0 : 1.05; }}>
        <color attach="background" args={[bg]} />
        {night && <fog attach="fog" args={[bg, 14, 40]} />}
        {children}
      </ThreeCanvas>
      {night && <Vignette />}
      <Grain amount={grain} />
      {overlay}
    </AbsoluteFill>
  );
};
