import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { MascotCharacter } from '../mascot/MascotCharacter';
import { SPACING, RADIUS, SHADOW } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';

interface KidsHomeMascotCardProps {
  message: string;
  mascot?: MascotType;
}

export function KidsHomeMascotCard({ message, mascot = 'lion' }: KidsHomeMascotCardProps) {
  const float = useSharedValue(0);
  const bubbleScale = useSharedValue(1);

  useEffect(() => {
    float.value = withRepeat(
      withSequence(withTiming(-6, { duration: 1500 }), withTiming(0, { duration: 1500 })),
      -1,
      true
    );
    bubbleScale.value = withRepeat(
      withSequence(withTiming(1.03, { duration: 800 }), withTiming(1, { duration: 800 })),
      -1,
      true
    );
  }, []);

  const mascotAnim = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));
  const bubbleAnim = useAnimatedStyle(() => ({ transform: [{ scale: bubbleScale.value }] }));

  return (
    <View style={[styles.wrap, SHADOW.card]}>
      <View style={styles.card}>
        <Animated.View style={[styles.bubble, bubbleAnim]}>
          <View style={styles.bubbleTail} />
          <Text style={styles.speech}>{message}</Text>
        </Animated.View>

        <Animated.View style={[styles.mascotWrap, mascotAnim]}>
          <MascotCharacter type={mascot} size="xl" state="idle" showShadow />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xxxl + 16,
    borderRadius: RADIUS.card,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#6C63FF22',
  },
  bubble: {
    backgroundColor: '#6C63FF',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.lg,
    maxWidth: '100%',
    ...SHADOW.soft,
  },
  bubbleTail: {
    position: 'absolute',
    bottom: -10,
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#6C63FF',
  },
  speech: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 22,
  },
  mascotWrap: { marginTop: SPACING.sm },
});
