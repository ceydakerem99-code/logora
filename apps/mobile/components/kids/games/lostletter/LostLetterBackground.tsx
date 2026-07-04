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

const MUSHROOMS = [
  { left: '8%', bottom: 120, size: 34, glow: '#A78BFA' },
  { left: '28%', bottom: 90, size: 28, glow: '#34D399' },
  { left: '62%', bottom: 100, size: 32, glow: '#F472B6' },
  { left: '82%', bottom: 130, size: 26, glow: '#60A5FA' },
  { left: '45%', bottom: 75, size: 22, glow: '#FBBF24' },
];

const FIREFLIES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: `${6 + (i * 17) % 88}%` as `${number}%`,
  top: `${12 + (i * 23) % 55}%` as `${number}%`,
}));

export function LostLetterBackground() {
  const mist = useSharedValue(0);

  useEffect(() => {
    mist.value = withRepeat(
      withSequence(withTiming(12, { duration: 9000, easing: Easing.inOut(Easing.sin) }), withTiming(-6, { duration: 9000 })),
      -1,
      true
    );
  }, []);

  const mistStyle = useAnimatedStyle(() => ({ transform: [{ translateX: mist.value }] }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#022C22', '#064E3B', '#065F46', '#047857']}
        locations={[0, 0.4, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.stars}>
        {['✦', '·', '✦', '·', '✦', '·', '✦'].map((s, i) => (
          <Text key={i} style={[styles.star, { left: `${8 + i * 13}%`, top: `${4 + (i % 3) * 6}%` }]}>
            {s}
          </Text>
        ))}
      </View>

      <Animated.View style={[styles.mist, mistStyle]}>
        <LinearGradient colors={['transparent', '#FFFFFF0A', 'transparent']} style={styles.mistBand} />
      </Animated.View>

      {FIREFLIES.map((f) => (
        <Firefly key={f.id} {...f} />
      ))}

      {MUSHROOMS.map((m, i) => (
        <GlowingMushroom key={i} {...m} index={i} />
      ))}

      <Text style={styles.treeSilhouette}>🌲</Text>
      <Text style={[styles.treeSilhouette, { left: '78%', fontSize: 52, opacity: 0.25 }]}>🌲</Text>
    </View>
  );
}

function Firefly({ left, top, id }: { id: number; left: `${number}%`; top: `${number}%` }) {
  const glow = useSharedValue(0.2);
  const drift = useSharedValue(0);

  useEffect(() => {
    const delay = id * 180;
    const t = setTimeout(() => {
      glow.value = withRepeat(
        withSequence(withTiming(0.9, { duration: 1200 + id * 80 }), withTiming(0.15, { duration: 1200 + id * 80 })),
        -1,
        true
      );
      drift.value = withRepeat(
        withSequence(withTiming(-10, { duration: 2000 }), withTiming(10, { duration: 2000 })),
        -1,
        true
      );
    }, delay);
    return () => clearTimeout(t);
  }, [id]);

  const style = useAnimatedStyle(() => ({
    opacity: glow.value,
    transform: [{ translateX: drift.value }, { translateY: drift.value * 0.5 }],
  }));

  return (
    <Animated.View style={[styles.firefly, { left, top }, style]}>
      <View style={styles.fireflyCore} />
    </Animated.View>
  );
}

function GlowingMushroom({
  left,
  bottom,
  size,
  glow,
  index,
}: {
  left: string;
  bottom: number;
  size: number;
  glow: string;
  index: number;
}) {
  const pulse = useSharedValue(0.5);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(withTiming(1, { duration: 1400 + index * 250 }), withTiming(0.4, { duration: 1400 + index * 250 })),
      -1,
      true
    );
  }, [index]);

  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <Animated.View style={[{ position: 'absolute', left, bottom, alignItems: 'center' }, style]}>
      <View style={[styles.mushroomGlow, { width: size * 1.4, height: size * 0.5, backgroundColor: glow, borderRadius: size }]} />
      <Text style={{ fontSize: size }}>🍄</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stars: { ...StyleSheet.absoluteFillObject },
  star: { position: 'absolute', color: '#FDE68A', fontSize: 10, opacity: 0.6 },
  mist: { position: 'absolute', top: height * 0.15, left: -40, right: -40, height: 100 },
  mistBand: { flex: 1, borderRadius: 50 },
  firefly: { position: 'absolute', width: 8, height: 8 },
  fireflyCore: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FDE68A',
    shadowColor: '#FDE68A',
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  mushroomGlow: { position: 'absolute', bottom: 4, opacity: 0.45 },
  treeSilhouette: {
    position: 'absolute',
    left: '4%',
    bottom: 60,
    fontSize: 64,
    opacity: 0.2,
  },
});
