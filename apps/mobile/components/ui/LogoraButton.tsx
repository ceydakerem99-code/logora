import { Pressable, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { RADIUS, ANIMATION } from '@logora/shared/design';
import type { AppMode } from '@logora/shared/design';
import { getModeTheme } from '@logora/shared/design';

type Variant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface LogoraButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  mode?: AppMode;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function LogoraButton({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled,
  loading,
  fullWidth,
  mode = 'child',
  icon,
  style,
}: LogoraButtonProps) {
  const theme = getModeTheme(mode);
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const sizeStyles = {
    sm: { py: 10, px: 16, font: 14 },
    md: { py: 16, px: 24, font: 16 },
    lg: { py: 20, px: 32, font: 18 },
  }[size];

  const content = (
    <>
      {loading ? (
        <ActivityIndicator color={variant === 'ghost' ? theme.colors.primary : '#fff'} />
      ) : (
        <>
          {icon}
          <Text style={[
            styles.label,
            { fontSize: sizeStyles.font },
            variant === 'ghost' && { color: theme.colors.primary },
            variant === 'accent' && { color: theme.colors.textPrimary },
          ]}>
            {label}
          </Text>
        </>
      )}
    </>
  );

  const handlePressIn = () => {
    scale.value = withSpring(0.96, ANIMATION.spring);
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, ANIMATION.spring);
  };

  if (variant === 'primary') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={[animStyle, fullWidth && styles.full, style, disabled && styles.disabled]}
      >
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.btn, { paddingVertical: sizeStyles.py, paddingHorizontal: sizeStyles.px, borderRadius: RADIUS.button }]}
        >
          {content}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  const bgMap: Record<Variant, string> = {
    primary: theme.colors.primary,
    secondary: theme.colors.secondary + '33',
    accent: theme.colors.accent,
    ghost: 'transparent',
    danger: theme.colors.danger,
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      style={[
        animStyle,
        styles.btn,
        {
          backgroundColor: bgMap[variant],
          paddingVertical: sizeStyles.py,
          paddingHorizontal: sizeStyles.px,
          borderRadius: RADIUS.button,
          borderWidth: variant === 'ghost' ? 2 : 0,
          borderColor: theme.colors.primary,
        },
        fullWidth && styles.full,
        style,
        disabled && styles.disabled,
      ]}
    >
      {content}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  label: { color: '#fff', fontWeight: '800', letterSpacing: 0.2 },
  full: { width: '100%' },
  disabled: { opacity: 0.5 },
});
