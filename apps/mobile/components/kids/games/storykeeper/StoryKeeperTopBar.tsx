import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface StoryKeeperTopBarProps {
  pageIndex: number;
  totalPages: number;
}

export function StoryKeeperTopBar({ pageIndex, totalPages }: StoryKeeperTopBarProps) {
  const progress = totalPages > 0 ? (pageIndex + 1) / totalPages : 0;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Hikâye İlerlemesi</Text>
      <View style={styles.track}>
        <LinearGradient
          colors={['#8B5CF6', '#FFD93D', '#A78BFA']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${progress * 100}%` }]}
        />
      </View>
      <Text style={styles.meta}>
        Sayfa {pageIndex + 1} / {totalPages}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  title: { fontSize: 12, fontWeight: '800', color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', letterSpacing: 0.5 },
  track: {
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    marginTop: SPACING.sm,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  fill: { height: '100%', borderRadius: RADIUS.pill },
  meta: { fontSize: 13, fontWeight: '800', color: '#fff', marginTop: SPACING.sm, textAlign: 'center' },
});
