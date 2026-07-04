import type { MascotType } from '@logora/shared/types/database';
import type { MascotAppearance } from '../../../../lib/kids/mascot/appearance';
import type { EquippedAccessories, MascotState } from '../../../../lib/kids/mascot/types';
import { Accessories3D } from './Accessories3D';
import {
  CartoonEye,
  HoodieBody,
  MascotHead,
  StateAnimator,
  useColors,
} from './primitives';

interface MascotModel3DProps {
  type: MascotType;
  appearance: MascotAppearance;
  accessories?: EquippedAccessories;
  state?: MascotState;
}

function Rabbit3D({ colors, wink }: { colors: ReturnType<typeof useColors>; wink?: 'left' | 'right' }) {
  return (
    <>
      <mesh position={[-0.14, 0.98, -0.02]} rotation={[0, 0, -0.08]}>
        <capsuleGeometry args={[0.06, 0.42, 6, 12]} />
        <meshStandardMaterial color={colors.fur} roughness={0.82} />
      </mesh>
      <mesh position={[0.14, 0.98, -0.02]} rotation={[0, 0, 0.08]}>
        <capsuleGeometry args={[0.06, 0.42, 6, 12]} />
        <meshStandardMaterial color={colors.fur} roughness={0.82} />
      </mesh>
      <mesh position={[-0.14, 0.98, 0.02]}>
        <capsuleGeometry args={[0.03, 0.34, 6, 10]} />
        <meshStandardMaterial color={colors.cheek} roughness={0.9} />
      </mesh>
      <mesh position={[0.14, 0.98, 0.02]}>
        <capsuleGeometry args={[0.03, 0.34, 6, 10]} />
        <meshStandardMaterial color={colors.cheek} roughness={0.9} />
      </mesh>
      <MascotHead colors={colors}>
        <CartoonEye position={[-0.13, 0.06, 0.28]} eyeColor={colors.eye} wink={wink === 'left'} />
        <CartoonEye position={[0.13, 0.06, 0.28]} eyeColor={colors.eye} wink={wink === 'right'} />
      </MascotHead>
      <HoodieBody colors={colors} showStar />
    </>
  );
}

function Lion3D({ colors }: { colors: ReturnType<typeof useColors> }) {
  const tufts = [
    [-0.28, 0.62, -0.05],
    [0.28, 0.62, -0.05],
    [-0.34, 0.48, -0.08],
    [0.34, 0.48, -0.08],
    [0, 0.78, -0.06],
    [-0.18, 0.72, -0.04],
    [0.18, 0.72, -0.04],
  ] as const;

  return (
    <>
      {tufts.map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[0.12 + (i % 3) * 0.02, 10, 10]} />
          <meshStandardMaterial color={colors.furDark} roughness={0.92} />
        </mesh>
      ))}
      <MascotHead colors={colors}>
        <CartoonEye position={[-0.13, 0.06, 0.28]} eyeColor={colors.eye} />
        <CartoonEye position={[0.13, 0.06, 0.28]} eyeColor={colors.eye} />
      </MascotHead>
      <HoodieBody colors={colors} />
    </>
  );
}

function Panda3D({ colors }: { colors: ReturnType<typeof useColors> }) {
  return (
    <>
      <mesh position={[-0.2, 0.88, -0.02]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial color={colors.furDark} roughness={0.75} />
      </mesh>
      <mesh position={[0.2, 0.88, -0.02]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial color={colors.furDark} roughness={0.75} />
      </mesh>
      <MascotHead colors={colors} cheek={false}>
        <mesh position={[-0.14, 0.08, 0.22]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color={colors.furDark} roughness={0.7} />
        </mesh>
        <mesh position={[0.14, 0.08, 0.22]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color={colors.furDark} roughness={0.7} />
        </mesh>
        <CartoonEye position={[-0.13, 0.04, 0.28]} eyeColor={colors.eye} scale={0.85} />
        <CartoonEye position={[0.13, 0.04, 0.28]} eyeColor={colors.eye} scale={0.85} />
      </MascotHead>
      <HoodieBody colors={colors} />
    </>
  );
}

function Fox3D({ colors }: { colors: ReturnType<typeof useColors> }) {
  return (
    <>
      <mesh position={[-0.16, 0.86, -0.02]} rotation={[0, 0, -0.25]}>
        <coneGeometry args={[0.09, 0.28, 4]} />
        <meshStandardMaterial color={colors.furDark} roughness={0.8} />
      </mesh>
      <mesh position={[0.16, 0.86, -0.02]} rotation={[0, 0, 0.25]}>
        <coneGeometry args={[0.09, 0.28, 4]} />
        <meshStandardMaterial color={colors.furDark} roughness={0.8} />
      </mesh>
      <mesh position={[-0.16, 0.86, 0.04]}>
        <coneGeometry args={[0.045, 0.22, 4]} />
        <meshStandardMaterial color={colors.belly} roughness={0.85} />
      </mesh>
      <mesh position={[0.16, 0.86, 0.04]}>
        <coneGeometry args={[0.045, 0.22, 4]} />
        <meshStandardMaterial color={colors.belly} roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.02, -0.32]} rotation={[0.2, 0, 0]}>
        <coneGeometry args={[0.14, 0.38, 4]} />
        <meshStandardMaterial color={colors.fur} roughness={0.85} />
      </mesh>
      <MascotHead colors={colors}>
        <CartoonEye position={[-0.13, 0.06, 0.28]} eyeColor={colors.eye} />
        <CartoonEye position={[0.13, 0.06, 0.28]} eyeColor={colors.eye} />
      </MascotHead>
      <HoodieBody colors={colors} />
    </>
  );
}

function Owl3D({ colors }: { colors: ReturnType<typeof useColors> }) {
  return (
    <>
      <mesh position={[-0.22, 0.82, -0.04]} rotation={[0, 0, -0.4]}>
        <coneGeometry args={[0.06, 0.16, 4]} />
        <meshStandardMaterial color={colors.furDark} roughness={0.85} />
      </mesh>
      <mesh position={[0.22, 0.82, -0.04]} rotation={[0, 0, 0.4]}>
        <coneGeometry args={[0.06, 0.16, 4]} />
        <meshStandardMaterial color={colors.furDark} roughness={0.85} />
      </mesh>
      <mesh position={[-0.34, 0.42, -0.08]} rotation={[0, 0.5, 0.2]}>
        <boxGeometry args={[0.12, 0.28, 0.04]} />
        <meshStandardMaterial color={colors.furDark} roughness={0.88} />
      </mesh>
      <mesh position={[0.34, 0.42, -0.08]} rotation={[0, -0.5, -0.2]}>
        <boxGeometry args={[0.12, 0.28, 0.04]} />
        <meshStandardMaterial color={colors.furDark} roughness={0.88} />
      </mesh>
      <group position={[0, 0.52, 0]}>
        <mesh>
          <sphereGeometry args={[0.38, 24, 24]} />
          <meshStandardMaterial color={colors.fur} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.12, 0.24]} scale={[1, 0.8, 0.6]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial color={colors.belly} roughness={0.85} />
        </mesh>
        <mesh position={[-0.14, 0.06, 0.3]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
        </mesh>
        <mesh position={[0.14, 0.06, 0.3]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
        </mesh>
        <CartoonEye position={[-0.14, 0.04, 0.36]} eyeColor={colors.eye} scale={0.75} />
        <CartoonEye position={[0.14, 0.04, 0.36]} eyeColor={colors.eye} scale={0.75} />
        <mesh position={[0, -0.04, 0.38]} rotation={[0.2, 0, 0]}>
          <coneGeometry args={[0.04, 0.08, 4]} />
          <meshStandardMaterial color={colors.nose} roughness={0.45} />
        </mesh>
      </group>
      <HoodieBody colors={colors} />
    </>
  );
}

function getWink(state?: MascotState): 'left' | 'right' | undefined {
  if (state === 'thinking') return 'right';
  if (state === 'guiding') return 'left';
  return undefined;
}

export function MascotModel3D({
  type,
  appearance,
  accessories = {},
  state = 'idle',
}: MascotModel3DProps) {
  const colors = useColors(appearance);
  const wink = getWink(state);

  const species = (() => {
    switch (type) {
      case 'rabbit':
        return <Rabbit3D colors={colors} wink={wink} />;
      case 'lion':
        return <Lion3D colors={colors} />;
      case 'panda':
        return <Panda3D colors={colors} />;
      case 'fox':
        return <Fox3D colors={colors} />;
      case 'owl':
        return <Owl3D colors={colors} />;
      default:
        return <Lion3D colors={colors} />;
    }
  })();

  return (
    <group rotation={[0.05, 0, 0]}>
      <Accessories3D accessories={accessories} />
      <StateAnimator state={state}>{species}</StateAnimator>
    </group>
  );
}
