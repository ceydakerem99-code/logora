import { Text, type TextProps, type TextStyle } from 'react-native';
import { TYPE } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';

type Variant = 'h1' | 'h2' | 'h3' | 'body' | 'bodyMedium' | 'caption' | 'label';

interface Props extends TextProps {
  variant?: Variant;
  color?: 'primary' | 'secondary' | 'muted' | 'accent' | 'danger' | 'default';
  children: React.ReactNode;
}

export function AdultText({ variant = 'body', color = 'default', style, children, ...props }: Props) {
  const theme = useAdultTheme();
  const colorMap = {
    default: theme.text,
    primary: theme.primary,
    secondary: theme.textSecondary,
    muted: theme.textMuted,
    accent: theme.accent,
    danger: theme.error,
  };

  return (
    <Text
      style={[{ color: colorMap[color] }, TYPE[variant] as TextStyle, style]}
      {...props}
    >
      {children}
    </Text>
  );
}
