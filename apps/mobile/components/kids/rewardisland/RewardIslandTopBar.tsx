import { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SPACING, RADIUS } from '@logora/shared/design';

interface RewardIslandTopBarProps {
  coins: number;
}

export function RewardIslandTopBar({ coins }: RewardIslandTopBarProps) {
  const router = useRouter();
  const glow = useSharedValue(0.4);

  useEffect(() => {
    glow.value = withRepeat(
      withSequence(withTiming(1, { duration: 900 }), withTiming(0.35, { duration: 900 })),
      -1,
      true
    );
  }, []);

  const coinGlow = useAnimatedStyle(() => ({
    shadowOpacity: glow.value,
    transform: [{ scale: 0.98 + glow.value * 0.04 }],
  }));

  return (
    <View style={styles.wrap}>
      <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
        <Ionicons name="chevron-back" size={26} color="#fff" />
      </Pressable>

      <View style={styles.titleBlock}>
        <Text style={styles.title}>🏝️ Ödül Adası</Text>
        <Text style={styles.subtitle}>Hazine · Oyuncaklar · Sihir</Text>
      </View>

      <Animated.View style={[styles.coinPill, coinGlow]}>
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
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: { flex: 1, alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '900', color: '#fff', textShadowColor: '#00000044', textShadowRadius: 4 },
  subtitle: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  coinPill: {
    borderRadius: RADIUS.pill,
    shadowColor: '#FBBF24',
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 6,
  },
  coinGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: '#FFFFFF66',
    gap: 4,
  },
  coinEmoji: { fontSize: 16 },
  coinValue: { fontSize: 18, fontWeight: '900', color: '#92400E' },
});
