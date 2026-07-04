import { View } from 'react-native';
import { SP } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';
import { AdultText } from './AdultTypography';

export function AdultMetric({ label, value, subtext, color }: {
  label: string; value: string | number; subtext?: string; color?: string;
}) {
  const theme = useAdultTheme();
  return (
    <View style={{ flex: 1 }}>
      <AdultText variant="label" color="muted" style={{ marginBottom: SP.xs }}>{label}</AdultText>
      <AdultText variant="h2" style={{ color: color ?? theme.primary }}>{value}</AdultText>
      {subtext && <AdultText variant="caption" color="muted" style={{ marginTop: 2 }}>{subtext}</AdultText>}
    </View>
  );
}

export function AdultSectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ marginBottom: SP.sm + SP.xs }}>
      <AdultText variant="h2">{title}</AdultText>
      {subtitle && <AdultText variant="caption" color="muted" style={{ marginTop: SP.xs }}>{subtitle}</AdultText>}
    </View>
  );
}

export function AdultProgressBar({ label, value, color }: { label: string; value: number; color?: string }) {
  const theme = useAdultTheme();
  const barColor = color ?? theme.primary;
  return (
    <View style={{ marginBottom: SP.sm + SP.xs }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: SP.sm }}>
        <AdultText variant="caption" color="secondary">{label}</AdultText>
        <AdultText variant="caption" style={{ fontWeight: '600' }}>%{value}</AdultText>
      </View>
      <View style={{ height: 6, backgroundColor: theme.border, borderRadius: 3, overflow: 'hidden' }}>
        <View style={{ height: '100%', width: `${Math.min(100, value)}%`, backgroundColor: barColor, borderRadius: 3 }} />
      </View>
    </View>
  );
}
