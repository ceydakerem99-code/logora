import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@logora/shared/constants';
import type { TherapistInsights } from '@logora/shared/analytics';

interface InsightsCardProps {
  insights: TherapistInsights;
  locale?: 'en' | 'tr';
}

export function InsightsCard({ insights, locale = 'tr' }: InsightsCardProps) {
  const en = locale === 'en';
  const trendIcon =
    insights.overallTrend === 'improving' ? 'trending-up' :
    insights.overallTrend === 'declining' ? 'trending-down' : 'remove';
  const trendColor =
    insights.overallTrend === 'improving' ? COLORS.success :
    insights.overallTrend === 'declining' ? COLORS.error : COLORS.textSecondary;
  const trendLabel = en
    ? (insights.overallTrend === 'improving' ? 'Improving' : insights.overallTrend === 'declining' ? 'Declining' : 'Stable')
    : (insights.overallTrend === 'improving' ? 'İyileşiyor' : insights.overallTrend === 'declining' ? 'Düşüş' : 'Stabil');

  return (
    <View className="bg-white rounded-2xl p-5 border border-gray-100">
      <Text className="text-gray-900 font-bold text-base mb-4">
        {en ? 'Automated insights' : 'Otomatik İçgörüler'}
      </Text>

      <InsightRow
        icon="speedometer"
        label={en ? 'Improvement rate' : 'İyileşme Hızı'}
        value={`${insights.improvementSpeed >= 0 ? '+' : ''}${insights.improvementSpeed}%`}
        color={insights.improvementSpeed >= 0 ? COLORS.success : COLORS.error}
      />
      <InsightRow
        icon={trendIcon as 'trending-up'}
        label={en ? 'Overall trend' : 'Genel Trend'}
        value={trendLabel}
        color={trendColor}
      />
      <InsightRow icon="heart" label={en ? 'Engagement level' : 'Katılım Seviyesi'} value={`%${insights.engagementLevel}`} color={COLORS.primary} />
      <InsightRow icon="gift" label={en ? 'Reward motivation' : 'Ödül Motivasyonu'} value={insights.rewardMotivationPattern} color={COLORS.secondary} multiline />

      {insights.mostImprovedSounds.length > 0 && (
        <View className="mt-3 pt-3 border-t border-gray-100">
          <Text className="text-gray-500 text-xs font-semibold mb-2">
            {en ? 'Most improved sounds' : 'En Çok Gelişen Sesler'}
          </Text>
          <View className="flex-row flex-wrap">
            {insights.mostImprovedSounds.map((p) => (
              <View key={p.phoneme} className="bg-green-50 rounded-lg px-2.5 py-1 mr-2 mb-1">
                <Text className="text-green-700 text-xs font-bold uppercase">{p.phoneme} +{p.accuracy}%</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {insights.mostDifficultSounds.length > 0 && (
        <View className="mt-2">
          <Text className="text-gray-500 text-xs font-semibold mb-2">
            {en ? 'Most difficult sounds' : 'En Zor Sesler'}
          </Text>
          <View className="flex-row flex-wrap">
            {insights.mostDifficultSounds.map((p) => (
              <View key={p.phoneme} className="bg-red-50 rounded-lg px-2.5 py-1 mr-2 mb-1">
                <Text className="text-red-600 text-xs font-bold uppercase">{p.phoneme} %{p.accuracy}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

function InsightRow({
  icon,
  label,
  value,
  color,
  multiline,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  color: string;
  multiline?: boolean;
}) {
  return (
    <View className="flex-row items-start mb-3">
      <View className="w-8 h-8 rounded-lg items-center justify-center mr-3" style={{ backgroundColor: color + '15' }}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <View className="flex-1">
        <Text className="text-gray-500 text-xs">{label}</Text>
        <Text className={`text-gray-900 font-semibold text-sm ${multiline ? '' : ''}`} numberOfLines={multiline ? 3 : 1}>
          {value}
        </Text>
      </View>
    </View>
  );
}
