import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { RADIUS, SP } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';
import { AdultText } from './AdultTypography';

interface Props {
  progress: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  color?: string;
}

export function AdultProgressRing({
  progress, size = 120, strokeWidth = 10, label, sublabel, color,
}: Props) {
  const theme = useAdultTheme();
  const ringColor = color ?? theme.primary;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, progress) / 100) * circumference;

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke={theme.border} strokeWidth={strokeWidth} fill="none"
        />
        <Circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke={ringColor} strokeWidth={strokeWidth} fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        {label && <AdultText variant="h2" color="primary">{label}</AdultText>}
        {sublabel && <AdultText variant="caption" color="muted">{sublabel}</AdultText>}
      </View>
    </View>
  );
}

export function AdultMilestoneBanner({ title, subtitle, delta }: {
  title: string; subtitle?: string; delta?: number;
}) {
  const theme = useAdultTheme();
  return (
    <View style={{
      backgroundColor: theme.accentMuted,
      borderRadius: RADIUS.lg,
      padding: SP.md,
      borderWidth: 1,
      borderColor: theme.accent + '44',
      marginBottom: SP.md,
    }}>
      <AdultText variant="h3" color="accent">{title}</AdultText>
      {subtitle && <AdultText variant="caption" color="secondary" style={{ marginTop: SP.xs }}>{subtitle}</AdultText>}
      {delta != null && delta !== 0 && (
        <AdultText variant="caption" style={{ color: delta > 0 ? theme.accent : theme.error, marginTop: SP.xs, fontWeight: '700' }}>
          {delta > 0 ? '+' : ''}{delta}% bu hafta
        </AdultText>
      )}
    </View>
  );
}
