import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { MascotCharacter } from '../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState } from '../../../lib/kids/mascot';

interface RewardIslandMascotProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
  celebrating?: boolean;
}

export function RewardIslandMascot({ mascot, message, state = 'happy', celebrating }: RewardIslandMascotProps) {
  const bounce = useSharedValue(0);
  const confetti = useSharedValue(0);

  useEffect(() => {
    bounce.value = withRepeat(
      withSequence(withTiming(-5, { duration: 700 }), withTiming(0, { duration: 700 })),
      -1,
      true
    );
    if (celebrating) {
      confetti.value = withRepeat(
        withSequence(withTiming(1, { duration: 400 }), withTiming(0.4, { duration: 400 })),
        -1,
        true
      );
    }
  }, [celebrating]);

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bounce.value }],
  }));

  const partyStyle = useAnimatedStyle(() => ({ opacity: celebrating ? confetti.value : 0.6 }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.partyRow, partyStyle]}>
        <Text style={styles.party}>🎉</Text>
        <Text style={styles.party}>✨</Text>
        <Text style={styles.party}>🎈</Text>
      </Animated.View>
      <View style={styles.bubble}>
        <Text style={styles.message} numberOfLines={3}>{message}</Text>
      </View>
      <Animated.View style={mascotStyle}>
        <MascotCharacter type={mascot} size="md" state={celebrating ? 'celebrate' : state} showShadow />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: SPACING.md,
    top: 280,
    alignItems: 'flex-end',
    maxWidth: 130,
    zIndex: 4,
  },
  partyRow: { flexDirection: 'row', gap: 4, marginBottom: 4, marginRight: 20 },
  party: { fontSize: 18 },
  bubble: {
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: '#FBBF2444',
    maxWidth: 120,
  },
  message: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
    lineHeight: 15,
    textAlign: 'center',
  },
});
