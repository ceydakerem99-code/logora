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

const TOWERS = [
  { left: '6%', bottom: 140, size: 52, glow: '#FBBF24' },
  { left: '78%', bottom: 160, size: 46, glow: '#F59E0B' },
  { left: '42%', bottom: 200, size: 38, glow: '#FDE68A' },
];

const RUINS = [
  { emoji: '🏛️', left: '4%', bottom: 90, size: 36 },
  { emoji: '🪨', left: '88%', bottom: 100, size: 32 },
  { emoji: '⛩️', left: '72%', bottom: 80, size: 28 },
  { emoji: '🗿', left: '14%', bottom: 70, size: 30 },
];

const CRYSTALS = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  left: `${10 + (i * 11) % 80}%` as `${number}%`,
  top: `${18 + (i * 17) % 45}%` as `${number}%`,
  size: 10 + (i % 3) * 4,
}));

export function PuzzleBossBackground() {
  const mist = useSharedValue(0);
  const aurora = useSharedValue(0.4);

  useEffect(() => {
    mist.value = withRepeat(
      withSequence(withTiming(18, { duration: 8000, easing: Easing.inOut(Easing.sin) }), withTiming(-8, { duration: 8000 })),
      -1,
      true
    );
    aurora.value = withRepeat(
      withSequence(withTiming(0.85, { duration: 2200 }), withTiming(0.35, { duration: 2200 })),
      -1,
      true
    );
  }, []);

  const mistStyle = useAnimatedStyle(() => ({ transform: [{ translateX: mist.value }] }));
  const auroraStyle = useAnimatedStyle(() => ({ opacity: aurora.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#451A03', '#92400E', '#D97706', '#FDE68A']}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.aurora, auroraStyle]}>
        <LinearGradient colors={['transparent', '#FBBF2444', '#A855F733', 'transparent']} style={styles.auroraBand} />
      </Animated.View>

      <Animated.View style={[styles.mist, mistStyle]}>
        <LinearGradient colors={['transparent', '#FFFFFF14', 'transparent']} style={styles.mistBand} />
      </Animated.View>

      {CRYSTALS.map((c) => (
        <FloatingCrystal key={c.id} {...c} />
      ))}

      {TOWERS.map((t, i) => (
        <GlowingTower key={i} {...t} index={i} />
      ))}

      {RUINS.map((r, i) => (
        <RuinDecor key={i} {...r} index={i} />
      ))}

      <Text style={styles.mountain}>⛰️</Text>
    </View>
  );
}

function FloatingCrystal({ left, top, size, id }: { id: number; left: `${number}%`; top: `${number}%`; size: number }) {
  const float = useSharedValue(0);
  const glow = useSharedValue(0.5);

  useEffect(() => {
    const delay = id * 120;
    const t = setTimeout(() => {
      float.value = withRepeat(
        withSequence(withTiming(-16, { duration: 1800 + id * 100 }), withTiming(0, { duration: 1800 + id * 100 })),
        -1,
        true
      );
      glow.value = withRepeat(
        withSequence(withTiming(1, { duration: 1400 }), withTiming(0.3, { duration: 1400 })),
        -1,
        true
      );
    }, delay);
    return () => clearTimeout(t);
  }, [id]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: float.value }],
    opacity: glow.value,
  }));

  return (
    <Animated.View style={[styles.crystal, { left, top, width: size, height: size, borderRadius: size / 2 }, style]} />
  );
}

function GlowingTower({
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
  const pulse = useSharedValue(0.6);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(withTiming(1, { duration: 1600 + index * 300 }), withTiming(0.45, { duration: 1600 + index * 300 })),
      -1,
      true
    );
  }, [index]);

  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <Animated.View style={[{ position: 'absolute', left, bottom, alignItems: 'center' }, style]}>
      <Text style={{ fontSize: size * 0.35, marginBottom: -4 }}>💎</Text>
      <View style={[styles.tower, { height: size, borderColor: glow }]}>
        <LinearGradient colors={[glow, `${glow}88`, '#78350F']} style={StyleSheet.absoluteFill} />
      </View>
    </Animated.View>
  );
}

function RuinDecor({
  emoji,
  left,
  bottom,
  size,
  index,
}: {
  emoji: string;
  left: string;
  bottom: number;
  size: number;
  index: number;
}) {
  const sway = useSharedValue(0);
  useEffect(() => {
    sway.value = withRepeat(
      withSequence(withTiming(3, { duration: 3000 + index * 500 }), withTiming(-3, { duration: 3000 + index * 500 })),
      -1,
      true
    );
  }, [index]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${sway.value * 0.3}deg` }] }));
  return (
    <Animated.Text style={[{ position: 'absolute', left, bottom, fontSize: size }, style]}>{emoji}</Animated.Text>
  );
}

const styles = StyleSheet.create({
  aurora: { position: 'absolute', top: height * 0.08, left: -40, right: -40, height: 160 },
  auroraBand: { flex: 1, borderRadius: 80 },
  mist: { position: 'absolute', top: height * 0.25, left: -30, right: -30, height: 100 },
  mistBand: { flex: 1, borderRadius: 50 },
  crystal: {
    position: 'absolute',
    backgroundColor: '#FBBF24',
    shadowColor: '#FDE68A',
    shadowOpacity: 0.95,
    shadowRadius: 10,
  },
  tower: {
    width: 28,
    borderRadius: 6,
    borderWidth: 2,
    overflow: 'hidden',
  },
  mountain: {
    position: 'absolute',
    right: '8%',
    top: '12%',
    fontSize: 64,
    opacity: 0.35,
  },
});
