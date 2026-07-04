import { View, Text, StyleSheet } from 'react-native';
import { CHILD_UI } from './ChildDesignSystem';

interface ChildScoreRingProps {
  score: number;
  max?: number;
  size?: number;
}

export function ChildScoreRing({ score, max = 100, size = 168 }: ChildScoreRingProps) {
  const color = score >= 80 ? CHILD_UI.green : score >= 60 ? CHILD_UI.yellow : '#F87171';
  const trackColor = score >= 80 ? CHILD_UI.greenBg : score >= 60 ? CHILD_UI.yellowBg : '#FEE2E2';

  return (
    <View style={[styles.outer, { width: size, height: size, borderRadius: size / 2, backgroundColor: trackColor }]}>
      <View style={[styles.ring, { width: size - 16, height: size - 16, borderRadius: (size - 16) / 2, borderColor: color }]}>
        <Text style={[styles.score, { color }]}>{score}</Text>
        <Text style={styles.max}>/ {max}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { alignItems: 'center', justifyContent: 'center' },
  ring: {
    borderWidth: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  score: { fontSize: 48, fontWeight: '800', letterSpacing: -1 },
  max: { fontSize: 15, color: CHILD_UI.textMuted, fontWeight: '600', marginTop: -4 },
});
