import { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export function WorldMapBackground({ mapHeight }: { mapHeight: number }) {
  const cloudDrift = useSharedValue(0);
  const starPulse = useSharedValue(0.3);

  useEffect(() => {
    cloudDrift.value = withRepeat(
      withSequence(
        withTiming(20, { duration: 5000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 5000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    starPulse.value = withRepeat(
      withSequence(withTiming(1, { duration: 1200 }), withTiming(0.2, { duration: 1200 })),
      -1,
      true
    );
  }, []);

  const cloudStyle = useAnimatedStyle(() => ({ transform: [{ translateX: cloudDrift.value }] }));
  const starStyle = useAnimatedStyle(() => ({ opacity: starPulse.value }));

  return (
    <View style={[StyleSheet.absoluteFill, { minHeight: mapHeight }]} pointerEvents="none">
      <LinearGradient
        colors={['#1E1B4B', '#4338CA', '#7C3AED', '#C4B5FD', '#86EFAC']}
        locations={[0, 0.25, 0.45, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Stars */}
      {STAR_POSITIONS.map((s, i) => (
        <Animated.Text
          key={i}
          style={[styles.star, { left: s.x, top: s.y, fontSize: s.size }, i % 2 === 0 ? starStyle : undefined]}
        >
          ✦
        </Animated.Text>
      ))}

      <Animated.Text style={[styles.cloud, { top: 80, left: 20, fontSize: 40 }, cloudStyle]}>☁️</Animated.Text>
      <Animated.Text style={[styles.cloud, { top: 160, right: 30, fontSize: 32 }, cloudStyle]}>☁️</Animated.Text>

      {/* Glowing trees on sides */}
      <TextDecor emoji="🌳" left={8} bottom={mapHeight * 0.3} glow="#4ADE80" />
      <TextDecor emoji="🌲" right={12} bottom={mapHeight * 0.5} glow="#22C55E" />
      <TextDecor emoji="✨" left={width * 0.15} bottom={mapHeight * 0.65} glow="#FFD93D" />

      {/* Hills */}
      <View style={[styles.hill, { bottom: 0, height: 140, opacity: 0.4 }]} />
      <View style={[styles.hillFront, { bottom: 0, height: 90, opacity: 0.55 }]} />

      {/* Particles */}
      {PARTICLES.map((p) => (
        <FloatingParticle key={p.id} {...p} mapHeight={mapHeight} />
      ))}
    </View>
  );
}

function TextDecor({ emoji, left, right, bottom, glow }: { emoji: string; left?: number; right?: number; bottom: number; glow: string }) {
  const pulse = useSharedValue(0.5);
  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(withTiming(1, { duration: 1800 }), withTiming(0.4, { duration: 1800 })),
      -1,
      true
    );
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: 0.5 + pulse.value * 0.5 }));
  return (
    <Animated.Text style={[styles.tree, { left, right, bottom }, style, { textShadowColor: glow, textShadowRadius: 12 }]}>
      {emoji}
    </Animated.Text>
  );
}

function FloatingParticle({ left, delay, mapHeight }: { id: number; left: number; delay: number; mapHeight: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    const t = setTimeout(() => {
      y.value = withRepeat(
        withSequence(withTiming(-30, { duration: 2500 + delay }), withTiming(0, { duration: 2500 + delay })),
        -1,
        true
      );
    }, delay);
    return () => clearTimeout(t);
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const top = 100 + (delay % 5) * (mapHeight / 6);
  return <Animated.View style={[styles.particle, { left: `${left}%`, top }, style]} />;
}

const STAR_POSITIONS = [
  { x: 30, y: 40, size: 10 }, { x: 80, y: 60, size: 8 }, { x: width - 60, y: 50, size: 12 },
  { x: 120, y: 120, size: 8 }, { x: width - 100, y: 100, size: 10 }, { x: 200, y: 80, size: 6 },
];

const PARTICLES = Array.from({ length: 10 }, (_, i) => ({ id: i, left: 10 + i * 9, delay: i * 180 }));

const styles = StyleSheet.create({
  star: { position: 'absolute', color: '#FFD93D' },
  cloud: { position: 'absolute', opacity: 0.75 },
  tree: { position: 'absolute', fontSize: 36 },
  hill: {
    position: 'absolute',
    left: -60,
    right: -60,
    backgroundColor: '#059669',
    borderTopLeftRadius: 200,
    borderTopRightRadius: 200,
  },
  hillFront: {
    position: 'absolute',
    left: -30,
    right: -30,
    backgroundColor: '#4ADE80',
    borderTopLeftRadius: 160,
    borderTopRightRadius: 160,
  },
  particle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    shadowColor: '#FFD93D',
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
});
