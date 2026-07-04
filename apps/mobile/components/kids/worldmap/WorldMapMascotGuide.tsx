import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { MascotCharacter } from '../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';

interface WorldMapMascotGuideProps {
  mascot: MascotType;
  message: string;
  align: 'left' | 'right';
}

export function WorldMapMascotGuide({ mascot, message, align }: WorldMapMascotGuideProps) {
  const bounce = useSharedValue(0);
  const point = useSharedValue(0);

  useEffect(() => {
    bounce.value = withRepeat(
      withSequence(withTiming(-6, { duration: 1200 }), withTiming(0, { duration: 1200 })),
      -1,
      true
    );
    point.value = withRepeat(
      withSequence(withTiming(6, { duration: 600 }), withTiming(0, { duration: 600 })),
      -1,
      true
    );
  }, []);

  const mascotAnim = useAnimatedStyle(() => ({ transform: [{ translateY: bounce.value }] }));
  const arrowAnim = useAnimatedStyle(() => ({
    transform: [{ translateX: align === 'left' ? point.value : -point.value }],
  }));

  return (
    <View style={[styles.wrap, align === 'left' ? styles.alignLeft : styles.alignRight]}>
      <Animated.View style={[styles.bubble, arrowAnim]}>
        <Text style={styles.message} numberOfLines={2}>{message}</Text>
        <Text style={styles.arrow}>{align === 'left' ? '👉' : '👈'}</Text>
      </Animated.View>
      <Animated.View style={mascotAnim}>
        <MascotCharacter type={mascot} size="lg" state="idle" showShadow />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    marginVertical: SPACING.md,
    width: '100%',
  },
  alignLeft: { justifyContent: 'flex-start' },
  alignRight: { justifyContent: 'flex-end', flexDirection: 'row-reverse' },
  bubble: {
    flex: 1,
    maxWidth: '55%',
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: '#6C63FF44',
  },
  message: { fontSize: 13, fontWeight: '700', color: '#1F2937', lineHeight: 18 },
  arrow: { fontSize: 16, marginTop: 4 },
});
