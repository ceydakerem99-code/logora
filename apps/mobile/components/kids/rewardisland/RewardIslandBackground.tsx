import { useEffect } from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const PALMS = [
  { left: '2%', bottom: 80, size: 52 },
  { left: '88%', bottom: 100, size: 48 },
  { left: '72%', bottom: 60, size: 38 },
];

const TREASURES = [
  { emoji: '💰', left: '18%', bottom: 140 },
  { emoji: '🏺', left: '55%', bottom: 120 },
  { emoji: '💎', left: '80%', bottom: 160 },
];

export function RewardIslandBackground() {
  const wave = useSharedValue(0);
  const confetti = useSharedValue(0);

  useEffect(() => {
    wave.value = withRepeat(
      withSequence(withTiming(8, { duration: 4000, easing: Easing.inOut(Easing.sin) }), withTiming(-4, { duration: 4000 })),
      -1,
      true
    );
    confetti.value = withRepeat(
      withSequence(withTiming(1, { duration: 2200 }), withTiming(0.3, { duration: 2200 })),
      -1,
      true
    );
  }, []);

  const waveStyle = useAnimatedStyle(() => ({ transform: [{ translateX: wave.value }] }));
  const confettiStyle = useAnimatedStyle(() => ({ opacity: confetti.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#38BDF8', '#FDE047', '#FBBF24', '#F97316']}
        locations={[0, 0.35, 0.65, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.sun}>
        <LinearGradient colors={['#FEF08A', '#FACC15']} style={styles.sunDisc} />
      </View>

      <Animated.View style={[styles.waveBand, waveStyle]}>
        <LinearGradient colors={['#0EA5E988', '#0284C766', 'transparent']} style={styles.waveGrad} />
      </Animated.View>

      <View style={styles.beach}>
        <LinearGradient colors={['#FDE68A', '#FBBF24']} style={StyleSheet.absoluteFill} />
      </View>

      {PALMS.map((p, i) => (
        <Text key={i} style={[styles.palm, { left: p.left, bottom: p.bottom, fontSize: p.size }]}>
          🌴
        </Text>
      ))}

      {TREASURES.map((t, i) => (
        <TreasureFloat key={i} {...t} index={i} />
      ))}

      <Animated.View style={[styles.confettiRow, confettiStyle]}>
        {['🎈', '🎊', '✨', '🎉', '🎈'].map((c, i) => (
          <Text key={i} style={[styles.confetti, { marginLeft: i * (width / 6) }]}>
            {c}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

function TreasureFloat({ emoji, left, bottom, index }: { emoji: string; left: string; bottom: number; index: number }) {
  const bob = useSharedValue(0);
  useEffect(() => {
    bob.value = withRepeat(
      withSequence(withTiming(-8, { duration: 1600 + index * 200 }), withTiming(0, { duration: 1600 + index * 200 })),
      -1,
      true
    );
  }, [index]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));
  return (
    <Animated.Text style={[{ position: 'absolute', left, bottom, fontSize: 28, opacity: 0.55 }, style]}>{emoji}</Animated.Text>
  );
}

const styles = StyleSheet.create({
  sun: { position: 'absolute', top: 40, right: 30 },
  sunDisc: { width: 72, height: 72, borderRadius: 36 },
  waveBand: { position: 'absolute', top: height * 0.42, left: -30, right: -30, height: 80 },
  waveGrad: { flex: 1, borderRadius: 40 },
  beach: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: height * 0.28,
  },
  palm: { position: 'absolute', opacity: 0.7 },
  confettiRow: { position: 'absolute', top: 100, left: 0, right: 0, flexDirection: 'row' },
  confetti: { fontSize: 22 },
});
