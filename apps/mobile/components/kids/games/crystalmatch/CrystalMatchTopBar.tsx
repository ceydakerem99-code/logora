import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface CrystalMatchTopBarProps {
  level: number;
  roundIndex: number;
  totalRounds: number;
  stars: number;
}

export function CrystalMatchTopBar({ level, roundIndex, totalRounds, stars }: CrystalMatchTopBarProps) {
  const progress = totalRounds > 0 ? (roundIndex + 1) / totalRounds : 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.levelBlock}>
        <Text style={styles.levelLabel}>Seviye</Text>
        <Text style={styles.levelValue}>{level}</Text>
      </View>

      <View style={styles.progressBlock}>
        <Text style={styles.progressLabel}>İlerleme</Text>
        <View style={styles.progressTrack}>
          <LinearGradient
            colors={['#10B981', '#FFD93D']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressFill, { width: `${progress * 100}%` }]}
          />
        </View>
        <Text style={styles.progressText}>
          {roundIndex + 1} / {totalRounds}
        </Text>
      </View>

      <View style={styles.starBlock}>
        <Text style={styles.starLabel}>Yıldız</Text>
        <View style={styles.starRow}>
          <Text style={styles.starEmoji}>⭐</Text>
          <Text style={styles.starValue}>{stars}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  levelBlock: { alignItems: 'center', minWidth: 52 },
  levelLabel: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase' },
  levelValue: { fontSize: 22, fontWeight: '900', color: '#FFD93D' },
  progressBlock: { flex: 1, paddingHorizontal: SPACING.sm },
  progressLabel: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.75)', marginBottom: 4, textTransform: 'uppercase' },
  progressTrack: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  progressFill: { height: '100%', borderRadius: RADIUS.pill },
  progressText: { fontSize: 11, fontWeight: '800', color: '#fff', marginTop: 4, textAlign: 'center' },
  starBlock: { alignItems: 'center', minWidth: 52 },
  starLabel: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase' },
  starRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  starEmoji: { fontSize: 14 },
  starValue: { fontSize: 20, fontWeight: '900', color: '#fff' },
});
