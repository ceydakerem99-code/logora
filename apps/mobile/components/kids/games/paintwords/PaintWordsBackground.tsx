import { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const SPLASHES = [
  { color: '#EF4444', left: '5%', top: '12%', size: 48, rot: -15 },
  { color: '#3B82F6', left: '82%', top: '8%', size: 40, rot: 20 },
  { color: '#F59E0B', left: '88%', top: '35%', size: 36, rot: -8 },
  { color: '#A855F7', left: '8%', top: '38%', size: 44, rot: 12 },
  { color: '#22C55E', left: '75%', top: '55%', size: 32, rot: -20 },
];

export function PaintWordsBackground() {
  const easelGlow = useSharedValue(0.4);

  useEffect(() => {
    easelGlow.value = withRepeat(
      withSequence(withTiming(0.85, { duration: 2000 }), withTiming(0.35, { duration: 2000 })),
      -1,
      true
    );
  }, []);

  const glowStyle = useAnimatedStyle(() => ({ opacity: easelGlow.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#FEF3C7', '#FDE68A', '#FBBF24', '#F59E0B']}
        locations={[0, 0.4, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.studioWall}>
        <LinearGradient colors={['#FFFBEB', '#FEF3C7']} style={StyleSheet.absoluteFill} />
      </View>

      {SPLASHES.map((s, i) => (
        <Splash key={i} {...s} />
      ))}

      <Animated.View style={[styles.easel, glowStyle]}>
        <Text style={styles.easelEmoji}>🖼️</Text>
      </Animated.View>

      <Text style={[styles.decor, { bottom: 180, left: 16, fontSize: 32 }]}>🎨</Text>
      <Text style={[styles.decor, { bottom: 200, right: 20, fontSize: 28 }]}>🖌️</Text>
    </View>
  );
}

function Splash({ color, left, top, size, rot }: { color: string; left: string; top: string; size: number; rot: number }) {
  const drip = useSharedValue(0);
  useEffect(() => {
    drip.value = withRepeat(
      withSequence(withTiming(6, { duration: 1800 }), withTiming(0, { duration: 1800 })),
      -1,
      true
    );
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: drip.value }, { rotate: `${rot}deg` }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left, top, width: size, height: size * 0.7, backgroundColor: color + '55', borderRadius: size / 2 }, style]} />
  );
}

const styles = StyleSheet.create({
  studioWall: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    height: 120,
    borderRadius: 12,
    overflow: 'hidden',
    opacity: 0.6,
  },
  easel: { position: 'absolute', top: 90, right: width * 0.12, alignItems: 'center' },
  easelEmoji: { fontSize: 40 },
  decor: { position: 'absolute' },
});
