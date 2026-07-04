import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { HiddenChest, SideQuest } from '../../../lib/kids/hiddenRewards';
import type { HiddenLore } from '../../../lib/kids/story/types';
import { BouncePressable } from '../home/BouncePressable';
import { HOME } from '../home/homeTheme';

interface WorldHubExploreCardsProps {
  chests: HiddenChest[];
  quests: SideQuest[];
  loreItems: HiddenLore[];
  foundChests: string[];
  completedQuests: string[];
  isLoreUnlocked: (id: string) => boolean;
  onChestPress: (chestId: string) => void;
  onQuestPress: (questId: string) => void;
}

export function WorldHubExploreCards({
  chests,
  quests,
  loreItems,
  foundChests,
  completedQuests,
  isLoreUnlocked,
  onChestPress,
  onQuestPress,
}: WorldHubExploreCardsProps) {
  if (chests.length === 0 && quests.length === 0 && loreItems.length === 0) return null;

  return (
    <View style={styles.wrap}>
      {chests.length > 0 && (
        <View style={styles.block}>
          <Text style={styles.title}>📦 Gizli Sandıklar</Text>
          {chests.map((chest) => {
            const found = foundChests.includes(chest.id);
            return (
              <BouncePressable
                key={chest.id}
                onPress={() => !found && onChestPress(chest.id)}
                style={[styles.row, found ? styles.rowDone : styles.rowChest]}
              >
                <Text style={styles.rowEmoji}>{found ? '✨' : chest.emoji}</Text>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>{chest.label}</Text>
                  <Text style={styles.rowSub}>{found ? 'Bulundu!' : chest.hint}</Text>
                </View>
                {!found && <Text style={styles.reward}>+{chest.crystalReward} 💎</Text>}
              </BouncePressable>
            );
          })}
        </View>
      )}

      {quests.length > 0 && (
        <View style={styles.block}>
          <Text style={styles.title}>⭐ Yan Görevler</Text>
          {quests.map((quest) => {
            const done = completedQuests.includes(quest.id);
            return (
              <BouncePressable
                key={quest.id}
                onPress={() => !done && onQuestPress(quest.id)}
                style={[styles.row, done ? styles.rowDone : styles.rowQuest]}
              >
                <Text style={styles.rowEmoji}>{quest.emoji}</Text>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>{quest.title}</Text>
                  <Text style={styles.rowSub}>{quest.description}</Text>
                </View>
                {done ? (
                  <Ionicons name="checkmark-circle" size={22} color="#10B981" />
                ) : (
                  <View style={styles.rewardPill}>
                    <Text style={styles.rewardPillText}>+{quest.coinReward} 🪙</Text>
                  </View>
                )}
              </BouncePressable>
            );
          })}
        </View>
      )}

      {loreItems.length > 0 && (
        <View style={styles.block}>
          <Text style={styles.title}>📜 Gizli Hikaye</Text>
          {loreItems.map((lore) => {
            const unlocked = isLoreUnlocked(lore.id);
            return (
              <View key={lore.id} style={[styles.row, styles.rowLore, !unlocked && styles.rowLocked]}>
                <Text style={styles.rowEmoji}>{lore.emoji}</Text>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>{lore.title}</Text>
                  <Text style={styles.rowSub}>
                    {unlocked ? lore.content : `🔒 ${lore.unlockHint}`}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginBottom: 24, gap: 20 },
  block: { gap: 8 },
  title: { fontSize: 18, fontWeight: '900', color: HOME.ink, marginBottom: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    padding: 14,
    gap: 12,
  },
  rowChest: { backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A' },
  rowQuest: { backgroundColor: HOME.white, shadowColor: HOME.shadow, shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  rowDone: { backgroundColor: '#D1FAE5', borderWidth: 1, borderColor: '#6EE7B7' },
  rowLore: { backgroundColor: HOME.lavenderSoft },
  rowLocked: { opacity: 0.7 },
  rowEmoji: { fontSize: 26 },
  rowBody: { flex: 1, minWidth: 0 },
  rowTitle: { fontSize: 14, fontWeight: '800', color: HOME.ink },
  rowSub: { fontSize: 11, color: HOME.inkSoft, marginTop: 3, lineHeight: 16 },
  reward: { fontSize: 12, fontWeight: '800', color: HOME.lavenderDeep },
  rewardPill: {
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  rewardPillText: { fontSize: 11, fontWeight: '900', color: '#B45309' },
});
