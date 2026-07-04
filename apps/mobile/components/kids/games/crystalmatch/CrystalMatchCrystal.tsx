import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { CrystalSlot } from './crystalRoundUtils';

export type CrystalVisualState = 'idle' | 'playing' | 'correct' | 'wrong' | 'dim';

interface CrystalMatchCrystalProps {
  crystal: CrystalSlot;
  state: CrystalVisualState;
}

export function CrystalMatchCrystal({ crystal, state }: CrystalMatchCrystalProps) {
  const glow = useSharedValue(0.45);
  const scale = useSharedValue(1);
  const float = useSharedValue(0);

  useEffect(() => {
    float.value = withRepeat(
      withSequence(withTiming(-6, { duration: 1400 + crystal.id.length * 80 }), withTiming(0, { duration: 1400 + crystal.id.length * 80 })),
      -1,
      true
    );
  }, [crystal.id]);

  useEffect(() => {
    if (state === 'correct') {
      glow.value = withRepeat(
        withSequence(withTiming(1, { duration: 350 }), withTiming(0.75, { duration: 350 })),
        -1,
        true
      );
      scale.value = withSpring(1.12);
      return;
    }
    if (state === 'wrong') {
      glow.value = withTiming(0.12, { duration: 400 });
      scale.value = withSpring(0.88);
      return;
    }
    if (state === 'dim') {
      glow.value = withTiming(0.18, { duration: 350 });
      scale.value = withSpring(0.92);
      return;
    }
    if (state === 'playing') {
      glow.value = withRepeat(
        withSequence(withTiming(0.85, { duration: 280 }), withTiming(0.5, { duration: 280 })),
        -1,
        true
      );
      scale.value = withSpring(1.05);
      return;
    }
    glow.value = withSpring(crystal.isTarget ? 0.55 : 0.4);
    scale.value = withSpring(1);
  }, [state, crystal.isTarget]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: float.value }, { scale: scale.value }],
    opacity: 0.55 + glow.value * 0.45,
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: glow.value * 0.85,
    transform: [{ scale: 0.9 + glow.value * 0.35 }],
  }));

  return (
    <Animated.View style={[styles.wrap, animStyle]}>
      <Animated.View style={[styles.halo, { shadowColor: crystal.glowColor, backgroundColor: crystal.glowColor + '33' }, haloStyle]} />
      <LinearGradient
        colors={[crystal.glowColor, crystal.color, crystal.color + 'CC']}
        style={[styles.crystal, state === 'correct' && styles.crystalCorrect]}
      >
        <Text style={styles.gem}>💎</Text>
        <Text style={styles.label} numberOfLines={1}>
          {crystal.label}
        </Text>
        {state === 'correct' && <Text style={styles.spark}>✨</Text>}
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '46%', alignItems: 'center', marginBottom: SPACING.lg },
  halo: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    shadowOpacity: 0.9,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
  },
  crystal: {
    width: 108,
    height: 120,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.45)',
    paddingHorizontal: SPACING.sm,
  },
  crystalCorrect: {
    borderColor: '#FFD93D',
    borderWidth: 4,
  },
  gem: { fontSize: 32 },
  label: {
    fontSize: 15,
    fontWeight: '900',
    color: '#fff',
    marginTop: 4,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowRadius: 4,
  },
  spark: { position: 'absolute', top: 6, right: 8, fontSize: 16 },
});
