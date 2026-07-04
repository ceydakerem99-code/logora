import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface LostLetterTopBarProps {
  foundCount: number;
  totalCount: number;
}

export function LostLetterTopBar({ foundCount, totalCount }: LostLetterTopBarProps) {
  const progress = totalCount > 0 ? foundCount / totalCount : 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={styles.emoji}>🔤</Text>
        <Text style={styles.title}>Bulunan Harfler</Text>
      </View>

      <View style={styles.countRow}>
        <Text style={styles.count}>{foundCount}</Text>
        <Text style={styles.divider}>/</Text>
        <Text style={styles.total}>{totalCount}</Text>
      </View>

      <View style={styles.track}>
        <LinearGradient
          colors={['#34D399', '#10B981', '#059669']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${progress * 100}%` }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  emoji: { fontSize: 18 },
  title: {
    fontSize: 12,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.85)',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  countRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: SPACING.sm },
  count: { fontSize: 36, fontWeight: '900', color: '#6EE7B7' },
  divider: { fontSize: 24, fontWeight: '700', color: 'rgba(255,255,255,0.45)', marginHorizontal: 6 },
  total: { fontSize: 22, fontWeight: '800', color: 'rgba(255,255,255,0.65)' },
  track: {
    height: 10,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  fill: { height: '100%', borderRadius: RADIUS.pill },
});
