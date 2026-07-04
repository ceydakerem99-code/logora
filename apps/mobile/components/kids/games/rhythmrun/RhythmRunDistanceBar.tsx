import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface RhythmRunDistanceBarProps {
  distance: number;
  goalDistance: number;
  label?: string;
}

export function RhythmRunDistanceBar({ distance, goalDistance, label }: RhythmRunDistanceBarProps) {
  const progress = goalDistance > 0 ? Math.min(1, distance / goalDistance) : 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Mesafe</Text>
        <Text style={styles.value}>{Math.round(distance)}m / {goalDistance}m</Text>
      </View>
      <View style={styles.track}>
        <LinearGradient
          colors={['#38BDF8', '#7C3AED', '#FFD93D']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${progress * 100}%` }]}
        />
        <View style={[styles.runnerDot, { left: `${progress * 100}%` }]}>
          <Text style={styles.dotEmoji}>🏃</Text>
        </View>
      </View>
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  title: { fontSize: 12, fontWeight: '800', color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase' },
  value: { fontSize: 14, fontWeight: '900', color: '#FFD93D' },
  track: {
    height: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: RADIUS.pill,
    overflow: 'visible',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  fill: { height: '100%', borderRadius: RADIUS.pill },
  runnerDot: { position: 'absolute', top: -10, marginLeft: -14 },
  dotEmoji: { fontSize: 22 },
  label: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.8)', marginTop: SPACING.sm, textAlign: 'center' },
});
