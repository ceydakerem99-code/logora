import { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SHADOW, RADIUS, SPACING, TYPOGRAPHY, ANIMATION } from '@logora/shared/design';

interface LogoraRewardChestProps {
  onPress?: () => void;
  label?: string;
  size?: 'md' | 'lg';
}

export function LogoraRewardChest({ onPress, label = 'Hazine Sandığı', size = 'lg' }: LogoraRewardChestProps) {
  const floatY = useSharedValue(0);
  const glow = useSharedValue(0.6);

  useEffect(() => {
    floatY.value = withRepeat(
      withSequence(withTiming(-8, { duration: 1200 }), withTiming(0, { duration: 1200 })),
      -1,
      true
    );
    glow.value = withRepeat(
      withSequence(withTiming(1, { duration: 800 }), withTiming(0.5, { duration: 800 })),
      -1,
      true
    );
  }, []);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
  }));

  const box = size === 'lg' ? 120 : 88;

  return (
    <Pressable onPress={onPress} style={styles.wrap}>
      <Animated.View style={[styles.glowRing, glowStyle, { width: box + 40, height: box + 40, borderRadius: (box + 40) / 2 }]} />
      <Animated.View style={floatStyle}>
        <LinearGradient
          colors={['#FFD93D', '#FF9800', '#E65100']}
          style={[styles.chest, { width: box, height: box * 0.85, borderRadius: RADIUS.md }, SHADOW.glow]}
        >
          <Text style={{ fontSize: size === 'lg' ? 52 : 40 }}>📦</Text>
          <View style={styles.sparkle}>
            <Text style={styles.sparkleText}>✨</Text>
          </View>
        </LinearGradient>
      </Animated.View>
      <Text style={[TYPOGRAPHY.bodyBold, styles.label]}>{label}</Text>
      <Text style={TYPOGRAPHY.caption}>Dokunarak aç!</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: SPACING.xl },
  glowRing: {
    position: 'absolute',
    top: SPACING.xl,
    backgroundColor: '#FFD93D33',
  },
  chest: { alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#FFF8E1' },
  sparkle: { position: 'absolute', top: -8, right: -8 },
  sparkleText: { fontSize: 24 },
  label: { marginTop: SPACING.md, color: '#B45309' },
});
