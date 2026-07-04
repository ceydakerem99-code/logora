import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { BouncePressable } from './BouncePressable';
import type { ShopItem } from '../../../lib/kids/rewards/types';
import { HOME } from './homeTheme';

interface KidsHomeRewardPreviewProps {
  nextReward: ShopItem | null;
  coins: number;
}

export function KidsHomeRewardPreview({ nextReward, coins }: KidsHomeRewardPreviewProps) {
  const router = useRouter();
  const shake = useSharedValue(0);

  const cost = nextReward?.cost ?? 100;
  const progress = Math.min(1, coins / Math.max(1, cost));
  const displayCurrent = Math.min(coins, cost);
  const rewardName = nextReward?.name ?? 'Efsanevi Oyuncak Sandığı';

  useEffect(() => {
    shake.value = withRepeat(
      withSequence(
        withTiming(3, { duration: 90 }),
        withTiming(-3, { duration: 90 }),
        withTiming(0, { duration: 90 }),
        withTiming(0, { duration: 2600 }),
      ),
      -1,
      false,
    );
  }, []);

  const chestStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${shake.value}deg` }],
  }));

  return (
    <BouncePressable onPress={() => router.push('/(child)/reward-island' as any)} style={styles.wrap}>
      <LinearGradient colors={['#DDD6FE', '#C4B5FD', '#A78BFA']} style={styles.banner}>
        <Animated.Text style={[styles.chest, chestStyle]}>🎁</Animated.Text>

        <View style={styles.body}>
          <Text style={styles.label}>Sıradaki Büyük Ödül</Text>
          <Text style={styles.name} numberOfLines={2}>{rewardName}</Text>
          <View style={styles.trackRow}>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${progress * 100}%` }]} />
            </View>
            <Text style={styles.coinIcon}>🪙</Text>
          </View>
          <Text style={styles.progressText}>{displayCurrent} / {cost}</Text>
        </View>

        <View style={styles.go}>
          <Text style={styles.goArrow}>→</Text>
        </View>
      </LinearGradient>
    </BouncePressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 20,
    marginBottom: 32,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: HOME.lavenderDeep,
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    gap: 14,
  },
  chest: { fontSize: 52 },
  body: { flex: 1, minWidth: 0 },
  label: { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.9)', marginBottom: 4 },
  name: { fontSize: 15, fontWeight: '900', color: HOME.white, marginBottom: 10, lineHeight: 20 },
  trackRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: {
    flex: 1,
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: HOME.yellow,
    borderRadius: 5,
  },
  coinIcon: { fontSize: 16 },
  progressText: { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.9)', marginTop: 4 },
  go: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: HOME.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goArrow: { fontSize: 20, fontWeight: '900', color: HOME.lavenderDeep },
});
