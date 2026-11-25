import { useMemo } from 'react';
import * as THREE from 'three';
import { P } from '../palette';

const radial = (inner: string, outer: string, size = 256) => {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d')!;
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); g.addColorStop(0, inner); g.addColorStop(1, outer);
  x.fillStyle = g; x.fillRect(0, 0, size, size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const useRadial = (a: string, b: string) => useMemo(() => radial(a, b), [a, b]);

/** Camera-facing additive glow, stands in for bloom on bright lamps */
export const Glow = ({ position, size = 1.5, color = P.sodium, intensity = 1, order = 5 }: { position: [number, number, number]; size?: number; color?: string; intensity?: number; order?: number }) => {
  const tex = useRadial('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  return <sprite position={position} scale={[size, size, 1]} renderOrder={order}><spriteMaterial map={tex} color={color} transparent opacity={intensity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>;
};

export const Ground = ({ night, size = 80 }: { night: boolean; size?: number }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[size, size]} /><meshStandardMaterial color={night ? '#2a2f4a' : P.road} roughness={0.95} /></mesh>
    {/* pavement tiles for texture */}
    {Array.from({ length: 14 }).map((_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -i * 1.6 + 6]}><planeGeometry args={[size, 0.04]} /><meshBasicMaterial color={night ? '#1d2138' : '#b5a392'} /></mesh>
    ))}
  </group>
);

/** Pool of sodium light on the ground. on: 0..1 */
export const LampPool = ({ position, on = 1, r = 2.6 }: { position: [number, number, number]; on?: number; r?: number }) => {
  const tex = useRadial('rgba(255,170,70,0.85)', 'rgba(255,140,40,0)');
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[position[0], 0.006, position[2]]} renderOrder={1}><planeGeometry args={[r * 2, r * 2]} /><meshBasicMaterial map={tex} transparent opacity={on} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>;
};

export const Streetlight = ({ position, on = 1, rotY = 0, light = true }: { position: [number, number, number]; on?: number; rotY?: number; light?: boolean }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 2.4, 0]} castShadow><boxGeometry args={[0.14, 4.8, 0.14]} /><meshStandardMaterial color="#2c2f3c" roughness={0.5} metalness={0.4} /></mesh>
    <mesh position={[0, 0.15, 0]}><boxGeometry args={[0.34, 0.3, 0.34]} /><meshStandardMaterial color="#2c2f3c" /></mesh>
    <mesh position={[0.45, 4.78, 0]}><boxGeometry args={[0.9, 0.1, 0.12]} /><meshStandardMaterial color="#2c2f3c" /></mesh>
    <mesh position={[0.85, 4.62, 0]}><boxGeometry args={[0.5, 0.22, 0.4]} /><meshStandardMaterial color="#3a3e4f" /></mesh>
    <mesh position={[0.85, 4.48, 0]}><boxGeometry args={[0.38, 0.08, 0.3]} /><meshStandardMaterial color={on > 0.05 ? '#fff1cc' : '#8a8577'} emissive={P.sodium} emissiveIntensity={on * 3} toneMapped={false} /></mesh>
    {on > 0.02 && <Glow position={[0.85, 4.4, 0]} size={2.6} intensity={on * 0.85} />}
    {on > 0.02 && <Glow position={[0.85, 4.4, 0]} size={0.8} color="#fff4d6" intensity={on} />}
    {light && on > 0.02 && <pointLight position={[0.85, 4.2, 0]} intensity={on * 30} distance={12} decay={1.6} color={P.sodium} />}
    {on > 0.02 && <LampPool position={[0.85, 0, 0]} on={on} />}
  </group>
);

export const House = ({ position, color, roof = P.coral, w = 3, h = 3.2, d = 3, rotY = 0, tilt = 0, lit = 0, night = false, door = 0 }: { position: [number, number, number]; color: string; roof?: string; w?: number; h?: number; d?: number; rotY?: number; tilt?: number; lit?: number; night?: boolean; door?: number }) => {
  const shade = night ? 0.35 : 1;
  const c = new THREE.Color(color).multiplyScalar(shade), r = new THREE.Color(roof).multiplyScalar(shade);
  return (
    <group position={position} rotation={[0, rotY, tilt]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>
      <mesh position={[0, h + 0.55, 0]} rotation={[0, 0, Math.PI / 4]} castShadow><boxGeometry args={[w * 0.74, w * 0.74, d + 0.3]} /><meshStandardMaterial color={r} roughness={0.85} /></mesh>
      {[-w * 0.26, w * 0.26].map((x) => (
        <mesh key={x} position={[x, h * 0.68, d / 2 + 0.01]}><planeGeometry args={[0.62, 0.7]} /><meshStandardMaterial color={lit ? '#ffd58a' : night ? '#1a2040' : '#bfe6ff'} emissive={lit ? '#ffb347' : '#000'} emissiveIntensity={lit * 1.5} toneMapped={!lit} /></mesh>
      ))}
      {/* door, opens around hinge */}
      <group position={[-0.35, 0.65, d / 2 + 0.02]} rotation={[0, -door * 1.6, 0]}>
        <mesh position={[0.35, 0, 0]}><boxGeometry args={[0.7, 1.3, 0.06]} /><meshStandardMaterial color={new THREE.Color('#7a4a3a').multiplyScalar(shade)} /></mesh>
      </group>
      {door > 0 && <mesh position={[0, 0.65, d / 2 + 0.005]}><planeGeometry args={[0.7, 1.3]} /><meshBasicMaterial color="#ffcf80" toneMapped={false} /></mesh>}
    </group>
  );
};

export const ClockTower = ({ position, night = false, hand = 0 }: { position: [number, number, number]; night?: boolean; hand?: number }) => (
  <group position={position}>
    <mesh position={[0, 4, 0]} castShadow><boxGeometry args={[2, 8, 2]} /><meshStandardMaterial color={night ? '#3a3550' : '#f6d6a8'} /></mesh>
    <mesh position={[0, 8.9, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.7, 2.2, 4]} /><meshStandardMaterial color={night ? '#4a2a40' : P.coral} /></mesh>
    <mesh position={[0, 6.6, 1.01]}><circleGeometry args={[0.7, 32]} /><meshStandardMaterial color="#fffaf0" /></mesh>
    <mesh position={[0, 6.6, 1.02]} rotation={[0, 0, -hand]}><boxGeometry args={[0.06, 0.6, 0.01]} /><meshBasicMaterial color="#222" /></mesh>
    <mesh position={[0, 6.6, 1.02]} rotation={[0, 0, -hand / 12]}><boxGeometry args={[0.07, 0.4, 0.01]} /><meshBasicMaterial color="#222" /></mesh>
  </group>
);

export const Tree = ({ position, s = 1, night = false }: { position: [number, number, number]; s?: number; night?: boolean }) => (
  <group position={position} scale={s}>
    <mesh position={[0, 0.7, 0]}><boxGeometry args={[0.3, 1.4, 0.3]} /><meshStandardMaterial color={night ? '#2a1f2a' : '#8a5a3c'} /></mesh>
    <mesh position={[0, 1.9, 0]} castShadow><boxGeometry args={[1.3, 1.3, 1.3]} /><meshStandardMaterial color={night ? '#1d3a3a' : '#7fcf8a'} /></mesh>
  </group>
);

/** Big background sky plane with vertical gradient */
export const Sky = ({ top, bottom }: { top: string; bottom: string }) => {
  const tex = useMemo(() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d')!; const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, top); g.addColorStop(1, bottom); x.fillStyle = g; x.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, [top, bottom]);
  return <mesh position={[0, 0, -45]} scale={[160, 90, 1]}><planeGeometry /><meshBasicMaterial map={tex} toneMapped={false} depthWrite={false} /></mesh>;
};

/** Soft contact shadow blob under a character's feet (baked AO look) */
export const Contact = ({ position, r = 0.7, o = 0.45 }: { position: [number, number, number]; r?: number; o?: number }) => {
  const tex = useRadial('rgba(0,0,0,1)', 'rgba(0,0,0,0)');
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[position[0], 0.01, position[2]]} renderOrder={1}><planeGeometry args={[r * 2, r * 1.4]} /><meshBasicMaterial map={tex} transparent opacity={o} depthWrite={false} /></mesh>;
};
