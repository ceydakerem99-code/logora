import { useEffect } from 'react';
import { View, Dimensions } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing,
} from 'react-native-reanimated';
import { useAdultTheme } from './AdultThemeProvider';

const { width } = Dimensions.get('window');

function Particle({ x, delay, size }: { x: number; delay: number; size: number }) {
  const theme = useAdultTheme();
  const opacity = useSharedValue(0.15);
  const translateY = useSharedValue(0);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.45, { duration: 3000 + delay, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    translateY.value = withRepeat(
      withTiming(-24, { duration: 4000 + delay, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      style={[{
        position: 'absolute',
        left: x,
        bottom: 80 + (delay % 120),
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: theme.secondary,
      }, style]}
    />
  );
}

export function AmbientParticles({ count = 8 }: { count?: number }) {
  const particles = Array.from({ length: count }, (_, i) => ({
    x: (width / count) * i + 16,
    delay: i * 400,
    size: 4 + (i % 3) * 2,
  }));

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none' }}>
      {particles.map((p, i) => (
        <Particle key={i} x={p.x} delay={p.delay} size={p.size} />
      ))}
    </View>
  );
}
