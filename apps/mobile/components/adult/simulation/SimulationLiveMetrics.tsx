import { View } from 'react-native';
import { SP, RADIUS } from '../../../lib/adult/theme';
import { useAdultTheme } from '../AdultThemeProvider';
import { AdultText } from '../AdultTypography';

interface Props {
  pronunciation: number;
  fluency: number;
  paceWpm: number;
  confidence: number;
  live?: boolean;
}

function MetricBar({ label, value, color }: { label: string; value: number; color: string }) {
  const theme = useAdultTheme();
  return (
    <View style={{ flex: 1, marginHorizontal: SP.xs }}>
      <AdultText variant="caption" color="muted" style={{ fontSize: 10 }}>{label}</AdultText>
      <View style={{ height: 4, backgroundColor: theme.border, borderRadius: 2, marginTop: 4, overflow: 'hidden' }}>
        <View style={{ height: '100%', width: `${Math.min(100, value)}%`, backgroundColor: color, borderRadius: 2 }} />
      </View>
      <AdultText variant="caption" style={{ marginTop: 2, fontSize: 10 }}>%{value}</AdultText>
    </View>
  );
}

export function SimulationLiveMetrics({ pronunciation, fluency, paceWpm, confidence, live }: Props) {
  const theme = useAdultTheme();
  return (
    <View style={{
      backgroundColor: theme.surface,
      borderRadius: RADIUS.lg,
      padding: SP.md,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: SP.md,
    }}>
      {live && (
        <AdultText variant="caption" color="primary" style={{ marginBottom: SP.sm, fontWeight: '600' }}>
          CANLI ANALİZ
        </AdultText>
      )}
      <View style={{ flexDirection: 'row' }}>
        <MetricBar label="Telaffuz" value={pronunciation} color={theme.primary} />
        <MetricBar label="Akıcılık" value={fluency} color={theme.secondary} />
        <MetricBar label="Özgüven" value={confidence} color={theme.accent} />
      </View>
      <AdultText variant="caption" color="muted" style={{ marginTop: SP.sm, textAlign: 'center' }}>
        Tempo: {paceWpm} kelime/dk
      </AdultText>
    </View>
  );
}
