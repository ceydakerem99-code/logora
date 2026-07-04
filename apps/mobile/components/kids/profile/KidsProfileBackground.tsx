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

const { width } = Dimensions.get('window');

const DECOR = [
  { emoji: '🖼️', left: '8%', top: '14%', size: 28 },
  { emoji: '🧸', left: '82%', top: '18%', size: 26 },
  { emoji: '📚', left: '6%', top: '42%', size: 24 },
  { emoji: '⭐', left: '88%', top: '38%', size: 22 },
];

export function KidsProfileBackground() {
  const drift = useSharedValue(0);

  useEffect(() => {
    drift.value = withRepeat(
      withSequence(withTiming(6, { duration: 5000, easing: Easing.inOut(Easing.sin) }), withTiming(-4, { duration: 5000 })),
      -1,
      true
    );
  }, []);

  const driftStyle = useAnimatedStyle(() => ({ transform: [{ translateX: drift.value }] }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#EDE9FE', '#FCE7F3', '#FFFBEB', '#E0F2FE']}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.cloud, { left: width * 0.1 }, driftStyle]}>
        <LinearGradient colors={['#FFFFFF88', 'transparent']} style={styles.cloudShape} />
      </Animated.View>

      <View style={styles.floor}>
        <LinearGradient colors={['#F5F3FF', '#EDE9FE']} style={StyleSheet.absoluteFill} />
      </View>

      {DECOR.map((d, i) => (
        <Text key={i} style={[styles.decor, { left: d.left, top: d.top, fontSize: d.size, opacity: 0.2 }]}>
          {d.emoji}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  cloud: { position: 'absolute', top: 60, width: 120, height: 60 },
  cloudShape: { flex: 1, borderRadius: 30 },
  floor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '28%',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  decor: { position: 'absolute' },
});
