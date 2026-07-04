import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface PaintWordsTopBarProps {
  paintedCount: number;
  totalParts: number;
  subjectTitle: string;
}

export function PaintWordsTopBar({ paintedCount, totalParts, subjectTitle }: PaintWordsTopBarProps) {
  const progress = totalParts > 0 ? paintedCount / totalParts : 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Boyama İlerlemesi</Text>
        <Text style={styles.subject}>{subjectTitle}</Text>
      </View>
      <View style={styles.track}>
        <LinearGradient
          colors={['#F97316', '#EF4444', '#A855F7', '#3B82F6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${progress * 100}%` }]}
        />
      </View>
      <Text style={styles.meta}>
        {paintedCount} / {totalParts} parça boyandı
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  title: { fontSize: 12, fontWeight: '800', color: '#78350F', textTransform: 'uppercase' },
  subject: { fontSize: 14, fontWeight: '900', color: '#92400E' },
  track: {
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  fill: { height: '100%', borderRadius: RADIUS.pill },
  meta: { fontSize: 13, fontWeight: '800', color: '#78350F', marginTop: SPACING.sm, textAlign: 'center' },
});
