import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SPACING, RADIUS } from '@logora/shared/design';

interface RhythmRunBeatMarkersProps {
  beatCount?: number;
  activeBeat: number;
  isPlaying: boolean;
}

export function RhythmRunBeatMarkers({ beatCount = 6, activeBeat, isPlaying }: RhythmRunBeatMarkersProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Ritim</Text>
      <View style={styles.row}>
        {Array.from({ length: beatCount }).map((_, i) => (
          <BeatDot key={i} active={isPlaying && i === activeBeat % beatCount} passed={i < activeBeat % beatCount} />
        ))}
      </View>
    </View>
  );
}

function BeatDot({ active, passed }: { active: boolean; passed: boolean }) {
  const scale = useSharedValue(1);
  const glow = useSharedValue(0.3);

  useEffect(() => {
    if (active) {
      scale.value = withSequence(withSpring(1.35), withSpring(1));
      glow.value = withTiming(1, { duration: 150 });
    } else {
      scale.value = withSpring(1);
      glow.value = withTiming(passed ? 0.7 : 0.3, { duration: 200 });
    }
  }, [active, passed]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: 0.35 + glow.value * 0.65,
  }));

  return (
    <Animated.View style={[styles.beat, active && styles.beatActive, passed && styles.beatPassed, style]}>
      <Text style={styles.beatIcon}>{active ? '🎵' : passed ? '✓' : '○'}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: SPACING.lg, marginTop: SPACING.md, alignItems: 'center' },
  label: { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', marginBottom: SPACING.sm },
  row: { flexDirection: 'row', gap: SPACING.sm },
  beat: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  beatActive: { backgroundColor: '#FFD93D44', borderColor: '#FFD93D' },
  beatPassed: { backgroundColor: '#38BDF844', borderColor: '#38BDF8' },
  beatIcon: { fontSize: 14 },
});
