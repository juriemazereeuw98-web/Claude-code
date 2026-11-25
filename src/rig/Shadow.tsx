import { useMemo } from 'react';
import * as THREE from 'three';
import { P } from '../palette';

export type ShadowPose = {
  /** arm angles in silhouette space: 0 = down, PI = up. "screenL" is the left side of the silhouette image */
  armA: number; armB: number; waveA?: number; waveB?: number; legSpread?: number; headTilt?: number;
  /** extra height multiplier for the body (lanky shadow) */
  lanky?: number; giant?: boolean; bodyShape?: 'kid' | 'adult';
};
type Props = {
  pose: ShadowPose; position?: [number, number, number];
  /** direction on ground (radians around Y) the shadow extends; 0 = away from camera (-z) */
  dir?: number; length?: number; width?: number;
  /** 0 lying on ground, 1 fully standing */
  stand?: number; eyes?: number; eyeOpen?: number; rim?: number; opacity?: number; softness?: number; color?: string;
};

const W = 512, H = 1024;

const drawSil = (c: CanvasRenderingContext2D, p: ShadowPose) => {
  const cx = W / 2, foot = H - 30, kid = p.bodyShape !== 'adult';
  const legH = 300, torsoH = 300, headS = 190;
  const hip = foot - legH, sh = hip - torsoH + 40, headY = hip - torsoH - headS + 10;
  c.beginPath();
  const spread = p.legSpread ?? 0;
  (c as any).roundRect(cx - 80 - spread, hip - 10, 70, legH + 10, 20);
  (c as any).roundRect(cx + 10 + spread, hip - 10, 70, legH + 10, 20);
  (c as any).roundRect(cx - 105, hip - torsoH, 210, torsoH + 20, 30);
  c.save(); c.translate(cx, headY + headS / 2); c.rotate(p.headTilt ?? 0);
  (c as any).roundRect(-headS / 2 - (kid ? 12 : 0), -headS / 2, headS + (kid ? 24 : 0), headS + (kid ? 20 : 0), kid ? 40 : 26);
  c.restore();
  c.fill();
  const arm = (side: number, a: number) => {
    c.save(); c.translate(cx + side * 120, sh); c.rotate(-side * a);
    c.beginPath(); (c as any).roundRect(-36, -20, 72, 300, 34); c.fill();
    c.beginPath(); c.ellipse(0, 295, 46, 42, 0, 0, 7); c.fill(); c.restore();
  };
  arm(-1, p.armA + (p.waveA ?? 0)); arm(1, p.armB + (p.waveB ?? 0));
  return { headY, headS };
};

export const Shadow = ({ pose, position = [0, 0, 0], dir = 0, length = 1.2, width = 1.0, stand = 0, eyes = 0, eyeOpen = 1, rim = 0, opacity = 0.62, softness = 10, color = '#140a24' }: Props) => {
  const { canvas, tex, geo, tmp } = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
    const geo = new THREE.PlaneGeometry(1, 2); geo.translate(0, 1, 0);
    return { canvas, tex, geo, tmp };
  }, []);
  const c = canvas.getContext('2d')!, t = tmp.getContext('2d')!;
  c.clearRect(0, 0, W, H); t.clearRect(0, 0, W, H);
  t.fillStyle = '#000'; const { headY, headS } = drawSil(t, pose);
  // darker at the feet: gradient through silhouette alpha
  t.globalCompositeOperation = 'source-in';
  const g = t.createLinearGradient(0, H, 0, 0);
  const op = opacity + stand * (1 - opacity);
  g.addColorStop(0, `rgba(0,0,0,${Math.min(1, op + 0.25)})`); g.addColorStop(0.35, `rgba(0,0,0,${op})`); g.addColorStop(1, `rgba(0,0,0,${op * (0.75 + stand * 0.25)})`);
  t.fillStyle = g; t.fillRect(0, 0, W, H); t.globalCompositeOperation = 'source-over';
  if (rim > 0) { c.filter = `blur(${18}px)`; c.globalAlpha = rim; c.drawImage(tmp, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = P.violet; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
  c.filter = `blur(${softness * (1 - stand * 0.7)}px)`; c.drawImage(tmp, 0, 0); c.filter = 'none';
  // tint
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = color; c.globalAlpha = 0.9; c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  if (eyes > 0) {
    c.save(); c.globalAlpha = eyes; c.shadowColor = '#e8f0ff'; c.shadowBlur = 24; c.fillStyle = '#ffffff';
    for (const ex of [-44, 44]) { c.beginPath(); c.ellipse(W / 2 + ex, headY + headS * 0.48, 22, Math.max(2, 30 * eyeOpen), 0, 0, 7); c.fill(); }
    c.restore();
  }
  tex.needsUpdate = true;
  const rx = -Math.PI / 2 * (1 - stand);
  return (
    <group position={[position[0], position[1] + 0.012, position[2]]} rotation={[0, dir, 0]}>
      <group rotation={[rx, 0, 0]} scale={[width, length, 1]}>
        <mesh geometry={geo} renderOrder={2}>
          <meshBasicMaterial map={tex} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      </group>
    </group>
  );
};
