import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { MascotCharacter } from '../../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState } from '../../../../lib/kids/mascot';

interface StoryKeeperMascotProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
  reading?: boolean;
}

export function StoryKeeperMascot({ mascot, message, state = 'guiding', reading }: StoryKeeperMascotProps) {
  const bob = useSharedValue(0);
  const bookBob = useSharedValue(0);

  useEffect(() => {
    bob.value = withRepeat(
      withSequence(withTiming(-5, { duration: 1300 }), withTiming(0, { duration: 1300 })),
      -1,
      true
    );
    if (reading) {
      bookBob.value = withRepeat(
        withSequence(withTiming(4, { duration: 350 }), withTiming(0, { duration: 350 })),
        -1,
        true
      );
    } else {
      bookBob.value = withTiming(0);
    }
  }, [reading]);

  const mascotAnim = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));
  const readAnim = useAnimatedStyle(() => ({ transform: [{ translateY: bookBob.value }] }));

  return (
    <View style={styles.wrap}>
      <View style={styles.readRow}>
        <Animated.Text style={[styles.miniBook, readAnim]}>📖</Animated.Text>
        <Text style={styles.readLabel}>{reading ? 'Okunuyor...' : 'Hikâye Bekçisi'}</Text>
      </View>
      <View style={styles.bubble}>
        <Text style={styles.message} numberOfLines={4}>{message}</Text>
      </View>
      <Animated.View style={mascotAnim}>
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
    alignItems: 'center',
    maxWidth: 130,
    zIndex: 5,
  },
  readRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  miniBook: { fontSize: 20 },
  readLabel: { fontSize: 10, fontWeight: '900', color: '#FFD93D' },
  bubble: {
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: '#8B5CF644',
    maxWidth: 125,
  },
  message: { fontSize: 11, fontWeight: '700', color: '#4C1D95', lineHeight: 15, textAlign: 'center' },
});
