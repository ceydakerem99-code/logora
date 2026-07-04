import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { MascotCharacter } from '../../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState } from '../../../../lib/kids/mascot';

interface CrystalMatchMascotProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
}

export function CrystalMatchMascot({ mascot, message, state = 'guiding' }: CrystalMatchMascotProps) {
  const point = useSharedValue(0);
  const bounce = useSharedValue(0);

  useEffect(() => {
    point.value = withRepeat(
      withSequence(withTiming(8, { duration: 500 }), withTiming(0, { duration: 500 })),
      -1,
      true
    );
    bounce.value = withRepeat(
      withSequence(withTiming(-4, { duration: 1200 }), withTiming(0, { duration: 1200 })),
      -1,
      true
    );
  }, []);

  const pointStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: point.value }],
  }));

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bounce.value }],
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.pointRow, pointStyle]}>
        <Text style={styles.pointEmoji}>👆</Text>
        <Text style={styles.pointLabel}>Kristali eşleştir!</Text>
      </Animated.View>
      <View style={styles.bubble}>
        <Text style={styles.message} numberOfLines={3}>{message}</Text>
      </View>
      <Animated.View style={mascotStyle}>
        <MascotCharacter type={mascot} size="md" state={state} showShadow />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: SPACING.md,
    bottom: 150,
    alignItems: 'flex-start',
    maxWidth: 140,
    zIndex: 5,
  },
  pointRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4, marginLeft: 40 },
  pointEmoji: { fontSize: 22 },
  pointLabel: { fontSize: 11, fontWeight: '800', color: '#FFD93D' },
  bubble: {
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: '#10B98144',
    maxWidth: 130,
  },
  message: {
    fontSize: 11,
    fontWeight: '700',
    color: '#064E3B',
    lineHeight: 15,
    textAlign: 'center',
  },
});
