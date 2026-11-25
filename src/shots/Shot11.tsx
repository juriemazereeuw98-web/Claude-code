import { useCurrentFrame } from 'remotion';
import { Scene, Cam } from '../Scene';
import { Character } from '../rig/Character';
import { Shadow } from '../rig/Shadow';
import { Ground, House, Sky, Contact, Tree } from '../world/Town';
import { P } from '../palette';
import { blink, breathe, lerp, inOut, seg } from '../ease';

/** "Juno" (impostor) walks past Gary, waving with her LEFT arm, bracelet on the LEFT wrist. */
export const Shot11 = () => {
  const f = useCurrentFrame();
  const walk = f / 30;
  const x = lerp(-3.0, -0.1, inOut(seg(f, 0, 90)));
  const stepPh = walk * Math.PI * 2 * 1.1;
  const cam = inOut(f / 180);
  return (
    <Scene bg={P.peachSky}>
      <Cam pos={[lerp(-0.6, 0.2, cam), 2.2, 10.5]} look={[0.4, 1.6, -0.8]} fov={38} />
      <Sky top="#ffc0a0" bottom={P.peachHi} />
      <hemisphereLight args={['#fff2e0', '#c9a090', 1.1]} />
      <directionalLight position={[-6, 8, 6]} intensity={1.5} color="#fff1d8" />
      <Ground night={false} />
      <mesh position={[1.9, 0.15, -2.3]}><boxGeometry args={[4, 0.3, 2.2]} /><meshStandardMaterial color="#d99a7a" /></mesh>
      <House position={[1.9, 0.3, -4.6]} color={P.mint} w={5} h={3.4} d={2.4} />
      <House position={[-4.2, 0, -5.2]} color={P.coral} roof="#e06a5a" tilt={-0.03} />
      <Tree position={[-1.6, 0, -3.4]} s={0.9} />
      <Contact position={[1.9, 0.31, -2]} />
      <group position={[1.9, 0.3, -2]}>
        <Character look="gary" plate rotY={-0.5} pose={{ armR: 0.25, elbowR: 1.25, armL: 0.5, elbowL: 2.0, breathe: breathe(f) }} face={{ mouth: 'o', blink: 0, brow: 0.6, look: [-0.8, 0] }} />
      </group>
      <Contact position={[x, 0, 0.6]} />
      <group position={[x, Math.abs(Math.sin(stepPh)) * 0.05, 0.6]}>
        <Character look="juno" bracelet="L" rotY={0.55}
          pose={{ armR: 0.1 + Math.sin(stepPh) * 0.15, armL: 2.6, armLWave: Math.sin(f / 4) * 0.25, elbowL: 0.2, legR: Math.sin(stepPh) * 0.45, legL: -Math.sin(stepPh) * 0.45, breathe: breathe(f) }}
          face={{ mouth: 'smile', blink: blink(f, 7), brow: -0.1, look: [0.6, 0] }} />
      </group>
      <Shadow position={[x, 0, 0.6]} dir={-0.75} length={1.0} opacity={0.45} color="#4a2a3a"
        pose={{ armA: 0.1, armB: 2.6, waveB: Math.sin(f / 4) * 0.25, legSpread: Math.sin(stepPh) * 14 }} />
    </Scene>
  );
};
