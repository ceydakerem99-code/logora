import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { MascotCharacter } from '../../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState } from '../../../../lib/kids/mascot';

interface PaintWordsMascotProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
  isPainting?: boolean;
}

export function PaintWordsMascot({ mascot, message, state = 'guiding', isPainting }: PaintWordsMascotProps) {
  const brushStroke = useSharedValue(0);
  const bob = useSharedValue(0);

  useEffect(() => {
    bob.value = withRepeat(
      withSequence(withTiming(-4, { duration: 1200 }), withTiming(0, { duration: 1200 })),
      -1,
      true
    );
    if (isPainting) {
      brushStroke.value = withRepeat(
        withSequence(withTiming(12, { duration: 300 }), withTiming(-4, { duration: 300 })),
        -1,
        true
      );
    } else {
      brushStroke.value = withTiming(0);
    }
  }, [isPainting]);

  const mascotAnim = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));
  const brushAnim = useAnimatedStyle(() => ({ transform: [{ translateX: brushStroke.value }, { rotate: '-20deg' }] }));

  return (
    <View style={styles.wrap}>
      <View style={styles.bubble}>
        <Text style={styles.message} numberOfLines={3}>{message}</Text>
      </View>
      <Animated.View style={[styles.brushRow, mascotAnim]}>
        <Animated.Text style={[styles.brush, brushAnim]}>🖌️</Animated.Text>
        <MascotCharacter type={mascot} size="sm" state={state} showShadow />
      </Animated.View>
      {isPainting && <Text style={styles.splash}>🎨💦</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: SPACING.md,
    bottom: 150,
    alignItems: 'flex-start',
    zIndex: 5,
  },
  bubble: {
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: '#F9731644',
    maxWidth: 120,
  },
  message: { fontSize: 11, fontWeight: '700', color: '#78350F', lineHeight: 15, textAlign: 'center' },
  brushRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 8 },
  brush: { fontSize: 28 },
  splash: { fontSize: 14, marginTop: 4, marginLeft: 20 },
});
