import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { TranscriptionResult } from '../../lib/voiceAnalysis';
import { getChildFeedbackHeadline, getScoreColor } from '../../lib/voiceAnalysis';
import { SpeechScoreBars } from './SpeechScoreBars';
import { PERFORMANCE_DISCLAIMER } from '@logora/shared/speech';

type Audience = 'child' | 'adult' | 'parent' | 'therapist';

interface SpeechFeedbackPanelProps {
  result: TranscriptionResult;
  audience?: Audience;
  showScores?: boolean;
  showDisclaimer?: boolean;
}

export function SpeechFeedbackPanel({
  result,
  audience = 'adult',
  showScores = true,
  showDisclaimer = false,
}: SpeechFeedbackPanelProps) {
  const audienceFeedback = result.audience_feedback?.[audience];
  const headline =
    audience === 'child'
      ? getChildFeedbackHeadline(result.overall_score)
      : audienceFeedback?.headline ?? 'Performans analizi';

  const messages =
    audience === 'child'
      ? [headline]
      : audienceFeedback?.messages ?? result.feedback ?? [];

  const mascotState = audienceFeedback?.mascotState;
  const iconName =
    mascotState === 'celebrate' ? 'star' :
    mascotState === 'retry' ? 'refresh' :
    mascotState === 'encourage' ? 'heart' :
    'mic';

  return (
    <View className="bg-white rounded-2xl p-4 border border-gray-100">
      <View className="flex-row items-center mb-3">
        <View
          className="w-10 h-10 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: getScoreColor(result.overall_score) + '20' }}
        >
          <Ionicons name={iconName as 'star'} size={20} color={getScoreColor(result.overall_score)} />
        </View>
        <View className="flex-1">
          <Text className="text-gray-900 font-bold text-lg">{headline}</Text>
          {result.transcript ? (
            <Text className="text-gray-500 text-xs mt-0.5">Algılanan: "{result.transcript}"</Text>
          ) : null}
        </View>
      </View>

      {messages.map((msg, i) => (
        <Text key={i} className="text-gray-600 text-sm mb-1.5">{msg}</Text>
      ))}

      {audience !== 'child' && audienceFeedback?.weakPhonemes?.length ? (
        <View className="mt-2 bg-amber-50 rounded-xl p-3">
          <Text className="text-amber-800 text-xs font-semibold mb-1">Gelişim alanları (performans)</Text>
          <Text className="text-amber-700 text-sm">
            {audienceFeedback.weakPhonemes.map((p) => `"${p}"`).join(', ')}
          </Text>
        </View>
      ) : null}

      {showScores && <View className="mt-4"><SpeechScoreBars result={result} compact /></View>}

      {showDisclaimer && (
        <Text className="text-gray-400 text-[10px] mt-3 leading-4">{PERFORMANCE_DISCLAIMER}</Text>
      )}
    </View>
  );
}
