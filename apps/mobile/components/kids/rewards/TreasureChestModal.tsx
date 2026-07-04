import { useEffect } from 'react';
import { View, Text, Modal, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import type { ChestLoot } from '../../../lib/kids/rewards';
import { CHEST_RARITY_COLORS } from '../../../lib/kids/rewards';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../../lib/kids/theme';

interface TreasureChestModalProps {
  visible: boolean;
  loot: ChestLoot | null;
  onClose: () => void;
}

export function TreasureChestModal({ visible, loot, onClose }: TreasureChestModalProps) {
  const scale = useSharedValue(0.5);
  const lidY = useSharedValue(0);

  useEffect(() => {
    if (visible && loot) {
      scale.value = withSequence(withSpring(1.2), withSpring(1));
      lidY.value = withSequence(withTiming(-30, { duration: 400 }), withSpring(0));
    }
  }, [visible, loot]);

  const chestStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: lidY.value }],
  }));

  if (!loot) return null;

  const color = CHEST_RARITY_COLORS[loot.rarity];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View entering={ZoomIn} style={[styles.card, STORYBOOK_SHADOW.float]}>
          <Text style={styles.title}>🎁 Hazine Açıldı!</Text>
          <Text style={[styles.rarity, { color }]}>{loot.label}</Text>
          <Animated.View style={chestStyle}>
            <Text style={styles.chest}>📦✨</Text>
          </Animated.View>
          <View style={styles.rewards}>
            <Text style={styles.rewardLine}>💰 +{loot.coins} coin</Text>
            <Text style={styles.rewardLine}>⚡ +{loot.xp} deneyim</Text>
            <Text style={styles.rewardLine}>💎 +{loot.crystals} kristal</Text>
            {loot.bonusAccessory && (
              <Text style={styles.rewardLine}>🎁 Bonus aksesuar!</Text>
            )}
          </View>
          <Pressable onPress={onClose} style={styles.btn}>
            <Text style={styles.btnText}>Harika!</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: KIDS_THEME.paper, borderRadius: 28, padding: 28, width: '100%', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', color: KIDS_THEME.ink, marginBottom: 4 },
  rarity: { fontSize: 14, fontWeight: '700', marginBottom: 16 },
  chest: { fontSize: 64, marginVertical: 12 },
  rewards: { width: '100%', backgroundColor: '#FEF3C7', borderRadius: 16, padding: 16, marginBottom: 16 },
  rewardLine: { fontSize: 16, fontWeight: '600', color: KIDS_THEME.ink, marginBottom: 4 },
  btn: { backgroundColor: KIDS_THEME.magic, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 40 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
