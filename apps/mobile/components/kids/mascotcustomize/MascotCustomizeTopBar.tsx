import { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SPACING, RADIUS } from '@logora/shared/design';

interface MascotCustomizeTopBarProps {
  coins: number;
}

export function MascotCustomizeTopBar({ coins }: MascotCustomizeTopBarProps) {
  const router = useRouter();
  const glow = useSharedValue(0.4);

  useEffect(() => {
    glow.value = withRepeat(
      withSequence(withTiming(1, { duration: 900 }), withTiming(0.35, { duration: 900 })),
      -1,
      true
    );
  }, []);

  const coinStyle = useAnimatedStyle(() => ({
    shadowOpacity: glow.value,
    transform: [{ scale: 0.98 + glow.value * 0.03 }],
  }));

  return (
    <View style={styles.wrap}>
      <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
        <Ionicons name="chevron-back" size={26} color="#7C3AED" />
      </Pressable>

      <Text style={styles.title}>Maskotunu Özelleştir</Text>

      <Animated.View style={[styles.coinPill, coinStyle]}>
        <LinearGradient colors={['#FDE68A', '#FBBF24']} style={styles.coinGrad}>
          <Text style={styles.coinEmoji}>🪙</Text>
          <Text style={styles.coinValue}>{coins}</Text>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFFCC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#DDD6FE',
  },
  title: { flex: 1, fontSize: 17, fontWeight: '900', color: '#5B21B6', textAlign: 'center' },
  coinPill: {
    borderRadius: RADIUS.pill,
    shadowColor: '#FBBF24',
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
  },
  coinGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    gap: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF88',
  },
  coinEmoji: { fontSize: 14 },
  coinValue: { fontSize: 16, fontWeight: '900', color: '#92400E' },
});
