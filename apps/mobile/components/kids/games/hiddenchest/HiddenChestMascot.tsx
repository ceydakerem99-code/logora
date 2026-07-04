import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { MascotCharacter } from '../../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState } from '../../../../lib/kids/mascot';

interface HiddenChestMascotProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
  exploreX: number;
  exploreY: number;
}

export function HiddenChestMascot({ mascot, message, state = 'guiding', exploreX, exploreY }: HiddenChestMascotProps) {
  const walk = useSharedValue(0);
  const bob = useSharedValue(0);

  useEffect(() => {
    walk.value = withRepeat(
      withSequence(withTiming(6, { duration: 400 }), withTiming(-6, { duration: 400 })),
      -1,
      true
    );
    bob.value = withRepeat(
      withSequence(withTiming(-4, { duration: 900 }), withTiming(0, { duration: 900 })),
      -1,
      true
    );
  }, []);

  const anim = useAnimatedStyle(() => ({
    transform: [{ translateX: walk.value }, { translateY: bob.value }],
  }));

  return (
    <Animated.View style={[styles.wrap, { left: `${exploreX * 100}%`, top: `${exploreY * 100}%` }, anim]}>
      <View style={styles.bubble}>
        <Text style={styles.message} numberOfLines={2}>{message}</Text>
      </View>
      <MascotCharacter type={mascot} size="sm" state={state} showShadow />
      <Text style={styles.compass}>🧭</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    alignItems: 'center',
    marginLeft: -30,
    marginTop: -40,
    zIndex: 8,
  },
  bubble: {
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginBottom: 4,
    maxWidth: 90,
    borderWidth: 2,
    borderColor: '#EAB30844',
  },
  message: { fontSize: 9, fontWeight: '700', color: '#78350F', textAlign: 'center', lineHeight: 12 },
  compass: { fontSize: 12, marginTop: 2 },
});
