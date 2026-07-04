import { View, Pressable, type ViewProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SP, RADIUS } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface AdultCardProps extends ViewProps {
  children: React.ReactNode;
  elevated?: boolean;
  onPress?: () => void;
  padding?: number;
}

export function AdultCard({ children, elevated, onPress, padding = SP.md, style, ...props }: AdultCardProps) {
  const theme = useAdultTheme();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const cardStyle = {
    backgroundColor: elevated ? theme.surfaceElevated : theme.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: theme.border,
    padding,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: elevated ? 6 : 3 },
    shadowOpacity: elevated ? 0.1 : 0.05,
    shadowRadius: elevated ? 16 : 8,
    elevation: elevated ? 4 : 2,
  };

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => { scale.value = withTiming(0.98, { duration: 100 }); }}
        onPressOut={() => { scale.value = withTiming(1, { duration: 150 }); }}
        style={[animStyle, cardStyle, style]}
        {...props}
      >
        {children}
      </AnimatedPressable>
    );
  }

  return (
    <View style={[cardStyle, style]} {...props}>
      {children}
    </View>
  );
}

export { AdultMetric, AdultSectionTitle, AdultProgressBar } from './AdultCardExtras';
