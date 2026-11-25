import { useCurrentFrame } from 'remotion';
import { Scene, Cam } from '../Scene';
import { Character } from '../rig/Character';
import { Shadow } from '../rig/Shadow';
import { Ground, House, Sky, Contact, Tree } from '../world/Town';
import { P } from '../palette';
import { blink, breathe, seg, outBack, anticip } from '../ease';

/** Toaster on a little side table */
const Toaster = ({ lever, pop }: { lever: number; pop: number }) => (
  <group position={[1.15, 0.9, 0.35]}>
    <mesh position={[0, 0.25, 0]} castShadow><boxGeometry args={[0.6, 0.45, 0.38]} /><meshStandardMaterial color="#d8dde6" metalness={0.6} roughness={0.25} /></mesh>
    <mesh position={[0.31, 0.38 - lever * 0.2, 0]}><boxGeometry args={[0.06, 0.06, 0.1]} /><meshStandardMaterial color="#222" /></mesh>
    {[-0.09, 0.09].map((z) => <mesh key={z} position={[0, 0.38 + pop * 0.3, z]} rotation={[0, 0, pop * 0.2]}><boxGeometry args={[0.36, 0.3, 0.06]} /><meshStandardMaterial color="#e2a35a" /></mesh>)}
  </group>
);

export const Shot04 = () => {
  const f = useCurrentFrame();
  const lever = outBack(seg(f, 30, 40)) * (1 - seg(f, 70, 74));
  const pop = outBack(seg(f, 72, 80), 2.4);
  return (
    <Scene bg={P.peachSky}>
      <Cam pos={[0.35, 2.3, 9.4]} look={[0.35, 1.7, 0]} fov={38} />
      <Sky top="#ffb99a" bottom={P.peachHi} />
      <hemisphereLight args={['#fff0e0', '#c9a090', 1.1]} />
      <directionalLight position={[-6, 8, 6]} intensity={1.6} color="#fff1d8" />
      <Ground night={false} />
      {/* porch */}
      <mesh position={[0, 0.15, -0.6]} receiveShadow><boxGeometry args={[6, 0.3, 3]} /><meshStandardMaterial color="#d99a7a" /></mesh>
      <House position={[0, 0.3, -3.2]} color={P.mint} w={6} h={3.6} d={2.4} />
      {[-2.8, 2.8].map((x) => <mesh key={x} position={[x, 1.9, 0.7]}><boxGeometry args={[0.18, 3.2, 0.18]} /><meshStandardMaterial color="#fff3e0" /></mesh>)}
      <mesh position={[0, 3.55, 0.3]}><boxGeometry args={[6.2, 0.2, 1.2]} /><meshStandardMaterial color="#ff8a78" /></mesh>
      <mesh position={[1.15, 0.6, 0.35]}><boxGeometry args={[0.9, 0.6, 0.7]} /><meshStandardMaterial color="#b86a4c" /></mesh>
      <Toaster lever={lever} pop={pop} />
      <Tree position={[-4.6, 0, 1]} />
      <Tree position={[4.8, 0, 0.5]} s={0.8} />
      <Contact position={[0, 0.31, 0]} />
      <group position={[0, 0.3, 0]}>
        <Character look="gary" plate pose={{ armR: 0.25, elbowR: 1.25, armL: 0.05, breathe: breathe(f) }} face={{ mouth: 'flat', blink: blink(f, 20), brow: 0.1, look: [0, 0] }} />
        {/* Gary's shadow falls on the wall behind, and reaches over to the toaster on its own */}
      </group>
      <group position={[1.05, 0.32, -1.96]}>
        <Shadow stand={1} length={1.25} width={1.05} opacity={0.42} softness={7} color="#3a2030"
          pose={{ armA: 0.25, armB: 0.9 + anticip(seg(f, 22, 34)) * 0.25 - lever * 0.15, bodyShape: 'adult' }} />
      </group>
    </Scene>
  );
};
