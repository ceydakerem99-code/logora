import { Pressable, PressableProps, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { ANIMATION } from '@logora/shared/design';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface BouncePressableProps extends PressableProps {
  children: React.ReactNode;
  scaleTo?: number;
}

export function BouncePressable({ children, scaleTo = 0.96, onPressIn, onPressOut, style, ...rest }: BouncePressableProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      {...rest}
      style={[animStyle, style]}
      onPressIn={(e) => {
        scale.value = withSpring(scaleTo, ANIMATION.spring);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, ANIMATION.spring);
        onPressOut?.(e);
      }}
    >
      {children}
    </AnimatedPressable>
  );
}
