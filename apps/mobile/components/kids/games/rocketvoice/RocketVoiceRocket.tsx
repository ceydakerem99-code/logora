import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

export type RocketAnimState = 'idle' | 'recording' | 'success' | 'fail' | 'analyzing';

interface RocketVoiceRocketProps {
  animState: RocketAnimState;
  fuelLevel: number;
  onLaunchComplete?: () => void;
}

export function RocketVoiceRocket({ animState, fuelLevel, onLaunchComplete }: RocketVoiceRocketProps) {
  const rocketY = useSharedValue(0);
  const rocketScale = useSharedValue(1);
  const shakeX = useSharedValue(0);
  const flameScale = useSharedValue(0.5);
  const padGlow = useSharedValue(0.4);
  const trailOpacity = useSharedValue(0);

  useEffect(() => {
    if (animState === 'success') {
      shakeX.value = 0;
      flameScale.value = withSpring(1.8);
      trailOpacity.value = withTiming(1, { duration: 200 });
      rocketScale.value = withSequence(withSpring(1.15), withSpring(1));
      rocketY.value = withTiming(-420, { duration: 1400, easing: Easing.out(Easing.cubic) }, (finished) => {
        if (finished && onLaunchComplete) runOnJS(onLaunchComplete)();
      });
      return;
    }

    if (animState === 'fail') {
      rocketY.value = withSpring(0);
      flameScale.value = withTiming(0.2, { duration: 200 });
      trailOpacity.value = withTiming(0);
      shakeX.value = withRepeat(
        withSequence(withTiming(-14, { duration: 45 }), withTiming(14, { duration: 45 })),
        8,
        true
      );
      setTimeout(() => {
        shakeX.value = withSpring(0);
        flameScale.value = withSpring(0.5);
      }, 700);
      return;
    }

    if (animState === 'recording') {
      shakeX.value = withRepeat(
        withSequence(withTiming(-2, { duration: 60 }), withTiming(2, { duration: 60 })),
        -1,
        true
      );
      padGlow.value = withRepeat(
        withSequence(withTiming(1, { duration: 400 }), withTiming(0.5, { duration: 400 })),
        -1,
        true
      );
      return;
    }

    rocketY.value = withSpring(0);
    shakeX.value = withSpring(0);
    padGlow.value = withSpring(0.4);
    trailOpacity.value = withTiming(0);
  }, [animState]);

  useEffect(() => {
    const target = animState === 'recording' ? 0.5 + fuelLevel * 1.2 : animState === 'success' ? 1.8 : 0.5;
    flameScale.value = withSpring(Math.min(2, target));
  }, [fuelLevel, animState]);

  const rocketStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: rocketY.value }, { translateX: shakeX.value }, { scale: rocketScale.value }],
  }));

  const flameStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: flameScale.value }, { scaleX: 0.8 + flameScale.value * 0.15 }],
  }));

  const padStyle = useAnimatedStyle(() => ({ opacity: 0.45 + padGlow.value * 0.55 }));
  const trailStyle = useAnimatedStyle(() => ({ opacity: trailOpacity.value }));

  return (
    <View style={styles.stage}>
      <Animated.View style={[styles.launchPad, padStyle]}>
        <LinearGradient colors={['#475569', '#64748B', '#334155']} style={styles.padTop}>
          <View style={styles.padStripe} />
          <View style={[styles.padStripe, { opacity: 0.5 }]} />
        </LinearGradient>
        <View style={styles.padBase} />
      </Animated.View>

      <Animated.View style={[styles.trail, trailStyle]}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.trailRing, { opacity: 0.35 - i * 0.1, transform: [{ scale: 1 + i * 0.25 }] }]} />
        ))}
      </Animated.View>

      <Animated.View style={[styles.rocketWrap, rocketStyle]}>
        <View style={styles.rocketBody}>
          <LinearGradient colors={['#E2E8F0', '#94A3B8', '#64748B']} style={styles.nose} />
          <View style={styles.hull}>
            <View style={styles.window} />
            <Text style={styles.rocketEmoji}>🚀</Text>
          </View>
          <View style={styles.finsRow}>
            <View style={styles.fin} />
            <View style={styles.fin} />
          </View>
        </View>
        <Animated.View style={[styles.flameWrap, flameStyle]}>
          <LinearGradient colors={['#FFD93D', '#F97316', '#EF4444', 'transparent']} style={styles.flame} />
          <Text style={styles.flameEmoji}>🔥</Text>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'flex-end', height: 280, marginTop: SPACING.md },
  launchPad: { position: 'absolute', bottom: 0, alignItems: 'center', width: '100%' },
  padTop: {
    width: 160,
    height: 24,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    overflow: 'hidden',
    justifyContent: 'space-evenly',
  },
  padStripe: { height: 3, backgroundColor: '#FFD93D', marginHorizontal: 12, borderRadius: 2 },
  padBase: {
    width: 200,
    height: 16,
    backgroundColor: '#1E293B',
    borderBottomLeftRadius: RADIUS.sm,
    borderBottomRightRadius: RADIUS.sm,
    borderWidth: 3,
    borderColor: '#475569',
  },
  trail: { position: 'absolute', bottom: 40, alignItems: 'center' },
  trailRing: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#FFD93D',
  },
  rocketWrap: { alignItems: 'center', marginBottom: 28 },
  rocketBody: { alignItems: 'center' },
  nose: { width: 28, height: 36, borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  hull: {
    width: 72,
    height: 88,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#CBD5E1',
    marginTop: -4,
  },
  window: {
    position: 'absolute',
    top: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#38BDF8',
    borderWidth: 3,
    borderColor: '#0EA5E9',
  },
  rocketEmoji: { fontSize: 36, marginTop: 16 },
  finsRow: { flexDirection: 'row', gap: 48, marginTop: -8 },
  fin: {
    width: 0,
    height: 0,
    borderLeftWidth: 14,
    borderRightWidth: 14,
    borderTopWidth: 22,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#EF4444',
  },
  flameWrap: { alignItems: 'center', marginTop: -4 },
  flame: { width: 36, height: 56, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  flameEmoji: { fontSize: 28, marginTop: -8, textAlign: 'center' },
});
