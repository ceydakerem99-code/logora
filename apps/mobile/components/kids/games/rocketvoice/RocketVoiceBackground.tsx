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

const STARS = Array.from({ length: 24 }, (_, i) => ({
  x: (i * 37 + 11) % width,
  y: (i * 53 + 20) % (height * 0.85),
  size: 6 + (i % 4) * 2,
  delay: i * 120,
}));

const ISLANDS = [
  { emoji: '🏝️', left: '8%', top: '18%', size: 36 },
  { emoji: '🪐', left: '72%', top: '12%', size: 44 },
  { emoji: '🌙', left: '82%', top: '28%', size: 28 },
  { emoji: '🛸', left: '5%', top: '38%', size: 32 },
];

export function RocketVoiceBackground({ launchMode }: { launchMode?: boolean }) {
  const nebulaShift = useSharedValue(0);
  const starTwinkle = useSharedValue(0.4);

  useEffect(() => {
    nebulaShift.value = withRepeat(
      withSequence(withTiming(12, { duration: 6000, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 6000 })),
      -1,
      true
    );
    starTwinkle.value = withRepeat(
      withSequence(withTiming(1, { duration: 1400 }), withTiming(0.25, { duration: 1400 })),
      -1,
      true
    );
  }, []);

  const nebulaStyle = useAnimatedStyle(() => ({ transform: [{ translateX: nebulaShift.value }] }));
  const twinkleStyle = useAnimatedStyle(() => ({ opacity: starTwinkle.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={launchMode ? ['#0F172A', '#312E81', '#6366F1'] : ['#1E1B4B', '#312E81', '#4338CA', '#6366F1']}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.nebula, nebulaStyle]}>
        <LinearGradient colors={['transparent', '#818CF855', 'transparent']} style={styles.nebulaBand} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} />
      </Animated.View>

      {STARS.map((s, i) => (
        <Animated.Text
          key={i}
          style={[styles.star, { left: s.x, top: s.y, fontSize: s.size }, i % 3 === 0 ? twinkleStyle : undefined]}
        >
          ✦
        </Animated.Text>
      ))}

      {ISLANDS.map((island, i) => (
        <FloatingIsland key={i} {...island} index={i} />
      ))}

      <TextDecor emoji="🪐" style={{ top: '8%', right: '12%', fontSize: 52 }} />
      <TextDecor emoji="⭐" style={{ top: '22%', left: '18%', fontSize: 24 }} />
    </View>
  );
}

function FloatingIsland({ emoji, left, top, size, index }: { emoji: string; left: string; top: string; size: number; index: number }) {
  const drift = useSharedValue(0);
  useEffect(() => {
    drift.value = withRepeat(
      withSequence(withTiming(8, { duration: 2200 + index * 300 }), withTiming(-8, { duration: 2200 + index * 300 })),
      -1,
      true
    );
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: drift.value }] }));
  return (
    <Animated.Text style={[styles.island, { left, top, fontSize: size }, style]}>
      {emoji}
    </Animated.Text>
  );
}

function TextDecor({ emoji, style }: { emoji: string; style: object }) {
  const pulse = useSharedValue(0.6);
  useEffect(() => {
    pulse.value = withRepeat(withSequence(withTiming(1, { duration: 1600 }), withTiming(0.5, { duration: 1600 })), -1, true);
  }, []);
  const anim = useAnimatedStyle(() => ({ opacity: pulse.value }));
  return <Animated.Text style={[styles.planet, style, anim]}>{emoji}</Animated.Text>;
}

const styles = StyleSheet.create({
  nebula: { ...StyleSheet.absoluteFillObject, justifyContent: 'center' },
  nebulaBand: { height: 180, width: '140%', marginLeft: '-20%' },
  star: { position: 'absolute', color: '#FDE68A' },
  island: { position: 'absolute', opacity: 0.85 },
  planet: { position: 'absolute' },
});
