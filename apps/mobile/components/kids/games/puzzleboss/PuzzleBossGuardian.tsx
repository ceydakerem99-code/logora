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

export type GuardianState = 'idle' | 'speaking' | 'weaken' | 'shake' | 'defeated';

interface PuzzleBossGuardianProps {
  state: GuardianState;
  weakenLevel: number;
  stepIndex: number;
}

export function PuzzleBossGuardian({ state, weakenLevel, stepIndex }: PuzzleBossGuardianProps) {
  const scale = useSharedValue(1);
  const glow = useSharedValue(0.3);
  const shake = useSharedValue(0);
  const float = useSharedValue(0);

  const baseScale = Math.max(0.72, 1 - weakenLevel * 0.07);

  useEffect(() => {
    if (state === 'weaken') {
      scale.value = withSequence(withSpring(baseScale * 0.92), withSpring(baseScale));
      glow.value = withTiming(0.15, { duration: 400 });
    } else if (state === 'shake') {
      shake.value = withSequence(withTiming(-8, { duration: 60 }), withTiming(8, { duration: 60 }), withTiming(0, { duration: 60 }));
      scale.value = withSequence(withSpring(1.06), withSpring(baseScale));
    } else if (state === 'defeated') {
      scale.value = withSpring(baseScale * 0.65);
      glow.value = withTiming(0.05, { duration: 600 });
    } else if (state === 'speaking') {
      scale.value = withSpring(baseScale * 1.04);
      glow.value = withRepeat(
        withSequence(withTiming(0.7, { duration: 500 }), withTiming(0.35, { duration: 500 })),
        -1,
        true
      );
    } else {
      scale.value = withSpring(baseScale);
      glow.value = withRepeat(
        withSequence(withTiming(0.45, { duration: 1400 }), withTiming(0.2, { duration: 1400 })),
        -1,
        true
      );
      float.value = withRepeat(
        withSequence(withTiming(-6, { duration: 2200 }), withTiming(0, { duration: 2200 })),
        -1,
        true
      );
    }
  }, [state, baseScale, stepIndex]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateX: shake.value }, { translateY: float.value }],
  }));

  const auraStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  const emoji = state === 'defeated' ? '😌✨' : '🗿';
  const cracks = Math.min(4, weakenLevel);

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.aura, auraStyle]}>
        <LinearGradient colors={['#FBBF2444', '#A855F722', 'transparent']} style={styles.auraGrad} />
      </Animated.View>

      <Animated.View style={[styles.body, bodyStyle]}>
        <View style={styles.pedestal}>
          <LinearGradient colors={['#78350F', '#451A03']} style={StyleSheet.absoluteFill} />
        </View>
        <View style={styles.stoneFrame}>
          <LinearGradient colors={['#57534E', '#44403C', '#292524']} style={StyleSheet.absoluteFill} />
          <Text style={styles.guardianEmoji}>{emoji}</Text>
          {cracks > 0 && (
            <View style={styles.cracks}>
              {Array.from({ length: cracks }).map((_, i) => (
                <Text key={i} style={[styles.crack, { left: `${18 + i * 18}%` as `${number}%` }]}>
                  ⚡
                </Text>
              ))}
            </View>
          )}
        </View>
        <View style={styles.crystalCrown}>
          <Text style={styles.crownEmoji}>💎</Text>
        </View>
      </Animated.View>

      <Text style={styles.title}>
        {state === 'defeated' ? 'Koruyucu Yenildi!' : 'Bulmaca Koruyucusu'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: SPACING.md, minHeight: 240 },
  aura: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    top: 20,
  },
  auraGrad: { flex: 1, borderRadius: 110 },
  body: { alignItems: 'center' },
  pedestal: {
    width: 160,
    height: 24,
    borderRadius: RADIUS.md,
    marginTop: -8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#92400E',
  },
  stoneFrame: {
    width: 140,
    height: 140,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: '#78716C',
    marginTop: -4,
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  guardianEmoji: { fontSize: 72, zIndex: 2 },
  cracks: { ...StyleSheet.absoluteFillObject, zIndex: 3 },
  crack: { position: 'absolute', top: '30%', fontSize: 18, opacity: 0.85 },
  crystalCrown: {
    position: 'absolute',
    top: -8,
    backgroundColor: '#FBBF24',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderWidth: 2,
    borderColor: '#FDE68A',
  },
  crownEmoji: { fontSize: 20 },
  title: {
    marginTop: SPACING.md,
    fontSize: 16,
    fontWeight: '900',
    color: '#FDE68A',
    letterSpacing: 0.5,
    textShadowColor: '#451A03',
    textShadowRadius: 4,
  },
});
