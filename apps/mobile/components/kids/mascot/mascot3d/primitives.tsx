import { useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber/native';
import { Color, Group } from 'three';
import type { MascotAppearance } from '../../../../lib/kids/mascot/appearance';
import type { MascotState } from '../../../../lib/kids/mascot/types';

export function useColors(a: MascotAppearance) {
  return useMemo(
    () => ({
      fur: new Color(a.furColor),
      furDark: new Color(a.furColorDark),
      belly: new Color(a.bellyColor),
      outfit: new Color(a.outfitColor),
      outfitAccent: new Color(a.outfitAccent),
      eye: new Color(a.eyeColor),
      nose: new Color(a.noseColor),
      cheek: new Color(a.cheekColor),
    }),
    [a],
  );
}

export function CartoonEye({
  position,
  eyeColor,
  scale = 1,
  wink = false,
}: {
  position: [number, number, number];
  eyeColor: Color;
  scale?: number;
  wink?: boolean;
}) {
  if (wink) {
    return (
      <mesh position={position} scale={scale}>
        <torusGeometry args={[0.055, 0.012, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#374151" roughness={0.4} />
      </mesh>
    );
  }

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshStandardMaterial color="#FAFAFA" roughness={0.35} />
      </mesh>
      <mesh position={[0.012, -0.008, 0.045]}>
        <sphereGeometry args={[0.042, 16, 16]} />
        <meshStandardMaterial color={eyeColor} roughness={0.25} metalness={0.05} />
      </mesh>
      <mesh position={[0.022, 0.018, 0.058]}>
        <sphereGeometry args={[0.014, 8, 8]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.1} />
      </mesh>
    </group>
  );
}

export function HoodieBody({
  colors,
  showStar,
}: {
  colors: ReturnType<typeof useColors>;
  showStar?: boolean;
}) {
  return (
    <group position={[0, -0.08, 0]}>
      <mesh position={[0, 0, 0]}>
        <capsuleGeometry args={[0.34, 0.42, 8, 20]} />
        <meshStandardMaterial color={colors.outfit} roughness={0.82} />
      </mesh>
      <mesh position={[0, -0.02, 0.31]}>
        <boxGeometry args={[0.38, 0.22, 0.08]} />
        <meshStandardMaterial color={colors.outfit} roughness={0.88} />
      </mesh>
      <mesh position={[-0.38, 0.02, 0.05]} rotation={[0, 0, 0.35]}>
        <capsuleGeometry args={[0.09, 0.22, 6, 12]} />
        <meshStandardMaterial color={colors.fur} roughness={0.9} />
      </mesh>
      <mesh position={[0.38, 0.02, 0.05]} rotation={[0, 0, -0.35]}>
        <capsuleGeometry args={[0.09, 0.22, 6, 12]} />
        <meshStandardMaterial color={colors.fur} roughness={0.9} />
      </mesh>
      <mesh position={[-0.42, -0.28, 0.08]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial color={colors.fur} roughness={0.9} />
      </mesh>
      <mesh position={[0.42, -0.28, 0.08]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial color={colors.fur} roughness={0.9} />
      </mesh>
      {showStar && (
        <mesh position={[0, 0.05, 0.36]} rotation={[0, 0, 0]}>
          <octahedronGeometry args={[0.06, 0]} />
          <meshStandardMaterial color={colors.outfitAccent} roughness={0.4} metalness={0.1} />
        </mesh>
      )}
    </group>
  );
}

export function MascotHead({
  colors,
  children,
  cheek = true,
}: {
  colors: ReturnType<typeof useColors>;
  children?: ReactNode;
  cheek?: boolean;
}) {
  return (
    <group position={[0, 0.52, 0]}>
      <mesh>
        <sphereGeometry args={[0.36, 24, 24]} />
        <meshStandardMaterial color={colors.fur} roughness={0.78} />
      </mesh>
      <mesh position={[0, -0.06, 0.28]} scale={[1, 0.75, 0.5]}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial color={colors.belly} roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.02, 0.33]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color={colors.nose} roughness={0.5} />
      </mesh>
      {cheek && (
        <>
          <mesh position={[-0.2, -0.08, 0.24]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color={colors.cheek} transparent opacity={0.55} roughness={1} />
          </mesh>
          <mesh position={[0.2, -0.08, 0.24]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color={colors.cheek} transparent opacity={0.55} roughness={1} />
          </mesh>
        </>
      )}
      {children}
    </group>
  );
}

export function StateAnimator({
  state,
  children,
}: {
  state: MascotState;
  children: ReactNode;
}) {
  const ref = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();

    switch (state) {
      case 'happy':
      case 'celebrate':
      case 'victory':
        ref.current.rotation.z = Math.sin(t * 6) * 0.06;
        ref.current.position.y = Math.abs(Math.sin(t * 5)) * 0.06;
        break;
      case 'thinking':
        ref.current.rotation.z = Math.sin(t * 2) * 0.04;
        break;
      case 'sad':
        ref.current.rotation.z = -0.08;
        ref.current.position.y = -0.03;
        break;
      case 'surprised':
        ref.current.scale.setScalar(1 + Math.sin(t * 10) * 0.02);
        break;
      default:
        ref.current.rotation.z = Math.sin(t * 1.5) * 0.02;
        ref.current.position.y = Math.sin(t * 2) * 0.025;
    }
  });

  return <group ref={ref}>{children}</group>;
}
