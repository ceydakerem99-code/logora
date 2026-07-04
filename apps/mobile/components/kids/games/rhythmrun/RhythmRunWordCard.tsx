import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS, SHADOW } from '@logora/shared/design';

interface RhythmRunWordCardProps {
  word: string;
  hint?: string;
}

export function RhythmRunWordCard({ word, hint }: RhythmRunWordCardProps) {
  return (
    <LinearGradient colors={['#4338CA', '#7C3AED', '#A78BFA']} style={[styles.card, SHADOW.soft]}>
      <Text style={styles.label}>Ritimle söyle</Text>
      <Text style={styles.word}>{word}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: SPACING.xl,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  label: { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase' },
  word: { fontSize: 32, fontWeight: '900', color: '#FFD93D', marginTop: SPACING.sm, letterSpacing: 2 },
  hint: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.85)', marginTop: SPACING.sm, textAlign: 'center' },
});
