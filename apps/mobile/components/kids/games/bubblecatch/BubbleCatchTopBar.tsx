import { View, Text, StyleSheet } from 'react-native';
import { SPACING, RADIUS } from '@logora/shared/design';

interface BubbleCatchTopBarProps {
  score: number;
  timerSeconds: number;
  stars: number;
}

export function BubbleCatchTopBar({ score, timerSeconds, stars }: BubbleCatchTopBarProps) {
  const mins = Math.floor(timerSeconds / 60);
  const secs = timerSeconds % 60;
  const timeLabel = `${mins}:${secs.toString().padStart(2, '0')}`;
  const urgent = timerSeconds <= 5;

  return (
    <View style={styles.wrap}>
      <View style={styles.stat}>
        <Text style={styles.statLabel}>Puan</Text>
        <Text style={styles.statValue}>{score}</Text>
      </View>

      <View style={[styles.timerPill, urgent && styles.timerUrgent]}>
        <Text style={styles.timerEmoji}>⏱️</Text>
        <Text style={[styles.timerValue, urgent && styles.timerValueUrgent]}>{timeLabel}</Text>
      </View>

      <View style={styles.stat}>
        <Text style={styles.statLabel}>Yıldız</Text>
        <View style={styles.starRow}>
          <Text style={styles.starEmoji}>⭐</Text>
          <Text style={styles.statValue}>{stars}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  stat: { alignItems: 'center', minWidth: 72 },
  statLabel: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', letterSpacing: 0.5 },
  statValue: { fontSize: 22, fontWeight: '900', color: '#fff', marginTop: 2 },
  starRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  starEmoji: { fontSize: 16 },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  timerUrgent: {
    backgroundColor: 'rgba(239,68,68,0.35)',
    borderColor: '#FCA5A5',
  },
  timerEmoji: { fontSize: 16 },
  timerValue: { fontSize: 20, fontWeight: '900', color: '#fff', fontVariant: ['tabular-nums'] },
  timerValueUrgent: { color: '#FEE2E2' },
});
