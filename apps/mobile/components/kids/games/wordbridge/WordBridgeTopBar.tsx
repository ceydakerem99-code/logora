import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface WordBridgeTopBarProps {
  missionIndex: number;
  totalMissions: number;
  bridgePieces: number;
}

export function WordBridgeTopBar({ missionIndex, totalMissions, bridgePieces }: WordBridgeTopBarProps) {
  const progress = totalMissions > 0 ? missionIndex / totalMissions : 0;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Görev İlerlemesi</Text>
      <View style={styles.progressTrack}>
        <LinearGradient
          colors={['#F472B6', '#FFD93D', '#EC4899']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.progressFill, { width: `${Math.min(100, progress * 100)}%` }]}
        />
      </View>
      <View style={styles.metaRow}>
        <Text style={styles.meta}>
          Görev {Math.min(missionIndex + 1, totalMissions)} / {totalMissions}
        </Text>
        <Text style={styles.pieces}>🍬 {bridgePieces} parça</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  title: { fontSize: 12, fontWeight: '800', color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', letterSpacing: 0.5 },
  progressTrack: {
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    marginTop: SPACING.sm,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  progressFill: { height: '100%', borderRadius: RADIUS.pill },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.sm },
  meta: { fontSize: 14, fontWeight: '800', color: '#fff' },
  pieces: { fontSize: 14, fontWeight: '800', color: '#FFD93D' },
});
