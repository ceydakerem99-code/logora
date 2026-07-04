import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface PuzzleBossTopBarProps {
  bossHp: number;
  playerProgress: number;
  stepIndex: number;
  totalSteps: number;
  defeated: boolean;
}

export function PuzzleBossTopBar({ bossHp, playerProgress, stepIndex, totalSteps, defeated }: PuzzleBossTopBarProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.block}>
        <View style={styles.labelRow}>
          <Text style={styles.emoji}>👹</Text>
          <Text style={styles.label}>Patron Canı</Text>
        </View>
        <View style={styles.track}>
          <LinearGradient
            colors={defeated ? ['#64748B', '#475569'] : ['#EF4444', '#DC2626', '#991B1B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.fill, { width: `${bossHp}%` }]}
          />
        </View>
        <Text style={styles.value}>{defeated ? 'YENİLDİ' : `${bossHp}%`}</Text>
      </View>

      <View style={styles.block}>
        <View style={styles.labelRow}>
          <Text style={styles.emoji}>⚔️</Text>
          <Text style={styles.label}>İlerlemen</Text>
        </View>
        <View style={styles.track}>
          <LinearGradient
            colors={['#FBBF24', '#F59E0B', '#10B981']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.fill, { width: `${playerProgress}%` }]}
          />
        </View>
        <Text style={styles.value}>
          Adım {Math.min(stepIndex + 1, totalSteps)} / {totalSteps}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  block: { gap: 4 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  emoji: { fontSize: 14 },
  label: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  track: {
    height: 12,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  fill: { height: '100%', borderRadius: RADIUS.pill },
  value: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FDE68A',
    textAlign: 'right',
  },
});
