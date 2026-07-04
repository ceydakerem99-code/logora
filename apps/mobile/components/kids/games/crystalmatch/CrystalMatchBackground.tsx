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

const CREATURES = [
  { emoji: '🦋', left: '12%', top: '20%', size: 22 },
  { emoji: '🐿️', left: '82%', top: '24%', size: 24 },
  { emoji: '🦉', left: '78%', top: '52%', size: 20 },
  { emoji: '🍄', left: '8%', top: '58%', size: 26 },
];

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: (i * 29 + 8) % width,
  top: (i * 41 + 30) % (height * 0.75),
  size: 4 + (i % 3) * 2,
}));

export function CrystalMatchBackground() {
  const mist = useSharedValue(0);
  const firefly = useSharedValue(0.3);

  useEffect(() => {
    mist.value = withRepeat(
      withSequence(withTiming(14, { duration: 7000, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 7000 })),
      -1,
      true
    );
    firefly.value = withRepeat(
      withSequence(withTiming(1, { duration: 1600 }), withTiming(0.15, { duration: 1600 })),
      -1,
      true
    );
  }, []);

  const mistStyle = useAnimatedStyle(() => ({ transform: [{ translateX: mist.value }] }));
  const fireflyStyle = useAnimatedStyle(() => ({ opacity: firefly.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#064E3B', '#059669', '#34D399', '#A7F3D0']}
        locations={[0, 0.35, 0.65, 1]}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.mist, mistStyle]}>
        <LinearGradient colors={['transparent', '#FFFFFF18', 'transparent']} style={styles.mistBand} />
      </Animated.View>

      {PARTICLES.map((p) => (
        <FloatingParticle key={p.id} {...p} />
      ))}

      {CREATURES.map((c, i) => (
        <HiddenCreature key={i} {...c} index={i} fireflyStyle={i % 2 === 0 ? fireflyStyle : undefined} />
      ))}

      <TextDecor emoji="🌳" style={{ left: '4%', bottom: 100, fontSize: 48 }} />
      <TextDecor emoji="🌲" style={{ right: '6%', bottom: 120, fontSize: 42 }} />
    </View>
  );
}

function FloatingParticle({ left, top, size, id }: { id: number; left: number; top: number; size: number }) {
  const float = useSharedValue(0);
  useEffect(() => {
    const t = setTimeout(() => {
      float.value = withRepeat(
        withSequence(withTiming(-20, { duration: 2200 + id * 150 }), withTiming(0, { duration: 2200 + id * 150 })),
        -1,
        true
      );
    }, id * 100);
    return () => clearTimeout(t);
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));
  return (
    <Animated.View style={[styles.particle, { left, top, width: size, height: size, borderRadius: size / 2 }, style]} />
  );
}

function HiddenCreature({
  emoji,
  left,
  top,
  size,
  index,
  fireflyStyle,
}: {
  emoji: string;
  left: string;
  top: string;
  size: number;
  index: number;
  fireflyStyle?: ReturnType<typeof useAnimatedStyle>;
}) {
  const peek = useSharedValue(0.4);
  useEffect(() => {
    peek.value = withRepeat(
      withSequence(withTiming(0.9, { duration: 2500 + index * 400 }), withTiming(0.25, { duration: 2500 + index * 400 })),
      -1,
      true
    );
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: peek.value }));
  return (
    <Animated.Text style={[{ position: 'absolute', left, top, fontSize: size }, style, fireflyStyle as object]}>
      {emoji}
    </Animated.Text>
  );
}

function TextDecor({ emoji, style }: { emoji: string; style: object }) {
  const sway = useSharedValue(0);
  useEffect(() => {
    sway.value = withRepeat(
      withSequence(withTiming(5, { duration: 2000 }), withTiming(-5, { duration: 2000 })),
      -1,
      true
    );
  }, []);
  const anim = useAnimatedStyle(() => ({ transform: [{ rotate: `${sway.value * 0.4}deg` }] }));
  return <Animated.Text style={[{ position: 'absolute' }, style, anim]}>{emoji}</Animated.Text>;
}

const styles = StyleSheet.create({
  mist: { position: 'absolute', top: height * 0.2, left: -30, right: -30, height: 120 },
  mistBand: { flex: 1, borderRadius: 60 },
  particle: {
    position: 'absolute',
    backgroundColor: '#FFD93D',
    shadowColor: '#FFD93D',
    shadowOpacity: 0.9,
    shadowRadius: 8,
  },
});
