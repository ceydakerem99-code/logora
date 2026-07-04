import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface HiddenChestTopBarProps {
  clueIndex: number;
  totalClues: number;
  worldName: string;
}

export function HiddenChestTopBar({ clueIndex, totalClues, worldName }: HiddenChestTopBarProps) {
  const progress = totalClues > 0 ? (clueIndex + 1) / totalClues : 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>İpucu İlerlemesi</Text>
        <Text style={styles.world}>{worldName}</Text>
      </View>
      <View style={styles.track}>
        <LinearGradient
          colors={['#EAB308', '#F59E0B', '#F97316']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${progress * 100}%` }]}
        />
      </View>
      <Text style={styles.meta}>
        İpucu {Math.min(clueIndex + 1, totalClues)} / {totalClues}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  title: { fontSize: 12, fontWeight: '800', color: 'rgba(255,255,255,0.9)', textTransform: 'uppercase' },
  world: { fontSize: 13, fontWeight: '900', color: '#FFD93D' },
  track: {
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  fill: { height: '100%', borderRadius: RADIUS.pill },
  meta: { fontSize: 13, fontWeight: '800', color: '#fff', marginTop: SPACING.sm, textAlign: 'center' },
});
