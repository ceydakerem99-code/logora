import { View, Text } from 'react-native';
import { getScoreColor } from '../../lib/voiceAnalysis';
import type { TranscriptionResult } from '../../lib/voiceAnalysis';

interface SpeechScoreBarsProps {
  result: Pick<
    TranscriptionResult,
    'pronunciation_score' | 'fluency_score' | 'rhythm_score' | 'speed_score' | 'overall_score'
  >;
  compact?: boolean;
}

const METRICS = [
  { key: 'pronunciation_score' as const, label: 'Telaffuz' },
  { key: 'fluency_score' as const, label: 'Akıcılık' },
  { key: 'rhythm_score' as const, label: 'Ritim' },
  { key: 'speed_score' as const, label: 'Hız' },
];

export function SpeechScoreBars({ result, compact }: SpeechScoreBarsProps) {
  return (
    <View>
      {!compact && (
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-gray-500 text-xs font-semibold uppercase">Oturum Skoru</Text>
          <Text className="text-2xl font-extrabold" style={{ color: getScoreColor(result.overall_score) }}>
            %{result.overall_score}
          </Text>
        </View>
      )}
      {METRICS.map(({ key, label }) => {
        const score = result[key] ?? 0;
        return (
          <View key={key} className="mb-2">
            <View className="flex-row justify-between mb-1">
              <Text className="text-gray-600 text-xs font-medium">{label}</Text>
              <Text className="text-gray-800 text-xs font-bold">%{score}</Text>
            </View>
            <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <View
                className="h-full rounded-full"
                style={{ width: `${score}%`, backgroundColor: getScoreColor(score) }}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}
