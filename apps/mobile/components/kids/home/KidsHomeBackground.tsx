import { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { HOME } from './homeTheme';

const { width } = Dimensions.get('window');

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: (i * 67 + 20) % (width - 20),
  top: 80 + (i * 93) % 320,
  size: 3 + (i % 3),
  delay: i * 200,
  tint: i % 3 === 0 ? HOME.yellow : i % 3 === 1 ? HOME.lavender : HOME.sky,
}));

export function KidsHomeBackground() {
  const cloud1 = useSharedValue(0);
  const cloud2 = useSharedValue(0);

  useEffect(() => {
    cloud1.value = withRepeat(
      withSequence(
        withTiming(12, { duration: 5000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 5000, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
    cloud2.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 5500, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 5500, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
  }, []);

  const cloudStyle1 = useAnimatedStyle(() => ({ transform: [{ translateX: cloud1.value }] }));
  const cloudStyle2 = useAnimatedStyle(() => ({ transform: [{ translateX: cloud2.value }] }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#E0F2FE', '#EDE9FE', '#F5F3FF']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />

      <Animated.Text style={[styles.cloud, { top: 60, left: 16, fontSize: 36 }, cloudStyle1]}>☁️</Animated.Text>
      <Animated.Text style={[styles.cloud, { top: 100, right: 20, fontSize: 28 }, cloudStyle2]}>☁️</Animated.Text>

      {PARTICLES.map((p) => (
        <FloatingSparkle key={p.id} {...p} />
      ))}
    </View>
  );
}

function FloatingSparkle({
  left,
  top,
  size,
  delay,
  tint,
}: {
  left: number;
  top: number;
  size: number;
  delay: number;
  tint: string;
}) {
  const y = useSharedValue(0);
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    const start = () => {
      y.value = withRepeat(
        withSequence(
          withTiming(-14, { duration: 2200 + delay }),
          withTiming(0, { duration: 2200 + delay }),
        ),
        -1,
        true,
      );
      opacity.value = withRepeat(
        withSequence(withTiming(0.9, { duration: 1400 }), withTiming(0.3, { duration: 1400 })),
        -1,
        true,
      );
    };
    const t = setTimeout(start, delay);
    return () => clearTimeout(t);
  }, [delay]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.spark,
        { left, top, width: size, height: size, borderRadius: size / 2, backgroundColor: tint },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  cloud: { position: 'absolute', opacity: 0.85 },
  spark: {
    position: 'absolute',
    shadowColor: HOME.lavender,
    shadowOpacity: 0.8,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
});
