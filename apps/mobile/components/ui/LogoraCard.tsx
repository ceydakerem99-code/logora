import { Pressable, View, StyleSheet, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SHADOW, RADIUS, ANIMATION, SPACING } from '@logora/shared/design';
import type { AppMode } from '@logora/shared/design';
import { getModeTheme } from '@logora/shared/design';

interface LogoraCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  mode?: AppMode;
  variant?: 'elevated' | 'flat' | 'accent';
  padding?: number;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function LogoraCard({
  children,
  onPress,
  mode = 'child',
  variant = 'elevated',
  padding = SPACING.lg,
  style,
}: LogoraCardProps) {
  const theme = getModeTheme(mode);
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const cardStyle = [
    styles.card,
    {
      backgroundColor: variant === 'accent' ? theme.colors.accent + '22' : theme.colors.surface,
      borderRadius: RADIUS.card,
      padding,
      borderWidth: variant === 'flat' ? 1 : 0,
      borderColor: theme.colors.border,
    },
    variant === 'elevated' && SHADOW.card,
    style,
  ];

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.98, ANIMATION.spring); }}
        onPressOut={() => { scale.value = withSpring(1, ANIMATION.spring); }}
        style={[animStyle, cardStyle]}
      >
        {children}
      </AnimatedPressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
});
