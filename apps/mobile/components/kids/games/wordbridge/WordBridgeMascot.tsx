import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { MascotCharacter } from '../../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState } from '../../../../lib/kids/mascot';

interface WordBridgeMascotProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
  jumping: boolean;
  bridgeComplete: boolean;
}

export function WordBridgeMascot({ mascot, message, state = 'guiding', jumping, bridgeComplete }: WordBridgeMascotProps) {
  const jump = useSharedValue(0);
  const walk = useSharedValue(0);

  useEffect(() => {
    if (jumping || bridgeComplete) {
      jump.value = withRepeat(
        withSequence(withTiming(-18, { duration: 350 }), withTiming(0, { duration: 350 })),
        bridgeComplete ? 4 : 2,
        false
      );
    }
    walk.value = withRepeat(
      withSequence(withTiming(6, { duration: 900 }), withTiming(-4, { duration: 900 })),
      -1,
      true
    );
  }, [jumping, bridgeComplete]);

  const mascotAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: jump.value }, { translateX: walk.value }],
  }));

  return (
    <View style={[styles.wrap, bridgeComplete && styles.wrapOnBridge]}>
      <View style={styles.bubble}>
        <Text style={styles.message} numberOfLines={3}>{message}</Text>
      </View>
      <Animated.View style={mascotAnim}>
        <MascotCharacter type={mascot} size="md" state={state} showShadow />
      </Animated.View>
      {bridgeComplete && <Text style={styles.celebrate}>🎉 Köprü tamamlandı!</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: 200,
    alignItems: 'center',
    zIndex: 6,
  },
  wrapOnBridge: { bottom: 230 },
  bubble: {
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: '#EC489944',
    maxWidth: 120,
  },
  message: { fontSize: 11, fontWeight: '700', color: '#831843', lineHeight: 15, textAlign: 'center' },
  celebrate: { fontSize: 11, fontWeight: '900', color: '#FFD93D', marginTop: 4, textAlign: 'center' },
});
