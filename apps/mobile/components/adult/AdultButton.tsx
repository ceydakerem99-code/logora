import { Pressable, ActivityIndicator, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { MIN_TOUCH, RADIUS, SP } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';
import { AdultText } from './AdultTypography';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Variant = 'primary' | 'secondary' | 'ghost' | 'accent';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export function AdultButton({
  label, onPress, variant = 'primary', disabled, loading, fullWidth, icon, style,
}: Props) {
  const theme = useAdultTheme();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const colors: Record<Variant, { bg: string; text: string; border?: string }> = {
    primary: { bg: theme.primary, text: '#FFFFFF' },
    secondary: { bg: theme.secondaryMuted, text: theme.primary },
    accent: { bg: theme.accent, text: '#FFFFFF' },
    ghost: { bg: 'transparent', text: theme.primary, border: theme.border },
  };
  const c = colors[variant];

  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={disabled || loading}
      onPressIn={() => { scale.value = withTiming(0.97, { duration: 80 }); }}
      onPressOut={() => { scale.value = withTiming(1, { duration: 120 }); }}
      style={[
        animStyle,
        {
          minHeight: MIN_TOUCH,
          paddingHorizontal: SP.lg,
          paddingVertical: SP.sm + 4,
          borderRadius: RADIUS.lg,
          backgroundColor: c.bg,
          borderWidth: c.border ? 1 : 0,
          borderColor: c.border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.5 : 1,
          alignSelf: fullWidth ? 'stretch' : 'auto',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={c.text} />
      ) : (
        <>
          {icon}
          <AdultText variant="bodyMedium" style={{ color: c.text, marginLeft: icon ? SP.sm : 0, fontWeight: '600' }}>
            {label}
          </AdultText>
        </>
      )}
    </AnimatedPressable>
  );
}
