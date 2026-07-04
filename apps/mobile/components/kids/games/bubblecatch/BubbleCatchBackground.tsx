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

const FISH = [
  { emoji: '🐠', left: '10%', top: '22%', size: 28, delay: 0 },
  { emoji: '🐟', left: '78%', top: '18%', size: 24, delay: 400 },
  { emoji: '🐡', left: '85%', top: '45%', size: 26, delay: 800 },
  { emoji: '✨', left: '12%', top: '55%', size: 14, delay: 200 },
  { emoji: '✨', left: '70%', top: '60%', size: 12, delay: 600 },
];

const CORALS = [
  { emoji: '🪸', left: '4%', bottom: 120, size: 40 },
  { emoji: '🪸', left: '72%', bottom: 100, size: 48 },
  { emoji: '🐚', left: '38%', bottom: 90, size: 32 },
  { emoji: '🌿', left: '88%', bottom: 130, size: 36 },
];

export function BubbleCatchBackground() {
  const rayShift = useSharedValue(0);
  const caustic = useSharedValue(0.3);

  useEffect(() => {
    rayShift.value = withRepeat(
      withSequence(withTiming(18, { duration: 5000, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 5000 })),
      -1,
      true
    );
    caustic.value = withRepeat(
      withSequence(withTiming(0.7, { duration: 2200 }), withTiming(0.25, { duration: 2200 })),
      -1,
      true
    );
  }, []);

  const rayStyle = useAnimatedStyle(() => ({ transform: [{ translateX: rayShift.value }] }));
  const causticStyle = useAnimatedStyle(() => ({ opacity: caustic.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#0C4A6E', '#0369A1', '#0284C7', '#38BDF8', '#7DD3FC']}
        locations={[0, 0.3, 0.55, 0.8, 1]}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.lightRay, rayStyle]}>
        <LinearGradient colors={['transparent', '#FFFFFF22', 'transparent']} style={styles.rayBand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
      </Animated.View>

      <Animated.View style={[styles.caustics, causticStyle]}>
        <View style={[styles.causticBlob, { left: width * 0.2, top: height * 0.15 }]} />
        <View style={[styles.causticBlob, { left: width * 0.55, top: height * 0.25, width: 90, height: 50 }]} />
      </Animated.View>

      {FISH.map((f, i) => (
        <GlowingFish key={i} {...f} />
      ))}

      {CORALS.map((c, i) => (
        <TextDecor key={i} {...c} index={i} />
      ))}

      <View style={styles.seafloor}>
        <LinearGradient colors={['transparent', '#0E7490AA']} style={StyleSheet.absoluteFill} />
      </View>
    </View>
  );
}

function GlowingFish({ emoji, left, top, size, delay }: { emoji: string; left: string; top: string; size: number; delay: number }) {
  const swimX = useSharedValue(0);
  const swimY = useSharedValue(0);
  const glow = useSharedValue(0.5);

  useEffect(() => {
    const t = setTimeout(() => {
      swimX.value = withRepeat(
        withSequence(withTiming(20, { duration: 2800 + delay }), withTiming(-20, { duration: 2800 + delay })),
        -1,
        true
      );
      swimY.value = withRepeat(
        withSequence(withTiming(-8, { duration: 1600 + delay }), withTiming(8, { duration: 1600 + delay })),
        -1,
        true
      );
      glow.value = withRepeat(withSequence(withTiming(1, { duration: 1200 }), withTiming(0.4, { duration: 1200 })), -1, true);
    }, delay);
    return () => clearTimeout(t);
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: swimX.value }, { translateY: swimY.value }],
    opacity: 0.6 + glow.value * 0.4,
  }));

  return (
    <Animated.Text style={[styles.fish, { left, top, fontSize: size }, style]}>
      {emoji}
    </Animated.Text>
  );
}

function TextDecor({ emoji, left, bottom, size, index }: { emoji: string; left: string; bottom: number; size: number; index: number }) {
  const sway = useSharedValue(0);
  useEffect(() => {
    sway.value = withRepeat(
      withSequence(withTiming(6, { duration: 2000 + index * 200 }), withTiming(-6, { duration: 2000 + index * 200 })),
      -1,
      true
    );
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${sway.value * 0.5}deg` }, { translateX: sway.value }] }));
  return (
    <Animated.Text style={[styles.coral, { left, bottom, fontSize: size }, style]}>
      {emoji}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  lightRay: { position: 'absolute', top: 0, left: -40, right: -40, height: height * 0.6 },
  rayBand: { flex: 1, transform: [{ skewX: '-12deg' }] },
  caustics: { ...StyleSheet.absoluteFillObject },
  causticBlob: {
    position: 'absolute',
    width: 70,
    height: 40,
    borderRadius: 40,
    backgroundColor: '#FFFFFF18',
  },
  fish: { position: 'absolute' },
  coral: { position: 'absolute' },
  seafloor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 140,
  },
});
