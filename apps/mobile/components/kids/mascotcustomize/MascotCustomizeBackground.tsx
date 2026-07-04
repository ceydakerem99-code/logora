import { useEffect } from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export function MascotCustomizeBackground() {
  const twinkle = useSharedValue(0.4);

  useEffect(() => {
    twinkle.value = withRepeat(
      withSequence(withTiming(1, { duration: 1400 }), withTiming(0.35, { duration: 1400 })),
      -1,
      true
    );
  }, []);

  const lightStyle = useAnimatedStyle(() => ({ opacity: twinkle.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#FDF4FF', '#FAE8FF', '#FCE7F3', '#FFFBEB']}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.mirrorLeft}>
        <LinearGradient colors={['#FFFFFFAA', '#E9D5FF88']} style={styles.mirrorGlass} />
        <Text style={styles.mirrorFrame}>🪞</Text>
      </View>
      <View style={styles.mirrorRight}>
        <LinearGradient colors={['#FFFFFFAA', '#FBCFE888']} style={styles.mirrorGlass} />
        <Text style={styles.mirrorFrame}>🪞</Text>
      </View>

      <Animated.View style={[styles.spotlight, lightStyle]}>
        <LinearGradient colors={['#FFFFFF66', 'transparent']} style={styles.spotGrad} />
      </Animated.View>

      <Text style={styles.bulb1}>💡</Text>
      <Text style={styles.bulb2}>💡</Text>
      <View style={styles.rug}>
        <LinearGradient colors={['#F5D0FE', '#F0ABFC']} style={StyleSheet.absoluteFill} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mirrorLeft: {
    position: 'absolute',
    left: 12,
    top: 120,
    width: 56,
    height: 80,
    alignItems: 'center',
    opacity: 0.45,
  },
  mirrorRight: {
    position: 'absolute',
    right: 12,
    top: 130,
    width: 56,
    height: 80,
    alignItems: 'center',
    opacity: 0.45,
  },
  mirrorGlass: { width: 48, height: 64, borderRadius: 24, borderWidth: 3, borderColor: '#DDD6FE' },
  mirrorFrame: { position: 'absolute', bottom: -8, fontSize: 22 },
  spotlight: {
    position: 'absolute',
    top: 40,
    left: width / 2 - 80,
    width: 160,
    height: 200,
  },
  spotGrad: { flex: 1, borderBottomLeftRadius: 80, borderBottomRightRadius: 80 },
  bulb1: { position: 'absolute', top: 48, left: '18%', fontSize: 20, opacity: 0.5 },
  bulb2: { position: 'absolute', top: 52, right: '18%', fontSize: 20, opacity: 0.5 },
  rug: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 140,
    height: 48,
    borderRadius: 24,
    opacity: 0.35,
  },
});
