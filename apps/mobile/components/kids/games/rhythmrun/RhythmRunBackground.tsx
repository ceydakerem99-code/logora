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

export function RhythmRunBackground({ speed = 1 }: { speed?: number }) {
  const waveShift = useSharedValue(0);
  const lightPulse = useSharedValue(0.4);

  useEffect(() => {
    const dur = Math.max(800, 3200 / speed);
    waveShift.value = withRepeat(
      withTiming(-width, { duration: dur, easing: Easing.linear }),
      -1,
      false
    );
    lightPulse.value = withRepeat(
      withSequence(withTiming(1, { duration: 600 }), withTiming(0.3, { duration: 600 })),
      -1,
      true
    );
  }, [speed]);

  const waveStyle = useAnimatedStyle(() => ({ transform: [{ translateX: waveShift.value }] }));
  const lightStyle = useAnimatedStyle(() => ({ opacity: lightPulse.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#0C4A6E', '#0369A1', '#0284C7', '#38BDF8']}
        locations={[0, 0.35, 0.65, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.tunnelTop}>
        <LinearGradient colors={['#7C3AED88', '#0EA5E988', 'transparent']} style={StyleSheet.absoluteFill} />
      </View>

      {[0, 1, 2].map((i) => (
        <Animated.View key={i} style={[styles.rhythmLight, { left: `${20 + i * 28}%`, top: 80 + i * 40 }, lightStyle]}>
          <LinearGradient colors={['#FFD93D', '#F472B6', 'transparent']} style={styles.lightBeam} />
        </Animated.View>
      ))}

      <Animated.View style={[styles.waveLayer, waveStyle]}>
        <View style={styles.waveRow}>
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={[styles.waveTunnel, { opacity: 0.15 + (i % 3) * 0.08 }]} />
          ))}
        </View>
      </Animated.View>

      <Text style={[styles.decor, { top: 100, left: 16 }]}>🫧</Text>
      <Text style={[styles.decor, { top: 130, right: 20 }]}>✨</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tunnelTop: { position: 'absolute', top: 0, left: 0, right: 0, height: height * 0.35 },
  rhythmLight: { position: 'absolute', width: 60, height: 120, alignItems: 'center' },
  lightBeam: { width: 8, height: '100%', borderRadius: 4 },
  waveLayer: { position: 'absolute', bottom: height * 0.28, left: 0, flexDirection: 'row' },
  waveRow: { flexDirection: 'row' },
  waveTunnel: {
    width: width * 0.45,
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    marginRight: 20,
  },
  decor: { position: 'absolute', fontSize: 28 },
});
