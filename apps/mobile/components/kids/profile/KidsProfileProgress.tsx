import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface KidsProfileProgressProps {
  level: number;
  xp: number;
  xpProgress: number;
  nextThreshold: number;
  coins: number;
  crystals: number;
  worldsCompleted: number;
  totalWorlds: number;
}

export function KidsProfileProgress({
  level,
  xp,
  xpProgress,
  nextThreshold,
  coins,
  crystals,
  worldsCompleted,
  totalWorlds,
}: KidsProfileProgressProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>İlerleme</Text>

      <View style={styles.levelRow}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelLabel}>Seviye</Text>
          <Text style={styles.levelValue}>{level}</Text>
        </View>
        <View style={styles.xpBlock}>
          <View style={styles.xpHeader}>
            <Text style={styles.xpLabel}>Deneyim</Text>
            <Text style={styles.xpText}>
              {xp} / {nextThreshold}
            </Text>
          </View>
          <View style={styles.xpTrack}>
            <LinearGradient
              colors={['#A78BFA', '#8B5CF6', '#EC4899']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.xpFill, { width: `${xpProgress * 100}%` }]}
            />
          </View>
        </View>
      </View>

      <View style={styles.statGrid}>
        <StatCard emoji="🪙" label="Jeton" value={coins} colors={['#FDE68A', '#FBBF24']} />
        <StatCard emoji="💎" label="Kristal" value={crystals} colors={['#67E8F9', '#06B6D4']} />
        <StatCard
          emoji="🌍"
          label="Dünyalar"
          value={`${worldsCompleted}/${totalWorlds}`}
          colors={['#86EFAC', '#22C55E']}
          wide
        />
      </View>
    </View>
  );
}

function StatCard({
  emoji,
  label,
  value,
  colors,
  wide,
}: {
  emoji: string;
  label: string;
  value: string | number;
  colors: [string, string];
  wide?: boolean;
}) {
  return (
    <LinearGradient colors={colors} style={[styles.statCard, wide && styles.statWide]}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: '#E9D5FF',
  },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: '#5B21B6', marginBottom: SPACING.md },
  levelRow: { flexDirection: 'row', gap: SPACING.md, alignItems: 'center', marginBottom: SPACING.md },
  levelBadge: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.lg,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#C4B5FD',
  },
  levelLabel: { fontSize: 10, fontWeight: '800', color: '#7C3AED', textTransform: 'uppercase' },
  levelValue: { fontSize: 28, fontWeight: '900', color: '#5B21B6' },
  xpBlock: { flex: 1 },
  xpHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  xpLabel: { fontSize: 11, fontWeight: '800', color: '#7C3AED', textTransform: 'uppercase' },
  xpText: { fontSize: 11, fontWeight: '700', color: '#6B7280' },
  xpTrack: {
    height: 12,
    backgroundColor: '#EDE9FE',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#DDD6FE',
  },
  xpFill: { height: '100%', borderRadius: RADIUS.pill },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  statCard: {
    width: '47%',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  statWide: { width: '100%' },
  statEmoji: { fontSize: 22, marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: '900', color: '#1F2937' },
  statLabel: { fontSize: 10, fontWeight: '800', color: '#374151', marginTop: 2, textTransform: 'uppercase' },
});
