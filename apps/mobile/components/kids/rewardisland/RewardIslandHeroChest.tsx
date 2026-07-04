import { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import type { ChestRarity } from '../../../lib/kids/rewards';
import { CHEST_RARITY_COLORS } from '../../../lib/kids/rewards';
import { SPACING, RADIUS } from '@logora/shared/design';
import { HERO_CHEST_COSTS, RARITY_ORDER, RARITY_EMOJI, RARITY_LABELS } from './rewardIslandUtils';

interface RewardIslandHeroChestProps {
  selectedRarity: ChestRarity;
  onSelectRarity: (r: ChestRarity) => void;
  onOpen: () => void;
  opening: boolean;
  coins: number;
}

export function RewardIslandHeroChest({
  selectedRarity,
  onSelectRarity,
  onOpen,
  opening,
  coins,
}: RewardIslandHeroChestProps) {
  const bounce = useSharedValue(0);
  const lid = useSharedValue(0);
  const shimmer = useSharedValue(0.3);

  const cost = HERO_CHEST_COSTS[selectedRarity];
  const canAfford = coins >= cost;
  const color = CHEST_RARITY_COLORS[selectedRarity];

  useEffect(() => {
    if (opening) {
      lid.value = withSequence(withTiming(-28, { duration: 350 }), withSpring(-12));
      bounce.value = withSequence(withSpring(1.15), withSpring(1));
    } else {
      lid.value = withSpring(0);
      bounce.value = withRepeat(
        withSequence(withTiming(-6, { duration: 1400 }), withTiming(0, { duration: 1400 })),
        -1,
        true
      );
      shimmer.value = withRepeat(
        withSequence(withTiming(0.85, { duration: 1000 }), withTiming(0.25, { duration: 1000 })),
        -1,
        true
      );
    }
  }, [opening, selectedRarity]);

  const chestStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bounce.value }, { scale: opening ? 1.05 : 1 }],
  }));

  const lidStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: lid.value }, { rotate: `${lid.value * -0.8}deg` }],
  }));

  const glowStyle = useAnimatedStyle(() => ({ opacity: shimmer.value }));

  return (
    <View style={styles.wrap}>
      <View style={styles.rarityRow}>
        {RARITY_ORDER.map((r) => (
          <Pressable
            key={r}
            onPress={() => onSelectRarity(r)}
            style={[styles.rarityChip, selectedRarity === r && { borderColor: CHEST_RARITY_COLORS[r], backgroundColor: `${CHEST_RARITY_COLORS[r]}33` }]}
          >
            <Text style={[styles.rarityChipText, { color: selectedRarity === r ? CHEST_RARITY_COLORS[r] : '#fff' }]}>
              {RARITY_LABELS[r]}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={onOpen} disabled={opening || !canAfford}>
        <Animated.View style={[styles.chestArea, chestStyle]}>
          <Animated.View style={[styles.glow, { backgroundColor: color }, glowStyle]} />
          <Animated.View style={lidStyle}>
            <Text style={styles.lid}>{RARITY_EMOJI[selectedRarity]}</Text>
          </Animated.View>
          <View style={[styles.chestBody, { borderColor: color }]}>
            <LinearGradient colors={[`${color}CC`, '#78350F']} style={StyleSheet.absoluteFill} />
            <Text style={styles.chestEmoji}>🧰</Text>
          </View>
          <Text style={[styles.rarityLabel, { color }]}>{RARITY_LABELS[selectedRarity]}</Text>
        </Animated.View>
      </Pressable>

      <Text style={styles.tapHint}>
        {opening ? 'Hazine açılıyor...' : canAfford ? `Sandığa dokun · ${cost} 🪙` : `${cost - coins} jeton daha gerekli`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: SPACING.md },
  rarityRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginBottom: SPACING.md, paddingHorizontal: SPACING.lg },
  rarityChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  rarityChipText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  chestArea: { alignItems: 'center', minHeight: 140 },
  glow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    top: 0,
  },
  lid: { fontSize: 36, marginBottom: -8, zIndex: 2 },
  chestBody: {
    width: 120,
    height: 90,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    overflow: 'hidden',
  },
  chestEmoji: { fontSize: 48, zIndex: 1 },
  rarityLabel: { marginTop: SPACING.sm, fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
  tapHint: {
    marginTop: SPACING.sm,
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.92)',
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
  },
});
