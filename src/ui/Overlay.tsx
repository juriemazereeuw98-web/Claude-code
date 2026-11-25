import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import { useMemo } from 'react';

/** Film grain (fresh per frame) + optional night vignette. */
export const Grain = ({ amount = 0.07 }: { amount?: number }) => {
  const f = useCurrentFrame();
  const url = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 270; const x = c.getContext('2d')!; const d = x.createImageData(270, 270);
    for (let i = 0; i < d.data.length; i += 4) { const v = random(`g${f}-${i}`) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); return c.toDataURL();
  }, [f]);
  return <AbsoluteFill style={{ backgroundImage: `url(${url})`, backgroundSize: '270px 270px', opacity: amount, mixBlendMode: 'overlay', imageRendering: 'pixelated', pointerEvents: 'none' }} />;
};
export const Vignette = ({ s = 0.75 }: { s?: number }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 45%, rgba(3,4,14,${s}) 100%)`, pointerEvents: 'none' }} />
);

export const SAFE = { top: 220, bottom: 420, right: 120, left: 60 };
export const FONT = '"Inter", "DejaVu Sans", sans-serif';

export const Outlined = ({ text, color, size, style }: { text: string; color: string; size: number; style?: React.CSSProperties }) => (
  <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color, letterSpacing: -0.5, lineHeight: 1.05, WebkitTextStroke: `${Math.round(size * 0.16)}px #120a1e`, paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(10,6,20,0.55)', ...style }}>{text}</span>
);

/** Headline for 0..3s */
export const Headline = () => {
  const f = useCurrentFrame();
  const out = Math.min(1, Math.max(0, (f - 80) / 10));
  return (
    <AbsoluteFill style={{ paddingTop: SAFE.top + 10, paddingLeft: SAFE.left, paddingRight: SAFE.right, alignItems: 'center', opacity: 1 - out }}>
      <div style={{ textAlign: 'center', transform: `rotate(-2deg) scale(${1 + Math.sin(f / 9) * 0.012})` }}>
        <Outlined text="NEVER" color="#ff4b5c" size={150} /><br />
        <Outlined text="let it wave first" color="#ffffff" size={96} />
      </div>
    </AbsoluteFill>
  );
};
