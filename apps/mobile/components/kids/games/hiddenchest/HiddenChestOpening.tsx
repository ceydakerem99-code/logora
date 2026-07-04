import { useEffect } from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { HiddenChest } from '../../../../lib/kids/hiddenRewards';

interface HiddenChestOpeningProps {
  visible: boolean;
  chest: HiddenChest | null;
  onComplete: () => void;
}

export function HiddenChestOpening({ visible, chest, onComplete }: HiddenChestOpeningProps) {
  const lidY = useSharedValue(0);
  const scale = useSharedValue(0.6);
  const sparkle = useSharedValue(0);

  useEffect(() => {
    if (visible && chest) {
      scale.value = withSpring(1, { damping: 10 });
      lidY.value = withSequence(withTiming(-28, { duration: 500 }), withTiming(-24, { duration: 200 }));
      sparkle.value = withRepeat(
        withSequence(withTiming(1, { duration: 250 }), withTiming(0.3, { duration: 250 })),
        6,
        true
      );
      const t = setTimeout(() => onComplete(), 1800);
      return () => clearTimeout(t);
    }
    lidY.value = 0;
    scale.value = 0.6;
    sparkle.value = 0;
  }, [visible, chest?.id]);

  const chestAnim = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const lidAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: lidY.value }, { rotate: `${lidY.value * -0.5}deg` }],
  }));

  const sparkleAnim = useAnimatedStyle(() => ({ opacity: sparkle.value }));

  if (!chest) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <Animated.View style={[styles.chestWrap, chestAnim]}>
          <Animated.View style={[styles.lid, lidAnim]}>
            <Text style={styles.lidEmoji}>🗝️</Text>
          </Animated.View>
          <View style={styles.body}>
            <Text style={styles.chestEmoji}>{chest.emoji}</Text>
          </View>
          <Animated.View style={[styles.loot, sparkleAnim]}>
            <Text style={styles.lootText}>✨ 💎 🎁 ✨</Text>
          </Animated.View>
          <Text style={styles.title}>{chest.label}</Text>
          <Text style={styles.reward}>+{chest.crystalReward} kristal!</Text>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chestWrap: { alignItems: 'center' },
  lid: { marginBottom: -8, zIndex: 2 },
  lidEmoji: { fontSize: 36 },
  body: {
    width: 120,
    height: 80,
    backgroundColor: '#92400E',
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFD93D',
  },
  chestEmoji: { fontSize: 48 },
  loot: { marginTop: SPACING.md },
  lootText: { fontSize: 28 },
  title: { fontSize: 20, fontWeight: '900', color: '#FFD93D', marginTop: SPACING.lg },
  reward: { fontSize: 16, fontWeight: '700', color: '#fff', marginTop: SPACING.sm },
});
