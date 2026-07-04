import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS, SHADOW } from '@logora/shared/design';

interface HiddenChestClueCardProps {
  clueText: string;
  hint?: string;
  showHint: boolean;
}

export function HiddenChestClueCard({ clueText, hint, showHint }: HiddenChestClueCardProps) {
  return (
    <LinearGradient colors={['#78350F', '#92400E', '#B45309']} style={[styles.card, SHADOW.soft]}>
      <Text style={styles.label}>Konuşma İpucu</Text>
      <Text style={styles.clue}>{clueText}</Text>
      {showHint && hint ? (
        <View style={styles.hintBox}>
          <Text style={styles.hintLabel}>İpucu</Text>
          <Text style={styles.hint}>{hint}</Text>
        </View>
      ) : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: '#FFD93D55',
  },
  label: { fontSize: 11, fontWeight: '800', color: '#FDE68A', textTransform: 'uppercase', letterSpacing: 0.5 },
  clue: { fontSize: 20, fontWeight: '900', color: '#fff', marginTop: SPACING.sm, lineHeight: 28 },
  hintBox: {
    marginTop: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: '#FFD93D',
  },
  hintLabel: { fontSize: 10, fontWeight: '800', color: '#FFD93D', textTransform: 'uppercase' },
  hint: { fontSize: 14, fontWeight: '600', color: '#FFFBEB', marginTop: 4, lineHeight: 20 },
});
