import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { HIDDEN_CHESTS, SIDE_QUESTS } from '../../../lib/kids/hiddenRewards';

interface FloatingLootItem {
  id: string;
  emoji: string;
  top: number;
  leftPercent: number;
  type: 'crystal' | 'treasure' | 'quest';
}

/** Predefined loot positions along the vertical map scroll */
const MAP_LOOT: FloatingLootItem[] = [
  { id: 'loot-1', emoji: '💎', top: 180, leftPercent: 12, type: 'crystal' },
  { id: 'loot-2', emoji: '📦', top: 320, leftPercent: 78, type: 'treasure' },
  { id: 'loot-3', emoji: '⭐', top: 480, leftPercent: 8, type: 'quest' },
  { id: 'loot-4', emoji: '💎', top: 620, leftPercent: 85, type: 'crystal' },
  { id: 'loot-5', emoji: '🎁', top: 780, leftPercent: 15, type: 'treasure' },
  { id: 'loot-6', emoji: '✨', top: 940, leftPercent: 80, type: 'crystal' },
  { id: 'loot-7', emoji: '📦', top: 1100, leftPercent: 10, type: 'treasure' },
  { id: 'loot-8', emoji: '⭐', top: 1260, leftPercent: 88, type: 'quest' },
];

interface WorldMapFloatingLootProps {
  foundChests: string[];
  completedQuests: string[];
}

function FloatingIcon({ item }: { item: FloatingLootItem }) {
  const bob = useSharedValue(0);
  const glow = useSharedValue(0.6);

  useEffect(() => {
    bob.value = withRepeat(
      withSequence(withTiming(-8, { duration: 1200 + item.top % 400 }), withTiming(0, { duration: 1200 + item.top % 400 })),
      -1,
      true
    );
    glow.value = withRepeat(
      withSequence(withTiming(1, { duration: 900 }), withTiming(0.4, { duration: 900 })),
      -1,
      true
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value }],
    opacity: 0.65 + glow.value * 0.35,
  }));

  return (
    <Animated.View style={[styles.loot, { top: item.top, left: `${item.leftPercent}%` }, animStyle]}>
      <Text style={styles.emoji}>{item.emoji}</Text>
    </Animated.View>
  );
}

export function WorldMapFloatingLoot({ foundChests, completedQuests }: WorldMapFloatingLootProps) {
  const visibleLoot = MAP_LOOT.filter((item) => {
    if (item.type === 'treasure') {
      const chestIdx = parseInt(item.id.split('-')[1], 10) - 1;
      const chest = HIDDEN_CHESTS[chestIdx % HIDDEN_CHESTS.length];
      return chest && !foundChests.includes(chest.id);
    }
    if (item.type === 'quest') {
      const questIdx = parseInt(item.id.split('-')[1], 10) - 1;
      const quest = SIDE_QUESTS[questIdx % SIDE_QUESTS.length];
      return quest && !completedQuests.includes(quest.id);
    }
    return true;
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {visibleLoot.map((item) => (
        <FloatingIcon key={item.id} item={item} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  loot: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,217,61,0.6)',
    shadowColor: '#FFD93D',
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
  emoji: { fontSize: 22 },
});
