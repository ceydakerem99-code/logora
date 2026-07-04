import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { StoryChapter } from '../../../lib/kids/story/types';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../../lib/kids/theme';

interface StoryChapterCardProps {
  chapter: StoryChapter;
  progressPercent: number;
  isComplete: boolean;
  isCurrent: boolean;
  onPress?: () => void;
}

export function StoryChapterCard({ chapter, progressPercent, isComplete, isCurrent, onPress }: StoryChapterCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        STORYBOOK_SHADOW.card,
        isCurrent && styles.current,
        isComplete && styles.complete,
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.chapterNum}>Bölüm {chapter.id}</Text>
        {isComplete && <Text style={styles.check}>✓</Text>}
        {isCurrent && !isComplete && <Text style={styles.now}>▶</Text>}
      </View>
      <Text style={styles.title}>{chapter.title}</Text>
      <Text style={styles.subtitle}>{chapter.subtitle}</Text>
      <View style={styles.problemBox}>
        <Text style={styles.problemLabel}>Sorun</Text>
        <Text style={styles.problem}>{chapter.problem}</Text>
      </View>
      <View style={styles.goalRow}>
        <Text style={styles.crystal}>{chapter.crystalEmoji}</Text>
        <Text style={styles.goal}>{chapter.goal}</Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${progressPercent}%` }]} />
      </View>
      <Text style={styles.bossHint}>👹 {chapter.boss.name}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: KIDS_THEME.paper,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  current: { borderColor: KIDS_THEME.magic },
  complete: { borderColor: KIDS_THEME.success, opacity: 0.92 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chapterNum: { fontSize: 10, fontWeight: '700', color: KIDS_THEME.magic, textTransform: 'uppercase' },
  check: { fontSize: 14, color: KIDS_THEME.success, fontWeight: '700' },
  now: { fontSize: 12, color: KIDS_THEME.magic },
  title: { fontSize: 18, fontWeight: 'bold', color: KIDS_THEME.ink, marginTop: 4 },
  subtitle: { fontSize: 11, color: KIDS_THEME.inkSoft, marginBottom: 10 },
  problemBox: { backgroundColor: '#FEF3C7', borderRadius: 12, padding: 10, marginBottom: 10 },
  problemLabel: { fontSize: 9, fontWeight: '700', color: '#B45309', textTransform: 'uppercase' },
  problem: { fontSize: 12, color: KIDS_THEME.ink, marginTop: 2, lineHeight: 18 },
  goalRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  crystal: { fontSize: 22, marginRight: 8 },
  goal: { fontSize: 13, fontWeight: '600', color: KIDS_THEME.ink, flex: 1 },
  barBg: { height: 6, backgroundColor: '#E5E7EB', borderRadius: 3, overflow: 'hidden', marginBottom: 8 },
  barFill: { height: '100%', backgroundColor: KIDS_THEME.magic, borderRadius: 3 },
  bossHint: { fontSize: 11, color: KIDS_THEME.inkSoft },
});
