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

export function WordBridgeBackground() {
  const riverFlow = useSharedValue(0);
  const sparkle = useSharedValue(0.4);

  useEffect(() => {
    riverFlow.value = withRepeat(
      withSequence(withTiming(30, { duration: 4000, easing: Easing.linear }), withTiming(0, { duration: 0 })),
      -1,
      false
    );
    sparkle.value = withRepeat(
      withSequence(withTiming(1, { duration: 1400 }), withTiming(0.25, { duration: 1400 })),
      -1,
      true
    );
  }, []);

  const riverStyle = useAnimatedStyle(() => ({ transform: [{ translateX: riverFlow.value }] }));
  const sparkleStyle = useAnimatedStyle(() => ({ opacity: sparkle.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#FBCFE8', '#F472B6', '#EC4899', '#DB2777']}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.roadWrap}>
        <LinearGradient colors={['#FDE68A', '#FBBF24', '#F59E0B']} style={styles.road} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} />
        <View style={styles.roadStripe} />
      </View>

      <Animated.View style={[styles.river, riverStyle]}>
        <LinearGradient colors={['#78350F', '#92400E', '#B45309', '#78350F']} style={styles.riverFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
      </Animated.View>

      <Text style={[styles.decor, { top: 60, left: 20, fontSize: 36 }]}>🍭</Text>
      <Text style={[styles.decor, { top: 90, right: 24, fontSize: 32 }]}>🧁</Text>
      <Animated.Text style={[styles.decor, { bottom: 200, left: 16, fontSize: 28 }, sparkleStyle]}>✨</Animated.Text>
      <Text style={[styles.decor, { bottom: 240, right: 20, fontSize: 40 }]}>🍬</Text>
      <Text style={[styles.decor, { top: 140, left: width * 0.4, fontSize: 24 }]}>🍩</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  roadWrap: { position: 'absolute', top: 0, left: 0, right: 0, height: 48, opacity: 0.85 },
  road: { flex: 1 },
  roadStripe: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#FFFFFF55',
    marginTop: -2,
  },
  river: { position: 'absolute', left: -40, right: -40, bottom: 180, height: 72, overflow: 'hidden', borderRadius: 36 },
  riverFill: { flex: 1, opacity: 0.92 },
  decor: { position: 'absolute' },
});
