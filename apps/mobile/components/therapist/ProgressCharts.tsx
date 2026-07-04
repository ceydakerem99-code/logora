import { View, Text } from 'react-native';
import Svg, { Polyline, Circle, Rect, Line } from 'react-native-svg';
import { COLORS } from '@logora/shared/constants';
import type { ChartPoint } from '@logora/shared/analytics';

interface LineChartProps {
  data: ChartPoint[];
  color?: string;
  height?: number;
  label?: string;
}

export function SimpleLineChart({ data, color = COLORS.primary, height = 120, label }: LineChartProps) {
  if (data.length === 0) {
    return (
      <View style={{ height }} className="items-center justify-center">
        <Text className="text-gray-400 text-xs">Henüz veri yok</Text>
      </View>
    );
  }

  const width = 280;
  const padding = 16;
  const maxVal = Math.max(...data.map((d) => d.value), 100);
  const minVal = Math.min(...data.map((d) => d.value), 0);
  const range = maxVal - minVal || 1;

  const points = data.map((d, i) => {
    const x = padding + (i / Math.max(data.length - 1, 1)) * (width - padding * 2);
    const y = height - padding - ((d.value - minVal) / range) * (height - padding * 2);
    return `${x},${y}`;
  }).join(' ');

  return (
    <View>
      {label && <Text className="text-gray-500 text-xs mb-2">{label}</Text>}
      <Svg width={width} height={height}>
        <Line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#E5E7EB" strokeWidth={1} />
        <Polyline points={points} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => {
          const x = padding + (i / Math.max(data.length - 1, 1)) * (width - padding * 2);
          const y = height - padding - ((d.value - minVal) / range) * (height - padding * 2);
          return <Circle key={i} cx={x} cy={y} r={4} fill={color} />;
        })}
      </Svg>
      <View className="flex-row justify-between mt-1 px-1">
        {data.length <= 7
          ? data.map((d, i) => (
              <Text key={i} className="text-gray-400 text-[10px]">{d.label}</Text>
            ))
          : (
            <>
              <Text className="text-gray-400 text-[10px]">{data[0].label}</Text>
              <Text className="text-gray-400 text-[10px]">{data[data.length - 1].label}</Text>
            </>
          )}
      </View>
    </View>
  );
}

interface BarChartProps {
  data: ChartPoint[];
  color?: string;
  height?: number;
  label?: string;
}

export function SimpleBarChart({ data, color = COLORS.primary, height = 100, label }: BarChartProps) {
  if (data.length === 0) {
    return (
      <View style={{ height }} className="items-center justify-center">
        <Text className="text-gray-400 text-xs">Henüz veri yok</Text>
      </View>
    );
  }

  const width = 280;
  const padding = 12;
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const barWidth = (width - padding * 2) / data.length - 4;

  return (
    <View>
      {label && <Text className="text-gray-500 text-xs mb-2">{label}</Text>}
      <Svg width={width} height={height}>
        {data.map((d, i) => {
          const barHeight = ((d.value / maxVal) * (height - padding * 2));
          const x = padding + i * (barWidth + 4);
          const y = height - padding - barHeight;
          return (
            <Rect key={i} x={x} y={y} width={barWidth} height={barHeight} fill={color} rx={4} opacity={0.85} />
          );
        })}
      </Svg>
      <View className="flex-row justify-between mt-1 px-1">
        {data.map((d, i) => (
          <Text key={i} className="text-gray-400 text-[10px]" style={{ width: barWidth + 4, textAlign: 'center' }}>
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  color?: string;
}

export function MetricCard({ label, value, subtext, color = COLORS.primary }: MetricCardProps) {
  return (
    <View className="bg-white rounded-2xl p-4 border border-gray-100 flex-1 mx-1">
      <Text className="text-gray-400 text-xs mb-1">{label}</Text>
      <Text className="font-extrabold text-2xl" style={{ color }}>{value}</Text>
      {subtext && <Text className="text-gray-400 text-[10px] mt-0.5">{subtext}</Text>}
    </View>
  );
}
