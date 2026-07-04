import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS, SHADOW } from '@logora/shared/design';

interface WordBridgeSentenceCardProps {
  before: string;
  after: string;
  selectedWord?: string;
  blankPulse?: boolean;
}

export function WordBridgeSentenceCard({ before, after, selectedWord, blankPulse }: WordBridgeSentenceCardProps) {
  return (
    <LinearGradient colors={['#FFFFFF', '#FCE7F3']} style={[styles.card, SHADOW.soft]}>
      <Text style={styles.label}>Cümleyi tamamla</Text>
      <View style={styles.sentenceRow}>
        <Text style={styles.sentenceText}>{before} </Text>
        <View style={[styles.blank, blankPulse && styles.blankPulse]}>
          <Text style={styles.blankText}>{selectedWord ?? '___'}</Text>
        </View>
        <Text style={styles.sentenceText}> {after}</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 3,
    borderColor: '#F472B644',
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: '#DB2777',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  sentenceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sentenceText: { fontSize: 22, fontWeight: '800', color: '#1F2937', lineHeight: 32 },
  blank: {
    minWidth: 88,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: '#FFD93D33',
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#EC4899',
    alignItems: 'center',
  },
  blankPulse: { backgroundColor: '#FFD93D55' },
  blankText: { fontSize: 20, fontWeight: '900', color: '#DB2777' },
});
