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

const { width, height } = Dimensions.get('window');

const FLOATING_BOOKS = [
  { emoji: '📖', left: '8%', top: '14%', size: 32, delay: 0 },
  { emoji: '📚', left: '78%', top: '10%', size: 36, delay: 300 },
  { emoji: '📜', left: '85%', top: '38%', size: 28, delay: 600 },
  { emoji: '📕', left: '6%', top: '42%', size: 30, delay: 200 },
];

const LETTERS = ['A', 'B', 'K', 'M', 'S', '✨', '★', 'φ'];

export function StoryKeeperBackground() {
  const shimmer = useSharedValue(0.3);

  useEffect(() => {
    shimmer.value = withRepeat(
      withSequence(withTiming(0.9, { duration: 1800 }), withTiming(0.2, { duration: 1800 })),
      -1,
      true
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({ opacity: shimmer.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#2E1065', '#5B21B6', '#7C3AED', '#A78BFA', '#DDD6FE']}
        locations={[0, 0.3, 0.55, 0.78, 1]}
        style={StyleSheet.absoluteFill}
      />

      {FLOATING_BOOKS.map((b, i) => (
        <FloatingBook key={i} {...b} />
      ))}

      {LETTERS.map((letter, i) => (
        <GlowingLetter key={i} letter={letter} index={i} shimmerStyle={i % 2 === 0 ? shimmerStyle : undefined} />
      ))}

      <Animated.Text style={[styles.spark, { top: height * 0.2, left: width * 0.45, fontSize: 24 }, shimmerStyle]}>✨</Animated.Text>
    </View>
  );
}

function FloatingBook({ emoji, left, top, size, delay }: { emoji: string; left: string; top: string; size: number; delay: number }) {
  const drift = useSharedValue(0);
  useEffect(() => {
    const t = setTimeout(() => {
      drift.value = withRepeat(
        withSequence(withTiming(-14, { duration: 2600 + delay }), withTiming(10, { duration: 2600 + delay })),
        -1,
        true
      );
    }, delay);
    return () => clearTimeout(t);
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: drift.value }, { rotate: `${drift.value * 0.3}deg` }] }));
  return <Animated.Text style={[{ position: 'absolute', left, top, fontSize: size, opacity: 0.75 }, style]}>{emoji}</Animated.Text>;
}

function GlowingLetter({ letter, index, shimmerStyle }: { letter: string; index: number; shimmerStyle?: object }) {
  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withRepeat(
      withSequence(withTiming(-10, { duration: 2000 + index * 200 }), withTiming(0, { duration: 2000 + index * 200 })),
      -1,
      true
    );
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));
  const left = `${10 + (index * 11) % 80}%`;
  const top = `${18 + (index * 7) % 55}%`;
  return (
    <Animated.Text style={[{ position: 'absolute', left, top, fontSize: 18 + (index % 3) * 4, color: '#FFD93D', fontWeight: '900' }, style, shimmerStyle as object]}>
      {letter}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  spark: { position: 'absolute', color: '#FFD93D' },
});
