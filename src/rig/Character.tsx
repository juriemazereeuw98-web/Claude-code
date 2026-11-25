import * as THREE from 'three';
import { useFaceTexture, FaceState } from './Face';
import { P } from '../palette';

export type Pose = {
  /** arm raise in radians, 0 = down, PI = straight up. armR = character's anatomical right */
  armR: number; armL: number; armRWave?: number; armLWave?: number;
  /** forearm bend */
  elbowR?: number; elbowL?: number;
  legR?: number; legL?: number; lean?: number; headTilt?: number; headTurn?: number; breathe?: number; bob?: number;
};
export type Look = 'juno' | 'gary' | 'mailman' | 'baker';
type Props = { look: Look; pose: Pose; face: FaceState; bracelet?: 'L' | 'R' | null; position?: [number, number, number]; rotY?: number; scale?: number; desat?: number; plate?: boolean; };

const mat = (c: string, desat = 0) => {
  const col = new THREE.Color(c); if (desat) { const g = col.r*.3+col.g*.59+col.b*.11; col.lerp(new THREE.Color(g*.6,g*.6,g*.7), desat); }
  return <meshStandardMaterial color={col} roughness={0.75} metalness={0} />;
};

const Box = ({ s, p, c, r, desat }: { s: [number, number, number]; p?: [number, number, number]; c: string; r?: [number, number, number]; desat?: number }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s} />{mat(c, desat)}</mesh>
);

/** Arm rig: pivot at shoulder. side=-1 for anatomical right (character faces +z, so its right is -x). */
const Arm = ({ side, raise, wave = 0, elbow = 0, sleeve, hand, bracelet, desat, plate }: { side: 1 | -1; raise: number; wave?: number; elbow?: number; sleeve: string; hand: string; bracelet: boolean; desat: number; plate?: boolean }) => (
  <group position={[side * 0.47, 1.42, 0]} rotation={[0, 0, side * (raise + wave)]}>
    <Box s={[0.24, 0.42, 0.26]} p={[0, -0.2, 0]} c={sleeve} desat={desat} />
    <group position={[0, -0.4, 0]} rotation={[-elbow, 0, 0]}>
      <Box s={[0.22, 0.32, 0.24]} p={[0, -0.14, 0]} c={sleeve} desat={desat} />
      {bracelet && <mesh position={[0, -0.27, 0]}><boxGeometry args={[0.27, 0.07, 0.29]} /><meshStandardMaterial color={P.bracelet} emissive={P.bracelet} emissiveIntensity={0.25} roughness={0.4} /></mesh>}
      <Box s={[0.2, 0.18, 0.2]} p={[0, -0.38, 0]} c={hand} desat={desat} />
      {plate && <group position={[0, -0.47, 0.05]} rotation={[elbow, 0, 0]}><mesh><cylinderGeometry args={[0.3, 0.24, 0.04, 24]} />{mat('#ffffff', desat)}</mesh><mesh position={[0.05, 0.05, 0]}><boxGeometry args={[0.24, 0.06, 0.2]} />{mat('#e2a35a', desat)}</mesh></group>}
    </group>
  </group>
);

const LOOKS: Record<Look, { body: string; sleeve: string; legs: string; hair: string; skin: string; height: number }> = {
  juno: { body: P.raincoat, sleeve: P.raincoat, legs: '#2b3550', hair: P.hair, skin: P.skin, height: 1 },
  gary: { body: P.vest, sleeve: P.shirt, legs: '#5b4a3e', hair: '#8a6a4a', skin: '#e9b58c', height: 1.12 },
  mailman: { body: '#3c6fd1', sleeve: '#3c6fd1', legs: '#26314f', hair: '#3a2a20', skin: '#c98d63', height: 1.08 },
  baker: { body: '#ffffff', sleeve: '#ffffff', legs: '#e9a0a8', hair: '#d9d0c8', skin: '#f0c7a6', height: 0.78 },
};

export const Character = ({ look, pose, face, bracelet = null, position = [0, 0, 0], rotY = 0, scale = 1, desat = 0, plate }: Props) => {
  const L = LOOKS[look];
  const tex = useFaceTexture(face, L.skin);
  const br = (pose.breathe ?? 0) * 0.012;
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale * L.height}>
      <group position={[0, pose.bob ?? 0, 0]} rotation={[pose.lean ?? 0, 0, 0]}>
        {/* legs: pivot at hip */}
        {([-1, 1] as const).map((s) => (
          <group key={s} position={[s * 0.17, 0.72, 0]} rotation={[(s < 0 ? pose.legR : pose.legL) ?? 0, 0, 0]}>
            <Box s={[0.26, 0.62, 0.28]} p={[0, -0.33, 0]} c={L.legs} desat={desat} />
            <Box s={[0.28, 0.12, 0.38]} p={[0, -0.66, 0.05]} c="#2a2228" desat={desat} />
          </group>
        ))}
        {/* torso */}
        <group scale={[1 + br, 1 + br * 2, 1 + br]} position={[0, 0, 0]}>
          {look === 'gary' && <Box s={[0.86, 0.82, 0.48]} p={[0, 1.15, 0]} c={P.shirt} desat={desat} />}
          <Box s={look === 'gary' ? [0.9, 0.7, 0.52] : [0.84, 0.86, 0.5]} p={[0, look === 'gary' ? 1.1 : 1.12, 0]} c={L.body} desat={desat} />
          {look === 'juno' && <><Box s={[0.9, 0.12, 0.54]} p={[0, 0.72, 0]} c="#f2bd10" desat={desat} />{[1.3, 1.1, 0.9].map((y) => <Box key={y} s={[0.07, 0.07, 0.04]} p={[0, y, 0.26]} c="#c99a00" desat={desat} />)}</>}
          {look === 'gary' && [1.3, 1.12, 0.94].map((y) => <Box key={y} s={[0.06, 0.06, 0.04]} p={[0, y, 0.27]} c="#2a5a32" desat={desat} />)}
          {look === 'gary' && [0.9, 1.0, 1.2, 1.3].map((y) => <Box key={'k' + y} s={[0.91, 0.02, 0.53]} p={[0, y, 0]} c="#367d40" desat={desat} />)}
        </group>
        <Arm side={-1} raise={pose.armR} wave={pose.armRWave} elbow={pose.elbowR} sleeve={L.sleeve} hand={L.skin} bracelet={bracelet === 'R'} desat={desat} plate={plate && look === 'gary'} />
        <Arm side={1} raise={pose.armL} wave={pose.armLWave} elbow={pose.elbowL} sleeve={L.sleeve} hand={L.skin} bracelet={bracelet === 'L'} desat={desat} />
        {/* head */}
        <group position={[0, 1.62, 0]} rotation={[0, pose.headTurn ?? 0, pose.headTilt ?? 0]}>
          <mesh position={[0, 0.36, 0]} castShadow>
            <boxGeometry args={[0.74, 0.7, 0.68]} />
            {[0, 1, 2, 3, 5].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} color={new THREE.Color(L.skin)} roughness={0.7} />)}
            <meshStandardMaterial attach="material-4" map={tex} roughness={0.7} />
          </mesh>
          {look === 'juno' ? (<>
            <Box s={[0.8, 0.2, 0.74]} p={[0, 0.74, -0.02]} c={L.hair} desat={desat} />
            <Box s={[0.12, 0.62, 0.74]} p={[-0.4, 0.42, -0.02]} c={L.hair} desat={desat} />
            <Box s={[0.12, 0.62, 0.74]} p={[0.4, 0.42, -0.02]} c={L.hair} desat={desat} />
            <Box s={[0.8, 0.7, 0.12]} p={[0, 0.42, -0.36]} c={L.hair} desat={desat} />
            <Box s={[0.62, 0.12, 0.08]} p={[0.06, 0.62, 0.35]} c={L.hair} desat={desat} />
          </>) : look === 'gary' ? (<>
            <Box s={[0.78, 0.1, 0.72]} p={[0, 0.74, 0]} c={L.hair} desat={desat} />
            <Box s={[0.5, 0.1, 0.06]} p={[0, 0.27, 0.35]} c={'#7a5a3c'} desat={desat} />
          </>) : look === 'mailman' ? (<>
            <Box s={[0.8, 0.16, 0.74]} p={[0, 0.78, 0]} c="#2a54a8" desat={desat} /><Box s={[0.6, 0.05, 0.3]} p={[0, 0.72, 0.45]} c="#1f3f80" desat={desat} />
          </>) : (<>
            <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.34, 0.28, 0.4, 16]} />{mat('#ffffff', desat)}</mesh>
          </>)}
        </group>
      </group>
    </group>
  );
};
