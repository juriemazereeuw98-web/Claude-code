import { useMemo } from 'react';
import * as THREE from 'three';

export type Mouth = 'smile' | 'flat' | 'o' | 'open' | 'frown' | 'grin' | 'shh';
export type FaceState = { mouth: Mouth; blink: number; brow: number; /* -1 angry .. 0 .. 1 worried */ look?: [number, number]; whiteEyes?: boolean; };

/** Draws a toy-style face onto a canvas texture. Re-drawn whenever state changes. */
export const useFaceTexture = (s: FaceState, skin: string) => {
  const { canvas, tex } = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return { canvas, tex };
  }, []);
  const c = canvas.getContext('2d')!;
  c.fillStyle = skin; c.fillRect(0, 0, 256, 256);
  // cheeks
  c.fillStyle = 'rgba(255,120,110,0.28)';
  c.beginPath(); c.ellipse(52, 160, 22, 14, 0, 0, 7); c.ellipse(204, 160, 22, 14, 0, 0, 7); c.fill();
  const [lx, ly] = s.look ?? [0, 0];
  for (const ex of [88, 168]) {
    const open = 1 - s.blink;
    c.save(); c.translate(ex + lx * 8, 118 + ly * 6);
    if (s.whiteEyes) {
      c.shadowColor = '#fff'; c.shadowBlur = 14; c.fillStyle = '#fff';
      c.beginPath(); c.ellipse(0, 0, 17, Math.max(1.5, 22 * open), 0, 0, 7); c.fill();
    } else if (open < 0.2) {
      c.strokeStyle = '#1b1420'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(0, 6, 14, 0); c.stroke();
    } else {
      c.fillStyle = '#1b1420'; c.beginPath(); c.ellipse(0, 0, 14, 20 * open, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(5, -7 * open, 5, 5 * open, 0, 0, 7); c.fill();
    }
    c.restore();
    // brows
    const dir = ex < 128 ? 1 : -1;
    c.save(); c.translate(ex, 82 - Math.abs(s.brow) * 4); c.rotate(dir * s.brow * 0.35);
    c.fillStyle = '#2a1e24'; c.beginPath(); (c as any).roundRect(-18, -4, 36, 8, 4); c.fill(); c.restore();
  }
  c.save(); c.translate(128, 190); c.fillStyle = '#5a1f2b'; c.strokeStyle = '#5a1f2b'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath();
  switch (s.mouth) {
    case 'smile': c.moveTo(-22, -4); c.quadraticCurveTo(0, 16, 22, -4); c.stroke(); break;
    case 'grin': c.moveTo(-26, -6); c.quadraticCurveTo(0, 26, 26, -6); c.closePath(); c.fill(); break;
    case 'flat': c.moveTo(-18, 0); c.lineTo(18, 0); c.stroke(); break;
    case 'frown': c.moveTo(-18, 8); c.quadraticCurveTo(0, -8, 18, 8); c.stroke(); break;
    case 'o': c.ellipse(0, 2, 9, 12, 0, 0, 7); c.fill(); break;
    case 'open': c.ellipse(0, 2, 16, 13, 0, 0, 7); c.fill(); c.fillStyle = '#e0707a'; c.beginPath(); c.ellipse(0, 9, 9, 5, 0, 0, 7); c.fill(); break;
    case 'shh': c.ellipse(0, 2, 7, 6, 0, 0, 7); c.fill(); break;
  }
  c.restore();
  tex.needsUpdate = true;
  return tex;
};
