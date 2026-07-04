import { Suspense } from 'react';
import { PixelRatio, StyleSheet, View } from 'react-native';
import { Canvas } from '@react-three/fiber/native';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotAppearance } from '../../../lib/kids/mascot/appearance';
import type { EquippedAccessories, MascotState } from '../../../lib/kids/mascot/types';
import { setupGlContext } from './mascot3d/canvasUtils';
import { MascotModel3D } from './mascot3d/MascotModel3D';

interface MascotAvatar3DProps {
  type: MascotType;
  size: number;
  appearance: MascotAppearance;
  accessories?: EquippedAccessories;
  state?: MascotState;
}

export function MascotAvatar3D({
  type,
  size,
  appearance,
  accessories = {},
  state = 'idle',
}: MascotAvatar3DProps) {
  const height = size * 1.18;

  return (
    <View style={[styles.root, { width: size, height }]}>
      <Canvas
        style={styles.canvas}
        gl={{ alpha: true, antialias: true }}
        dpr={Math.min(PixelRatio.get(), size > 80 ? 2 : 1.5)}
        camera={{ position: [0, 0.15, 2.35], fov: 40, near: 0.1, far: 100 }}
        onCreated={setupGlContext}
        frameloop="always"
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 6, 5]} intensity={1.15} />
        <directionalLight position={[-3, 2, -2]} intensity={0.4} color="#FFF7ED" />
        <Suspense fallback={null}>
          <MascotModel3D
            type={type}
            appearance={appearance}
            accessories={accessories}
            state={state}
          />
        </Suspense>
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  canvas: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
