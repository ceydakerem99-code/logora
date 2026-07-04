import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { MascotCharacter } from '../../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState } from '../../../../lib/kids/mascot';

interface RocketVoiceMascotProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
}

export function RocketVoiceMascot({ mascot, message, state = 'guiding' }: RocketVoiceMascotProps) {
  const bounce = useSharedValue(0);
  const wiggle = useSharedValue(0);

  useEffect(() => {
    bounce.value = withRepeat(
      withSequence(withTiming(-5, { duration: 1300 }), withTiming(0, { duration: 1300 })),
      -1,
      true
    );
    wiggle.value = withRepeat(
      withSequence(withTiming(4, { duration: 800 }), withTiming(-4, { duration: 800 })),
      -1,
      true
    );
  }, []);

  const mascotAnim = useAnimatedStyle(() => ({ transform: [{ translateY: bounce.value }] }));
  const bubbleAnim = useAnimatedStyle(() => ({ transform: [{ rotate: `${wiggle.value * 0.3}deg` }] }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.bubble, bubbleAnim]}>
        <Text style={styles.message} numberOfLines={3}>{message}</Text>
        <View style={styles.bubbleTail} />
      </Animated.View>
      <Animated.View style={mascotAnim}>
        <MascotCharacter type={mascot} size="md" state={state} showShadow />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: SPACING.md,
    top: '38%',
    alignItems: 'center',
    width: 120,
    zIndex: 5,
  },
  bubble: {
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: '#6C63FF44',
    maxWidth: 118,
  },
  message: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1F2937',
    lineHeight: 15,
    textAlign: 'center',
  },
  bubbleTail: {
    position: 'absolute',
    bottom: -8,
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FFFFFFEE',
  },
});
