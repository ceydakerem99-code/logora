import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface PuzzleBossPuzzleCardProps {
  guardianLine: string;
  puzzleText: string;
  displayText: string;
  showHint: boolean;
  hint: string;
  step: number;
}

export function PuzzleBossPuzzleCard({
  guardianLine,
  puzzleText,
  displayText,
  showHint,
  hint,
  step,
}: PuzzleBossPuzzleCardProps) {
  return (
    <View style={styles.wrap}>
      <LinearGradient colors={['#1C1917EE', '#292524EE']} style={styles.card}>
        <View style={styles.stepBadge}>
          <Text style={styles.stepText}>Bulmaca {step}</Text>
        </View>

        <Text style={styles.guardianLine}>{guardianLine}</Text>
        <Text style={styles.puzzleText}>{puzzleText}</Text>

        <View style={styles.wordBox}>
          <LinearGradient colors={['#FBBF24', '#F59E0B']} style={styles.wordGrad}>
            <Text style={styles.wordText}>{displayText}</Text>
          </LinearGradient>
        </View>

        {showHint && (
          <View style={styles.hintBox}>
            <Text style={styles.hintLabel}>Koruyucu ipucu:</Text>
            <Text style={styles.hintText}>"Şunu söylemeyi dene: {hint}"</Text>
          </View>
        )}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
  },
  card: {
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: '#FBBF2444',
  },
  stepBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#DC2626',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    marginBottom: SPACING.sm,
  },
  stepText: { fontSize: 10, fontWeight: '900', color: '#fff', textTransform: 'uppercase' },
  guardianLine: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FCA5A5',
    marginBottom: SPACING.xs,
    lineHeight: 18,
  },
  puzzleText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FDE68A',
    marginBottom: SPACING.md,
    lineHeight: 20,
  },
  wordBox: { alignSelf: 'center', borderRadius: RADIUS.lg, overflow: 'hidden' },
  wordGrad: { paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md },
  wordText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#451A03',
    letterSpacing: 2,
    textAlign: 'center',
  },
  hintBox: {
    marginTop: SPACING.md,
    backgroundColor: 'rgba(251,191,36,0.15)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#FBBF2444',
  },
  hintLabel: { fontSize: 11, fontWeight: '800', color: '#FBBF24', marginBottom: 4 },
  hintText: { fontSize: 13, fontWeight: '700', color: '#fff', fontStyle: 'italic' },
});
