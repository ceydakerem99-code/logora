import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { SPACING, RADIUS, SHADOW, TYPOGRAPHY } from '@logora/shared/design';
import { CHILD_THEME } from '@logora/shared/design';

interface LogoraChildHeaderProps {
  streak?: number;
  coins?: number;
  stars?: number;
  childName?: string;
}

export function LogoraChildHeader({ streak = 0, coins = 0, stars = 0, childName }: LogoraChildHeaderProps) {
  const router = useRouter();
  const bounce = useSharedValue(0);

  useEffect(() => {
    bounce.value = withRepeat(
      withSequence(withTiming(-3, { duration: 900 }), withTiming(0, { duration: 900 })),
      -1,
      true
    );
  }, []);

  const mascotAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: bounce.value }],
  }));

  const c = CHILD_THEME.colors;

  return (
    <View style={styles.bar}>
      <Animated.View style={[styles.mascotWrap, mascotAnim]}>
        <Text style={styles.mascot}>🦁</Text>
      </Animated.View>

      <View style={styles.stats}>
        <View style={[styles.pill, { backgroundColor: '#FFF4E6' }]}>
          <Text>🔥</Text>
          <Text style={[styles.pillText, { color: '#EA580C' }]}>{streak}</Text>
        </View>
        <View style={[styles.pill, { backgroundColor: c.primary }]}>
          <Text>🪙</Text>
          <Text style={[styles.pillText, { color: '#fff' }]}>{coins}</Text>
        </View>
        <View style={[styles.pill, { backgroundColor: c.accent }]}>
          <Text>⭐</Text>
          <Text style={[styles.pillText, { color: c.textPrimary }]}>{stars}</Text>
        </View>
      </View>

      <Pressable onPress={() => router.push('/(child)/notifications')} style={styles.bell}>
        <Ionicons name="notifications" size={22} color={c.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: CHILD_THEME.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: CHILD_THEME.colors.border,
  },
  mascotWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: CHILD_THEME.colors.accent + '44',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  mascot: { fontSize: 26 },
  stats: { flex: 1, flexDirection: 'row', gap: SPACING.sm, justifyContent: 'center' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    ...SHADOW.soft,
  },
  pillText: { fontSize: 14, fontWeight: '800' },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: CHILD_THEME.colors.primary + '18',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },
});

export function LogoraParentHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const c = CHILD_THEME.colors;
  return (
    <View style={parentStyles.header}>
      <Text style={TYPOGRAPHY.h2}>{title}</Text>
      {subtitle && <Text style={[TYPOGRAPHY.caption, { marginTop: SPACING.xs }]}>{subtitle}</Text>}
    </View>
  );
}

const parentStyles = StyleSheet.create({
  header: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.lg },
});
