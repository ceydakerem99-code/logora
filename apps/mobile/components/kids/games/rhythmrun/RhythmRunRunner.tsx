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
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { RunnerState } from './rhythmRunUtils';

interface RhythmRunRunnerProps {
  state: RunnerState;
  pacing: 'good' | 'bad' | 'idle';
}

export function RhythmRunRunner({ state, pacing }: RhythmRunRunnerProps) {
  const runBounce = useSharedValue(0);
  const runX = useSharedValue(0);
  const tripRot = useSharedValue(0);
  const tripY = useSharedValue(0);
  const pathScroll = useSharedValue(0);

  useEffect(() => {
    if (state === 'running' && pacing === 'good') {
      runBounce.value = withRepeat(
        withSequence(withTiming(-10, { duration: 180 }), withTiming(0, { duration: 180 })),
        -1,
        true
      );
      runX.value = withRepeat(
        withSequence(withTiming(8, { duration: 180 }), withTiming(0, { duration: 180 })),
        -1,
        true
      );
      pathScroll.value = withRepeat(withTiming(-60, { duration: 400, easing: Easing.linear }), -1, false);
      tripRot.value = withSpring(0);
      tripY.value = withSpring(0);
    } else if (state === 'tripping' || pacing === 'bad') {
      runBounce.value = withSpring(0);
      runX.value = withSpring(0);
      tripRot.value = withSequence(withTiming(35, { duration: 200 }), withSpring(0));
      tripY.value = withSequence(withTiming(24, { duration: 200 }), withSpring(0));
      pathScroll.value = withTiming(0);
    } else {
      runBounce.value = withSpring(0);
      runX.value = withSpring(0);
      tripRot.value = withSpring(0);
      tripY.value = withSpring(0);
      pathScroll.value = withSpring(0);
    }
  }, [state, pacing]);

  const runnerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: runX.value },
      { translateY: runBounce.value + tripY.value },
      { rotate: `${tripRot.value}deg` },
    ],
  }));

  const pathStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pathScroll.value }],
  }));

  return (
    <View style={styles.stage}>
      <Animated.View style={[styles.pathWrap, pathStyle]}>
        <LinearGradient colors={['#0EA5E9', '#38BDF8', '#7DD3FC']} style={styles.waterPath} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <View key={i} style={[styles.laneDash, { left: i * 48 + 10 }]} />
          ))}
        </LinearGradient>
      </Animated.View>

      <Animated.View style={[styles.runner, runnerStyle]}>
        <Text style={styles.runnerEmoji}>{state === 'tripping' ? '💫' : '🏃'}</Text>
        {state === 'running' && pacing === 'good' && <Text style={styles.speedLines}>💨</Text>}
      </Animated.View>

      <View style={styles.rippleRow}>
        <Text style={styles.ripple}>🫧</Text>
        <Text style={styles.ripple}>🫧</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { height: 200, marginHorizontal: SPACING.lg, marginTop: SPACING.lg, justifyContent: 'flex-end' },
  pathWrap: { position: 'absolute', bottom: 40, left: -20, right: -20 },
  waterPath: {
    height: 56,
    borderRadius: RADIUS.lg,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  laneDash: {
    position: 'absolute',
    width: 24,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderRadius: 2,
  },
  runner: { alignSelf: 'center', marginBottom: 52, alignItems: 'center' },
  runnerEmoji: { fontSize: 52 },
  speedLines: { fontSize: 20, marginTop: -8 },
  rippleRow: { position: 'absolute', bottom: 28, alignSelf: 'center', flexDirection: 'row', gap: 40, opacity: 0.7 },
  ripple: { fontSize: 18 },
});
