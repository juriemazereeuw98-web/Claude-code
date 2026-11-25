import { useCurrentFrame } from 'remotion';
import { Scene, Cam } from '../Scene';
import { Character } from '../rig/Character';
import { Shadow } from '../rig/Shadow';
import { Ground, Streetlight, House, Sky, Contact, Glow } from '../world/Town';
import { P } from '../palette';
import { inOut, seg, lerp, blink, breathe, outBack } from '../ease';

/** Lamps slam on toward her; on the last one the shadow peels up. f in shot-local frames (165 long). */
export const Shot08 = ({ fOverride }: { fOverride?: number }) => {
  const f = fOverride ?? useCurrentFrame();
  const lampOn = (i: number) => outBack(seg(f, 8 + i * 14, 11 + i * 14), 2) ;
  const stand = inOut(seg(f, 60, 112));
  const tilt = inOut(seg(f, 50, 150));
  return (
    <Scene bg={P.navyDeep} night>
      <Cam pos={[2.2, 0.55, 5.6]} look={[0.2, lerp(1.6, 3.4, tilt), -1]} fov={50} />
      <Sky top="#04071a" bottom="#1d1440" />
      <hemisphereLight args={['#2a3470', '#05060e', 0.45]} />
      <directionalLight position={[3, 4, 6]} intensity={0.25} color="#9aa8ff" />
      <pointLight position={[0, 3.5, -2.5]} intensity={stand * 14} distance={7} color={P.violet} />
      <Ground night />
      {[0, 1, 2, 3].map((i) => <Streetlight key={i} position={[-2.4, 0, -10 + i * 4.0]} on={Math.min(1, lampOn(i))} light={i === 3} />)}
      <House position={[5, 0, -9]} color={P.coral} night rotY={-0.4} />
      <House position={[-7, 0, -16]} color={P.mint} night />
      <Contact position={[0, 0, 0]} />
      <Glow position={[0.3, 3.2, -4]} size={9} color={P.violet} intensity={0.3 + stand * 0.5} order={-1} />
      <pointLight position={[1.5, 1.8, 3]} intensity={5} distance={7} color="#ffb070" />
      <Character look="juno" bracelet="R" rotY={0.35}
        pose={{ armR: 0.15 * stand, armL: 0.15 * stand, elbowR: 0.9 * stand, elbowL: 0.9 * stand, lean: -0.08 * stand, headTurn: -0.15, headTilt: 0, breathe: breathe(f * 1.8), legR: -0.05 }}
        face={{ mouth: f > 100 ? 'o' : 'frown', blink: blink(f, 40), brow: 0.4 + 0.6 * stand, look: [-0.3, -1] }} />
      <Shadow position={[0, 0, -0.35]} dir={0} length={lerp(1.35, 2.25, stand)} width={lerp(1.0, 1.55, stand)} stand={stand} rim={0.4 + stand * 0.6} eyes={seg(f, 112, 122)}
        pose={{ armA: 0.15 + 0.15 * stand, armB: 0.15 + 0.15 * stand, headTilt: 0.1 * stand }} />
    </Scene>
  );
};
