import type { EquippedAccessories } from '../../../../lib/kids/mascot/types';

export function Accessories3D({ accessories }: { accessories: EquippedAccessories }) {
  const headWear = accessories.crown ?? accessories.hat;

  return (
    <group>
      {accessories.cape && (
        <group position={[0, -0.05, -0.28]}>
          <mesh rotation={[0.15, 0, 0]}>
            <coneGeometry args={[0.55, 0.7, 4, 1, true]} />
            <meshStandardMaterial
              color={accessories.cape === 'magic-cape' ? '#6D28D9' : '#DC2626'}
              roughness={0.85}
              side={2}
            />
          </mesh>
        </group>
      )}

      {accessories.backpack && (
        <mesh position={[0, -0.05, -0.32]}>
          <boxGeometry args={[0.28, 0.32, 0.14]} />
          <meshStandardMaterial
            color={accessories.backpack === 'crystal-pack' ? '#5B21B6' : '#1D4ED8'}
            roughness={0.7}
          />
        </mesh>
      )}

      {accessories.glasses === 'round-glasses' && (
        <group position={[0, 0.52, 0.38]}>
          <mesh position={[-0.12, 0, 0]}>
            <torusGeometry args={[0.08, 0.012, 8, 20]} />
            <meshStandardMaterial color="#374151" roughness={0.4} />
          </mesh>
          <mesh position={[0.12, 0, 0]}>
            <torusGeometry args={[0.08, 0.012, 8, 20]} />
            <meshStandardMaterial color="#374151" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.008, 0.008, 0.08, 8]} />
            <meshStandardMaterial color="#374151" />
          </mesh>
        </group>
      )}

      {accessories.glasses === 'cool-glasses' && (
        <group position={[0, 0.52, 0.38]}>
          <mesh position={[-0.12, 0, 0]}>
            <boxGeometry args={[0.16, 0.07, 0.03]} />
            <meshStandardMaterial color="#111827" roughness={0.3} />
          </mesh>
          <mesh position={[0.12, 0, 0]}>
            <boxGeometry args={[0.16, 0.07, 0.03]} />
            <meshStandardMaterial color="#111827" roughness={0.3} />
          </mesh>
        </group>
      )}

      {headWear === 'star-hat' && (
        <group position={[0, 0.92, 0]}>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.22, 0.24, 0.06, 16]} />
            <meshStandardMaterial color="#FFD93D" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <coneGeometry args={[0.18, 0.28, 5]} />
            <meshStandardMaterial color="#FFD93D" roughness={0.45} />
          </mesh>
        </group>
      )}

      {headWear === 'wizard-hat' && (
        <group position={[0, 0.9, 0]}>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.24, 0.26, 0.07, 16]} />
            <meshStandardMaterial color="#5B21B6" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <coneGeometry args={[0.2, 0.42, 8]} />
            <meshStandardMaterial color="#7C3AED" roughness={0.65} />
          </mesh>
        </group>
      )}

      {headWear === 'crown' && (
        <group position={[0, 0.88, 0]}>
          {[ -0.14, 0, 0.14].map((x, i) => (
            <mesh key={i} position={[x, 0.1, 0]}>
              <coneGeometry args={[0.05, 0.14, 4]} />
              <meshStandardMaterial color="#FBBF24" roughness={0.35} metalness={0.2} />
            </mesh>
          ))}
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.26, 0.26, 0.08, 16]} />
            <meshStandardMaterial color="#FBBF24" roughness={0.35} metalness={0.15} />
          </mesh>
        </group>
      )}
    </group>
  );
}
