import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

const CONFETTI = ['✨', '🎉', '⭐', '💫', '🌟', '🎊'];

function ConfettiPiece({ emoji, left, delay }: { emoji: string; left: number; delay: number }) {
  const translateY = useSharedValue(-20);
  const opacity = useSharedValue(0);
  const rotate = useSharedValue(0);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.9, { duration: 400 }),
        withTiming(0.4, { duration: 1200 }),
        withTiming(0, { duration: 600 }),
      ),
      -1,
      false,
    );
    translateY.value = withRepeat(
      withTiming(420, { duration: 3200 + delay, easing: Easing.linear }),
      -1,
      false,
    );
    rotate.value = withRepeat(withTiming(360, { duration: 4000 + delay }), -1, false);
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { rotate: `${rotate.value}deg` }],
    opacity: opacity.value,
  }));

  return (
    <Animated.Text style={[styles.confetti, { left: `${left}%` }, style]}>{emoji}</Animated.Text>
  );
}

export function SessionSummaryBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#4F46E5', '#7C3AED', '#A855F7', '#F59E0B']}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      {CONFETTI.map((emoji, i) => (
        <ConfettiPiece key={`${emoji}-${i}`} emoji={emoji} left={8 + i * 15} delay={i * 280} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  confetti: {
    position: 'absolute',
    top: 0,
    fontSize: 22,
  },
});
