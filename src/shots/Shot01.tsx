import { useCurrentFrame } from 'remotion';
import { Scene, Cam } from '../Scene';
import { Character } from '../rig/Character';
import { Shadow } from '../rig/Shadow';
import { Ground, Streetlight, House, Sky, Contact, LampPool } from '../world/Town';
import { Headline } from '../ui/Overlay';
import { P } from '../palette';
import { inOut, seg, lerp, outBack } from '../ease';

/** HOOK. The impostor stands still (bracelet LEFT). Her shadow waves. Also the final match-cut target. */
export const NightHook = ({ f, headline = true, armRise }: { f: number; headline?: boolean; armRise?: number }) => {
  const push = inOut(f / 105);
  const rise = armRise ?? outBack(seg(f, 6, 26), 1.2);
  const wave = rise > 0.6 ? Math.sin((f - 20) / 4.2) * 0.32 * Math.min(1, (f - 20) / 8) : 0;
  return (
    <Scene bg={P.navyDeep} night overlay={headline ? <Headline /> : null}>
      <Cam pos={[lerp(0.6, 0.35, push), lerp(5.2, 4.6, push), lerp(8.8, 7.2, push)]} look={[-0.6, 1.5, 1.0]} fov={42} />
      <Sky top="#060a1c" bottom="#1a2148" />
      <hemisphereLight args={['#3a4a8a', '#0a0c18', 0.55]} />
      <directionalLight position={[-4, 6, 3]} intensity={0.35} color="#8090ff" />
      <pointLight position={[-1.8, 1.2, 2.6]} intensity={6} distance={5} color={P.violet} />
      <pointLight position={[0.5, 2.4, 3]} intensity={3} distance={6} color="#ffb070" />
      <Ground night />
      <Streetlight position={[2.3, 0, -2.6]} rotY={Math.PI} on={1 + Math.sin(f * 1.7) * 0.03} />
      <House position={[-5.5, 0, -7]} color={P.mint} night lit={0} rotY={0.25} />
      <House position={[5.2, 0, -8]} color={P.coral} roof="#6a3a5a" night lit={1} rotY={-0.3} />
      <House position={[0, 0, -12]} color={P.mint} night lit={0} tilt={0.04} />
      <LampPool position={[0.2, 0, 0.4]} r={5.2} on={0.85} />
      <Contact position={[0, 0, 0]} />
      {/* perfectly still: no breathing, no blink — that's the point */}
      <Character look="juno" bracelet="L" pose={{ armR: 0.06, armL: 0.06 }} face={{ mouth: 'flat', blink: 0, brow: 0 }} />
      <Shadow position={[0, 0, 0]} dir={2.6} length={1.7} width={1.05} rim={0.7}
        pose={{ armA: rise * 2.5, armB: 0.08, waveA: wave }} />
    </Scene>
  );
};
export const Shot01 = () => <NightHook f={useCurrentFrame()} />;
