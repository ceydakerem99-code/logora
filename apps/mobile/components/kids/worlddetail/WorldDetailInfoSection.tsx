import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { KidsWorld } from '../../../lib/kids/worlds';
import type { KidsGameDefinition } from '../../../lib/kids/games';
import type { HiddenChest } from '../../../lib/kids/hiddenRewards';
import type { StoryChapter } from '../../../lib/kids/story/types';
import type { WorldProgressSnapshot } from '../../../lib/kids/worldProgression';
import {
  DIFFICULTY_LABELS,
  getBossStatus,
  getBossStatusLabel,
  getWorldDescription,
  type BossStatus,
} from './worldDetailUtils';

interface WorldDetailInfoSectionProps {
  world: KidsWorld;
  games: KidsGameDefinition[];
  chests: HiddenChest[];
  chestsFound: number;
  chapter?: StoryChapter;
  progress: WorldProgressSnapshot;
  isComplete: boolean;
}

function BossStatusCard({ status, chapter }: { status: BossStatus; chapter?: StoryChapter }) {
  if (status === 'none' || !chapter?.boss) return null;
  const statusColor = status === 'defeated' ? '#059669' : status === 'ready' ? '#D97706' : '#94A3B8';
  return (
    <View style={[styles.bossCard, status === 'ready' && styles.bossCardReady]}>
      <Text style={styles.bossEmoji}>{chapter.boss.emoji}</Text>
      <View style={styles.bossMeta}>
        <Text style={styles.bossName}>{chapter.boss.name}</Text>
        <Text style={[styles.bossStatus, { color: statusColor }]}>{getBossStatusLabel(status)}</Text>
      </View>
    </View>
  );
}

export function WorldDetailInfoSection({
  world,
  games,
  chests,
  chestsFound,
  chapter,
  progress,
  isComplete,
}: WorldDetailInfoSectionProps) {
  const bossStatus = getBossStatus(chapter, progress, isComplete);
  const description = getWorldDescription(world);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{world.title}</Text>
      <Text style={styles.subtitle}>{world.subtitle}</Text>
      <Text style={styles.description}>{description}</Text>

      <View style={styles.difficultyPill}>
        <Text style={styles.difficultyText}>{DIFFICULTY_LABELS[world.difficulty]}</Text>
      </View>

      <View style={styles.completionCard}>
        <View style={styles.completionHeader}>
          <Text style={styles.sectionLabel}>Tamamlanma</Text>
          <Text style={styles.completionPct}>{progress.completionPercent}%</Text>
        </View>
        <View style={styles.completionTrack}>
          <LinearGradient
            colors={[world.accentColor, world.skyColors[1]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.completionFill, { width: `${progress.completionPercent}%` }]}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>İçerideki mini oyunlar</Text>
        {games.length === 0 ? (
          <Text style={styles.empty}>Hazine ve sürprizler seni bekliyor!</Text>
        ) : (
          games.map((game) => (
            <View key={game.id} style={styles.gameRow}>
              <Text style={styles.gameEmoji}>{game.emoji}</Text>
              <View style={styles.gameMeta}>
                <Text style={styles.gameTitle}>{game.title}</Text>
                <Text style={styles.gameSub} numberOfLines={1}>{game.therapyFocus}</Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>📦</Text>
          <Text style={styles.statValue}>{chestsFound}/{chests.length}</Text>
          <Text style={styles.statLabel}>Gizli sandık</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>🎮</Text>
          <Text style={styles.statValue}>{games.length}</Text>
          <Text style={styles.statLabel}>Mini oyun</Text>
        </View>
      </View>

      <BossStatusCard status={bossStatus} chapter={chapter} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, paddingTop: 16 },
  title: { fontSize: 26, fontWeight: '900', color: '#1F2937' },
  subtitle: { fontSize: 14, fontWeight: '600', color: '#6B7280', marginTop: 4 },
  description: { fontSize: 15, lineHeight: 22, color: '#374151', marginTop: 12 },
  difficultyPill: {
    alignSelf: 'flex-start',
    marginTop: 14,
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  difficultyText: { fontSize: 12, fontWeight: '800', color: '#6C63FF' },
  completionCard: {
    marginTop: 18,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8EAF6',
  },
  completionHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  sectionLabel: { fontSize: 12, fontWeight: '800', color: '#6B7280', textTransform: 'uppercase' },
  completionPct: { fontSize: 18, fontWeight: '900', color: '#6C63FF' },
  completionTrack: { height: 10, backgroundColor: '#F1F5F9', borderRadius: 5, overflow: 'hidden' },
  completionFill: { height: '100%', borderRadius: 5 },
  section: { marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#1F2937', marginBottom: 10 },
  empty: { fontSize: 14, color: '#9CA3AF', fontStyle: 'italic' },
  gameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  gameEmoji: { fontSize: 26, marginRight: 12 },
  gameMeta: { flex: 1 },
  gameTitle: { fontSize: 14, fontWeight: '800', color: '#1F2937' },
  gameSub: { fontSize: 11, color: '#6B7280', marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8EAF6',
  },
  statEmoji: { fontSize: 22 },
  statValue: { fontSize: 17, fontWeight: '900', color: '#6C63FF', marginTop: 4 },
  statLabel: { fontSize: 10, fontWeight: '700', color: '#6B7280', marginTop: 2, textAlign: 'center' },
  bossCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  bossCardReady: { backgroundColor: '#FEF3C7', borderColor: '#FCD34D' },
  bossEmoji: { fontSize: 32 },
  bossMeta: { flex: 1 },
  bossName: { fontSize: 15, fontWeight: '800', color: '#1F2937' },
  bossStatus: { fontSize: 12, fontWeight: '700', marginTop: 2 },
});
