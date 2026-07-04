import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { MascotCharacter } from '../../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState } from '../../../../lib/kids/mascot';

interface LostLetterMascotProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
  searchX?: number;
}

export function LostLetterMascot({ mascot, message, state = 'guiding', searchX = 0.3 }: LostLetterMascotProps) {
  const sweep = useSharedValue(-30);
  const beam = useSharedValue(0.5);
  const walk = useSharedValue(0);

  useEffect(() => {
    sweep.value = withRepeat(
      withSequence(withTiming(35, { duration: 2200 }), withTiming(-35, { duration: 2200 })),
      -1,
      true
    );
    beam.value = withRepeat(
      withSequence(withTiming(0.85, { duration: 900 }), withTiming(0.35, { duration: 900 })),
      -1,
      true
    );
    walk.value = withRepeat(
      withSequence(withTiming(3, { duration: 800 }), withTiming(-3, { duration: 800 })),
      -1,
      true
    );
  }, []);

  const flashlightStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sweep.value}deg` }],
    opacity: beam.value,
  }));

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: walk.value }],
  }));

  const leftPercent = `${Math.max(8, Math.min(72, searchX * 100 - 10))}%`;

  return (
    <View style={[styles.wrap, { left: leftPercent }]}>
      <View style={styles.bubble}>
        <Text style={styles.message} numberOfLines={3}>
          {message}
        </Text>
      </View>

      <Animated.View style={[styles.flashlightRow, mascotStyle]}>
        <Animated.View style={[styles.beam, flashlightStyle]}>
          <View style={styles.beamCone} />
          <Text style={styles.torch}>🔦</Text>
        </Animated.View>
        <MascotCharacter type={mascot} size="md" state={state} showShadow />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    bottom: 148,
    alignItems: 'flex-start',
    maxWidth: 150,
    zIndex: 6,
  },
  bubble: {
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: '#10B98144',
    maxWidth: 140,
  },
  message: {
    fontSize: 11,
    fontWeight: '700',
    color: '#064E3B',
    lineHeight: 15,
    textAlign: 'center',
  },
  flashlightRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  beam: { alignItems: 'center', marginBottom: 12, marginRight: -8 },
  beamCone: {
    position: 'absolute',
    bottom: 16,
    left: 8,
    width: 40,
    height: 50,
    backgroundColor: '#FDE68A55',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    transform: [{ rotate: '25deg' }],
  },
  torch: { fontSize: 26, zIndex: 2 },
});
