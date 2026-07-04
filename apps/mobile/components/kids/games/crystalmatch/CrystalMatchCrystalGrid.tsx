import { View, StyleSheet } from 'react-native';
import { CrystalMatchCrystal, type CrystalVisualState } from './CrystalMatchCrystal';
import type { CrystalSlot } from './crystalRoundUtils';

interface CrystalMatchCrystalGridProps {
  crystals: CrystalSlot[];
  crystalStates: Record<string, CrystalVisualState>;
}

export function CrystalMatchCrystalGrid({ crystals, crystalStates }: CrystalMatchCrystalGridProps) {
  return (
    <View style={styles.grid}>
      {crystals.map((c) => (
        <CrystalMatchCrystal key={c.id} crystal={c} state={crystalStates[c.id] ?? 'idle'} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 8,
  },
});
