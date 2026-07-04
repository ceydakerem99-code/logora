import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface PaintWordsWordCardProps {
  targetWord: string;
  regionLabel?: string;
  hint?: string;
}

export function PaintWordsWordCard({ targetWord, regionLabel, hint }: PaintWordsWordCardProps) {
  return (
    <LinearGradient colors={['#F97316', '#FB923C', '#FBBF24']} style={styles.card}>
      <Text style={styles.label}>Rengi ortaya çıkarmak için söyle</Text>
      <Text style={styles.word}>{targetWord}</Text>
      {regionLabel ? <Text style={styles.region}>Boyar: {regionLabel}</Text> : null}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.lg,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  label: { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.9)', textTransform: 'uppercase' },
  word: { fontSize: 30, fontWeight: '900', color: '#fff', marginTop: SPACING.sm },
  region: { fontSize: 13, fontWeight: '700', color: '#FFFBEB', marginTop: SPACING.sm },
  hint: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.85)', marginTop: SPACING.sm, textAlign: 'center' },
});
