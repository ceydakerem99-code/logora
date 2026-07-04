import { useEffect } from 'react';
import { View, StyleSheet, Dimensions, Text, Modal, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
  Easing,
  ZoomIn,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import type { ChestLoot } from '../../../lib/kids/rewards';
import { CHEST_RARITY_COLORS } from '../../../lib/kids/rewards';
import { SPACING, RADIUS } from '@logora/shared/design';

const { width, height } = Dimensions.get('window');

const BURST_ITEMS = ['🪙', '🪙', '⭐', '💎', '🎩', '👓', '🦸', '🎨', '✨', '🪙', '⭐', '💎'];

interface RewardIslandExplosionProps {
  visible: boolean;
  loot: ChestLoot | null;
  onClose: () => void;
}

export function RewardIslandExplosion({ visible, loot, onClose }: RewardIslandExplosionProps) {
  if (!visible || !loot) return null;

  const color = CHEST_RARITY_COLORS[loot.rarity];

  return (
    <Modal visible transparent animationType="fade">
      <View style={styles.overlay}>
        {BURST_ITEMS.map((item, i) => (
          <BurstItem key={i} emoji={item} index={i} />
        ))}

        <Animated.View entering={ZoomIn.duration(400)} style={styles.card}>
          <LinearGradient colors={['#FFFBEB', '#FDE68A']} style={styles.cardGrad}>
            <Text style={styles.title}>🎉 Ödül Patlaması!</Text>
            <Text style={[styles.rarity, { color }]}>{loot.label}</Text>
            <Text style={styles.chestBig}>🧰✨</Text>
            <View style={styles.lootBox}>
              <Text style={styles.lootLine}>🪙 +{loot.coins} jeton</Text>
              <Text style={styles.lootLine}>⚡ +{loot.xp} deneyim</Text>
              <Text style={styles.lootLine}>💎 +{loot.crystals} kristal</Text>
              {loot.bonusAccessory && <Text style={styles.lootLine}>🎁 Bonus aksesuar açıldı!</Text>}
            </View>
            <Pressable onPress={onClose} style={[styles.btn, { backgroundColor: color }]}>
              <Text style={styles.btnText}>Harika!</Text>
            </Pressable>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
}

function BurstItem({ emoji, index }: { emoji: string; index: number }) {
  const progress = useSharedValue(0);
  const opacity = useSharedValue(0);
  const angle = (index / BURST_ITEMS.length) * Math.PI * 2;

  useEffect(() => {
    opacity.value = withSequence(withTiming(1, { duration: 100 }), withDelay(600, withTiming(0, { duration: 400 })));
    progress.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) });
  }, []);

  const style = useAnimatedStyle(() => {
    const t = progress.value;
    const dist = 90 + (index % 4) * 30;
    return {
      opacity: opacity.value,
      transform: [
        { translateX: Math.cos(angle) * dist * t },
        { translateY: Math.sin(angle) * dist * t - 60 * t },
        { scale: 0.4 + t },
        { rotate: `${t * 200}deg` },
      ],
    };
  });

  return (
    <Animated.Text style={[styles.burst, { left: width / 2 - 12, top: height * 0.38 }, style]}>{emoji}</Animated.Text>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  burst: { position: 'absolute', fontSize: 24, zIndex: 1 },
  card: { width: '100%', maxWidth: 340, borderRadius: RADIUS.xl, overflow: 'hidden', zIndex: 2 },
  cardGrad: { padding: SPACING.xl, alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '900', color: '#92400E', marginBottom: 4 },
  rarity: { fontSize: 14, fontWeight: '800', marginBottom: SPACING.md },
  chestBig: { fontSize: 64, marginVertical: SPACING.sm },
  lootBox: {
    width: '100%',
    backgroundColor: '#FFFFFFCC',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    gap: 6,
  },
  lootLine: { fontSize: 16, fontWeight: '800', color: '#451A03', textAlign: 'center' },
  btn: { borderRadius: RADIUS.lg, paddingVertical: 14, paddingHorizontal: 48 },
  btnText: { color: '#fff', fontWeight: '900', fontSize: 16 },
});
