import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { MascotCharacter } from '../../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState } from '../../../../lib/kids/mascot';

interface PuzzleBossMascotProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
}

export function PuzzleBossMascot({ mascot, message, state = 'guiding' }: PuzzleBossMascotProps) {
  const ready = useSharedValue(0);
  const sword = useSharedValue(0);

  useEffect(() => {
    ready.value = withRepeat(
      withSequence(withTiming(4, { duration: 800 }), withTiming(0, { duration: 800 })),
      -1,
      true
    );
    sword.value = withRepeat(
      withSequence(withTiming(-6, { duration: 1200 }), withTiming(0, { duration: 1200 })),
      -1,
      true
    );
  }, []);

  const bounceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: ready.value }],
  }));

  const swordStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sword.value}deg` }],
  }));

  return (
    <View style={styles.wrap}>
      <Animated.Text style={[styles.sword, swordStyle]}>⚔️</Animated.Text>
      <View style={styles.bubble}>
        <Text style={styles.readyLabel}>Hazır!</Text>
        <Text style={styles.message} numberOfLines={3}>
          {message}
        </Text>
      </View>
      <Animated.View style={bounceStyle}>
        <MascotCharacter type={mascot} size="md" state={state} showShadow />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: SPACING.md,
    bottom: 150,
    alignItems: 'flex-end',
    maxWidth: 140,
    zIndex: 5,
  },
  sword: {
    fontSize: 28,
    marginBottom: 4,
    marginRight: 36,
  },
  bubble: {
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: '#DC262644',
    maxWidth: 130,
  },
  readyLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#DC2626',
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 4,
  },
  message: {
    fontSize: 11,
    fontWeight: '700',
    color: '#451A03',
    lineHeight: 15,
    textAlign: 'center',
  },
});
