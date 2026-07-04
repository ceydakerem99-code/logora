import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SPACING, RADIUS } from '@logora/shared/design';

interface WordBridgeOptionsProps {
  options: string[];
  highlighted?: string;
  disabled?: boolean;
  onSelect?: (word: string) => void;
}

export function WordBridgeOptions({ options, highlighted, disabled, onSelect }: WordBridgeOptionsProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Kelime seçenekleri</Text>
      <View style={styles.row}>
        {options.map((word) => {
          const active = highlighted?.toLowerCase() === word.toLowerCase();
          return (
            <Pressable
              key={word}
              onPress={() => !disabled && onSelect?.(word)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{word}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.hint}>Doğru kelimeyi mikrofona söyle!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: SPACING.lg, marginTop: SPACING.lg },
  label: { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', marginBottom: SPACING.sm, textAlign: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: SPACING.sm },
  chip: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  chipActive: { backgroundColor: '#FFD93D', borderColor: '#F59E0B' },
  chipText: { fontSize: 16, fontWeight: '800', color: '#fff' },
  chipTextActive: { color: '#1F2937' },
  hint: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.8)', textAlign: 'center', marginTop: SPACING.md },
});
