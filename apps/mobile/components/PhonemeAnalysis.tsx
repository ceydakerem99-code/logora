import { View, Text } from 'react-native';
import { getScoreColor } from '../lib/voiceAnalysis';

interface PhonemeAnalysisProps {
  phonemeAnalysis: Record<string, number>;
  expectedText?: string;
}

export function PhonemeAnalysis({ phonemeAnalysis, expectedText }: PhonemeAnalysisProps) {
  const entries = Object.entries(phonemeAnalysis)
    .filter(([phoneme]) => {
      if (!expectedText) return true;
      return expectedText.toUpperCase().includes(phoneme);
    })
    .sort(([, a], [, b]) => a - b);

  if (entries.length === 0) {
    return (
      <Text className="text-gray-400 text-sm text-center py-2">
        Bu kelime için fonem analizi hazırlanıyor...
      </Text>
    );
  }

  return (
    <View>
      {entries.map(([phoneme, score]) => {
        const barColor =
          score >= 80 ? 'bg-green-400' : score >= 60 ? 'bg-yellow-400' : 'bg-red-400';

        return (
          <View key={phoneme} className="flex-row items-center mb-2.5">
            <Text className="text-gray-900 font-mono font-bold w-8">{phoneme}</Text>
            <View className="flex-1 h-2.5 bg-gray-200 rounded-full mx-3 overflow-hidden">
              <View className={`h-full rounded-full ${barColor}`} style={{ width: `${score}%` }} />
            </View>
            <Text className="text-sm font-semibold w-10 text-right" style={{ color: getScoreColor(score) }}>
              {score}%
            </Text>
          </View>
        );
      })}
    </View>
  );
}
