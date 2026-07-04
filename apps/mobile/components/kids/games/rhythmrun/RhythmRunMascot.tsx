import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { MascotCharacter } from '../../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState } from '../../../../lib/kids/mascot';
import type { RunnerState } from './rhythmRunUtils';

interface RhythmRunMascotProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
  runnerState: RunnerState;
  pacing: 'good' | 'bad' | 'idle';
}

export function RhythmRunMascot({ mascot, message, state = 'guiding', runnerState, pacing }: RhythmRunMascotProps) {
  const runX = useSharedValue(0);
  const runY = useSharedValue(0);
  const trip = useSharedValue(0);

  useEffect(() => {
    if (runnerState === 'running' && pacing === 'good') {
      runX.value = withRepeat(
        withSequence(withTiming(6, { duration: 180 }), withTiming(0, { duration: 180 })),
        -1,
        true
      );
      runY.value = withRepeat(
        withSequence(withTiming(-5, { duration: 180 }), withTiming(0, { duration: 180 })),
        -1,
        true
      );
      trip.value = withTiming(0);
    } else if (runnerState === 'tripping' || pacing === 'bad') {
      runX.value = withTiming(0);
      trip.value = withSequence(withTiming(1, { duration: 180 }), withTiming(0, { duration: 300 }));
    } else {
      runX.value = withTiming(0);
      runY.value = withTiming(0);
      trip.value = withTiming(0);
    }
  }, [runnerState, pacing]);

  const anim = useAnimatedStyle(() => ({
    transform: [{ translateX: runX.value }, { translateY: runY.value + trip.value * 16 }, { rotate: `${trip.value * 20}deg` }],
  }));

  return (
    <View style={styles.wrap}>
      <View style={styles.bubble}>
        <Text style={styles.message} numberOfLines={3}>{message}</Text>
      </View>
      <Animated.View style={anim}>
        <MascotCharacter type={mascot} size="sm" state={state} showShadow />
      </Animated.View>
      {runnerState === 'running' && pacing === 'good' && <Text style={styles.cheer}>💨</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: 210,
    alignItems: 'center',
    zIndex: 5,
  },
  bubble: {
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: '#7C3AED44',
    maxWidth: 110,
  },
  message: { fontSize: 10, fontWeight: '700', color: '#4C1D95', lineHeight: 14, textAlign: 'center' },
  cheer: { fontSize: 16, marginTop: 2 },
});
