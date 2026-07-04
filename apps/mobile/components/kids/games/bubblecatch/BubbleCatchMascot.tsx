import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, Easing } from 'react-native-reanimated';
import { MascotCharacter } from '../../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState } from '../../../../lib/kids/mascot';

interface BubbleCatchMascotProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
}

export function BubbleCatchMascot({ mascot, message, state = 'guiding' }: BubbleCatchMascotProps) {
  const swimX = useSharedValue(0);
  const swimY = useSharedValue(0);
  const tilt = useSharedValue(0);

  useEffect(() => {
    swimX.value = withRepeat(
      withSequence(
        withTiming(14, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        withTiming(-10, { duration: 2200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    swimY.value = withRepeat(
      withSequence(withTiming(-8, { duration: 1400 }), withTiming(6, { duration: 1400 })),
      -1,
      true
    );
    tilt.value = withRepeat(
      withSequence(withTiming(8, { duration: 1800 }), withTiming(-6, { duration: 1800 })),
      -1,
      true
    );
  }, []);

  const swimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: swimX.value }, { translateY: swimY.value }, { rotate: `${tilt.value}deg` }],
  }));

  return (
    <View style={styles.wrap}>
      <View style={styles.bubbleTrail}>
        {[0, 1, 2].map((i) => (
          <Text key={i} style={[styles.trailBubble, { opacity: 0.35 - i * 0.1 }]}>🫧</Text>
        ))}
      </View>
      <Animated.View style={[styles.mascotSwim, swimStyle]}>
        <View style={styles.speechBubble}>
          <Text style={styles.message} numberOfLines={3}>{message}</Text>
        </View>
        <MascotCharacter type={mascot} size="md" state={state} showShadow />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: SPACING.md,
    bottom: 160,
    width: 130,
    zIndex: 5,
  },
  bubbleTrail: { flexDirection: 'row', marginBottom: 4, marginLeft: 40 },
  trailBubble: { fontSize: 14, marginRight: -4 },
  mascotSwim: { alignItems: 'center' },
  speechBubble: {
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: '#0EA5E944',
    maxWidth: 120,
  },
  message: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0C4A6E',
    lineHeight: 15,
    textAlign: 'center',
  },
});
