import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { StoryChapter } from '../../../lib/kids/story/types';
import { BouncePressable } from '../home/BouncePressable';
import { HOME } from '../home/homeTheme';

interface WorldHubBossCardProps {
  chapter: StoryChapter;
  onPress: () => void;
}

export function WorldHubBossCard({ chapter, onPress }: WorldHubBossCardProps) {
  return (
    <BouncePressable onPress={onPress} style={styles.wrap}>
      <View style={styles.card}>
        <Text style={styles.emoji}>{chapter.boss.emoji}</Text>
        <View style={styles.body}>
          <Text style={styles.label}>Boss Meydan Okuması</Text>
          <Text style={styles.name}>{chapter.boss.name}</Text>
          <Text style={styles.line} numberOfLines={2}>{chapter.boss.introLine}</Text>
        </View>
        <View style={styles.go}>
          <Ionicons name="chevron-forward" size={22} color="#D97706" />
        </View>
      </View>
    </BouncePressable>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginBottom: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: 22,
    padding: 16,
    gap: 14,
    borderWidth: 2,
    borderColor: '#FCD34D',
    shadowColor: '#F59E0B',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  emoji: { fontSize: 40 },
  body: { flex: 1, minWidth: 0 },
  label: { fontSize: 10, fontWeight: '800', color: '#B45309', textTransform: 'uppercase' },
  name: { fontSize: 16, fontWeight: '900', color: HOME.ink, marginTop: 2 },
  line: { fontSize: 12, color: HOME.inkSoft, marginTop: 4, lineHeight: 17 },
  go: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: HOME.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
