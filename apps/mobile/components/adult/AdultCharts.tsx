import { View, Dimensions } from 'react-native';
import Svg, { Polyline, Circle, Rect, Defs, LinearGradient as SvgGradient, Stop, Path } from 'react-native-svg';
import { SP } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';
import { AdultText } from './AdultTypography';

interface ChartPoint {
  label: string;
  value: number;
}

export function AdultLineChart({ data, height = 120, large }: { data: ChartPoint[]; height?: number; large?: boolean }) {
  const theme = useAdultTheme();
  const chartHeight = large ? 200 : height;
  const screenWidth = Dimensions.get('window').width;
  const width = screenWidth - SP.lg * 2 - SP.md * 2;

  if (data.every((d) => d.value === 0)) {
    return (
      <View style={{ height: chartHeight, alignItems: 'center', justifyContent: 'center' }}>
        <AdultText variant="caption" color="muted">Henüz veri yok</AdultText>
      </View>
    );
  }

  const padding = SP.md;
  const maxVal = Math.max(...data.map((d) => d.value), 100);
  const range = maxVal || 1;

  const coords = data.map((d, i) => ({
    x: padding + (i / Math.max(data.length - 1, 1)) * (width - padding * 2),
    y: chartHeight - padding - (d.value / range) * (chartHeight - padding * 2),
  }));

  const linePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPath = coords.length > 0
    ? `M ${coords[0].x} ${chartHeight - padding} ${coords.map((c) => `L ${c.x} ${c.y}`).join(' ')} L ${coords[coords.length - 1].x} ${chartHeight - padding} Z`
    : '';

  return (
    <View>
      <Svg width={width} height={chartHeight}>
        <Defs>
          <SvgGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={theme.chartPrimary} stopOpacity="0.2" />
            <Stop offset="1" stopColor={theme.chartPrimary} stopOpacity="0" />
          </SvgGradient>
        </Defs>
        {areaPath ? <Path d={areaPath} fill="url(#chartGrad)" /> : null}
        <Polyline points={linePoints} fill="none" stroke={theme.chartPrimary} strokeWidth={large ? 3 : 2.5} strokeLinecap="round" strokeLinejoin="round" />
        {coords.map((c, i) => (
          <Circle key={i} cx={c.x} cy={c.y} r={large ? 5 : 3.5} fill={theme.surface} stroke={theme.chartPrimary} strokeWidth={2} />
        ))}
      </Svg>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: SP.sm, marginTop: SP.sm }}>
        {data.map((d, i) => (
          <AdultText key={i} variant="caption" color="muted" style={{ fontSize: 10 }}>{d.label}</AdultText>
        ))}
      </View>
    </View>
  );
}

export function AdultBarChart({ data, height = 100 }: { data: ChartPoint[]; height?: number }) {
  const theme = useAdultTheme();
  const screenWidth = Dimensions.get('window').width;
  const width = screenWidth - SP.lg * 2 - SP.md * 2;
  const padding = SP.sm + SP.xs;
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const barWidth = (width - padding * 2) / data.length - SP.sm;

  return (
    <Svg width={width} height={height}>
      {data.map((d, i) => {
        const barHeight = (d.value / maxVal) * (height - padding * 2);
        const x = padding + i * (barWidth + SP.sm);
        const y = height - padding - barHeight;
        return <Rect key={i} x={x} y={y} width={barWidth} height={barHeight} fill={theme.chartSecondary} rx={6} opacity={0.85} />;
      })}
    </Svg>
  );
}

export function AdultPhonemeGrid({ phonemes }: { phonemes: { phoneme: string; accuracy: number }[] }) {
  const theme = useAdultTheme();
  if (phonemes.length === 0) {
    return <AdultText variant="caption" color="muted" style={{ textAlign: 'center', padding: SP.md }}>Fonem verisi yok</AdultText>;
  }
  return <AdultPhonemeHeatmap phonemes={phonemes} />;
}

function heatColor(accuracy: number, theme: ReturnType<typeof useAdultTheme>): string {
  if (accuracy >= 80) return theme.accent;
  if (accuracy >= 60) return theme.secondary;
  return theme.error;
}

export function AdultPhonemeHeatmap({ phonemes }: { phonemes: { phoneme: string; accuracy: number }[] }) {
  const theme = useAdultTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SP.sm }}>
      {phonemes.slice(0, 16).map((p) => {
        const color = heatColor(p.accuracy, theme);
        return (
          <View
            key={p.phoneme}
            style={{
              width: 56, height: 56, borderRadius: SP.sm + SP.xs,
              alignItems: 'center', justifyContent: 'center',
              backgroundColor: color + '22',
              borderWidth: 1, borderColor: color + '44',
            }}
          >
            <AdultText variant="bodyMedium" style={{ color, textTransform: 'uppercase' }}>{p.phoneme}</AdultText>
            <AdultText variant="caption" style={{ color, fontSize: 10, fontWeight: '600' }}>{p.accuracy}%</AdultText>
          </View>
        );
      })}
    </View>
  );
}

export function AdultStreakCalendar({ sessionDates }: { sessionDates: string[] }) {
  const theme = useAdultTheme();
  const days: { label: string; active: boolean; date: string }[] = [];
  const dayLabels = ['P', 'S', 'Ç', 'P', 'C', 'C', 'P'];
  const activeSet = new Set(sessionDates.map((d) => d.slice(0, 10)));

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ label: dayLabels[d.getDay()], active: activeSet.has(key), date: key });
  }

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {days.map((day) => (
        <View key={day.date} style={{ alignItems: 'center', gap: SP.sm }}>
          <AdultText variant="caption" color="muted" style={{ fontSize: 10 }}>{day.label}</AdultText>
          <View style={{
            width: 36, height: 36, borderRadius: 18,
            backgroundColor: day.active ? theme.accentMuted : theme.border + '80',
            borderWidth: day.active ? 2 : 1,
            borderColor: day.active ? theme.accent : theme.border,
            alignItems: 'center', justifyContent: 'center',
          }}>
            {day.active && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.accent }} />}
          </View>
        </View>
      ))}
    </View>
  );
}
