import { View, Text, ScrollView } from 'react-native';
import { COLORS } from '@logora/shared/constants';
import type { PhonemeScore } from '@logora/shared/analytics';

function accuracyColor(accuracy: number): string {
  if (accuracy >= 80) return '#10B981';
  if (accuracy >= 60) return '#F59E0B';
  return '#EF4444';
}

interface PhonemeHeatmapProps {
  phonemes: PhonemeScore[];
  title?: string;
}

export function PhonemeHeatmap({ phonemes, title = 'Fonem Analizi' }: PhonemeHeatmapProps) {
  const display = phonemes.slice(0, 20);

  return (
    <View className="bg-white rounded-2xl p-5 border border-gray-100">
      <Text className="text-gray-900 font-bold text-base mb-4">{title}</Text>
      {display.length === 0 ? (
        <Text className="text-gray-400 text-sm text-center py-6">Henüz fonem verisi yok</Text>
      ) : (
        <View className="flex-row flex-wrap">
          {display.map((p) => {
            const color = accuracyColor(p.accuracy);
            const opacity = 0.15 + (p.accuracy / 100) * 0.85;
            return (
              <View
                key={p.phoneme}
                className="rounded-xl items-center justify-center m-1 border border-gray-100"
                style={{
                  width: 56,
                  height: 56,
                  backgroundColor: color + Math.round(opacity * 40).toString(16).padStart(2, '0'),
                }}
              >
                <Text className="font-extrabold text-base uppercase" style={{ color }}>
                  {p.phoneme}
                </Text>
                <Text className="text-[10px] font-bold" style={{ color }}>
                  %{p.accuracy}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

interface PhonemeRankListProps {
  strongest: PhonemeScore[];
  weakest: PhonemeScore[];
  problemSounds: PhonemeScore[];
  locale?: 'en' | 'tr';
}

export function PhonemeRankLists({ strongest, weakest, problemSounds, locale = 'tr' }: PhonemeRankListProps) {
  const en = locale === 'en';
  return (
    <View>
      <RankSection title={en ? 'Strongest sounds' : 'En Güçlü Sesler'} items={strongest} color={COLORS.success} emptyLabel={en ? 'No data' : 'Veri yok'} />
      <RankSection title={en ? 'Weakest sounds' : 'En Zayıf Sesler'} items={weakest} color={COLORS.error} emptyLabel={en ? 'No data' : 'Veri yok'} />
      {problemSounds.length > 0 && (
        <RankSection title={en ? 'Recurring problem sounds' : 'Tekrarlayan Sorun Sesler'} items={problemSounds} color={COLORS.secondary} emptyLabel={en ? 'No data' : 'Veri yok'} />
      )}
    </View>
  );
}

function RankSection({
  title,
  items,
  color,
  emptyLabel,
}: {
  title: string;
  items: PhonemeScore[];
  color: string;
  emptyLabel: string;
}) {
  return (
    <View className="bg-white rounded-2xl p-4 border border-gray-100 mb-3">
      <Text className="text-gray-900 font-bold text-sm mb-3">{title}</Text>
      {items.length === 0 ? (
        <Text className="text-gray-400 text-xs">{emptyLabel}</Text>
      ) : (
        items.map((p) => (
          <View key={p.phoneme} className="flex-row items-center mb-2">
            <View
              className="w-8 h-8 rounded-lg items-center justify-center mr-3"
              style={{ backgroundColor: color + '15' }}
            >
              <Text className="font-bold text-xs uppercase" style={{ color }}>
                {p.phoneme}
              </Text>
            </View>
            <View className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
              <View
                className="h-full rounded-full"
                style={{ width: `${p.accuracy}%`, backgroundColor: color }}
              />
            </View>
            <Text className="text-gray-700 font-bold text-xs ml-2 w-10 text-right">%{p.accuracy}</Text>
          </View>
        ))
      )}
    </View>
  );
}
