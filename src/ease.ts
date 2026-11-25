export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const inOut = (t: number) => { t = clamp(t); return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2; };
export const outBack = (t: number, s = 1.7) => { t = clamp(t) - 1; return 1 + (s+1)*t*t*t + s*t*t; };
export const anticip = (t: number, s = 1.4) => { t = clamp(t); return t*t*((s+1)*t - s); };
export const seg = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** blink: returns eyelid closure 0..1 for a natural blink every ~3.3s, offset per character */
export const blink = (f: number, off = 0) => { const p = (f + off) % 100; return p < 3 ? Math.sin(p/3*Math.PI) : 0; };
export const breathe = (f: number, off = 0) => Math.sin((f + off) / 30 * Math.PI * 0.55);
