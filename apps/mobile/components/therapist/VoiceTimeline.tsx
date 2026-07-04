import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@logora/shared/constants';
import type { VoiceRecordItem } from '@logora/shared/analytics';

interface VoiceTimelineProps {
  records: VoiceRecordItem[];
  onCompare?: (a: VoiceRecordItem, b: VoiceRecordItem) => void;
  onPlay?: (record: VoiceRecordItem) => void;
  playingId?: string | null;
}

export function VoiceTimeline({ records, onCompare, onPlay, playingId }: VoiceTimelineProps) {
  if (records.length === 0) {
    return (
      <View className="bg-white rounded-2xl p-8 border border-gray-100 items-center">
        <Ionicons name="mic-outline" size={40} color={COLORS.textTertiary} />
        <Text className="text-gray-400 text-sm mt-3">Henüz ses kaydı yok</Text>
      </View>
    );
  }

  return (
    <View>
      {records.map((record, index) => {
        const scoreColor =
          record.overallScore >= 80 ? COLORS.success :
          record.overallScore >= 60 ? COLORS.secondary : COLORS.error;
        const date = new Date(record.createdAt);

        return (
          <View key={record.id} className="flex-row mb-0">
            <View className="items-center w-8 mr-3">
              <View className="w-3 h-3 rounded-full bg-primary" />
              {index < records.length - 1 && (
                <View className="w-0.5 flex-1 bg-gray-200 my-1" style={{ minHeight: 40 }} />
              )}
            </View>
            <View className="flex-1 bg-white rounded-2xl p-4 border border-gray-100 mb-3">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-gray-500 text-xs">
                  {date.toLocaleDateString('tr-TR')} · {date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <View className="rounded-full px-2.5 py-0.5" style={{ backgroundColor: scoreColor + '15' }}>
                  <Text className="font-bold text-xs" style={{ color: scoreColor }}>%{record.overallScore}</Text>
                </View>
              </View>
              <Text className="text-gray-900 font-medium text-sm mb-1">
                {record.expectedText || record.transcript || 'Kayıt'}
              </Text>
              {record.transcript && record.expectedText && (
                <Text className="text-gray-400 text-xs mb-2">Transkript: {record.transcript}</Text>
              )}
              <View className="flex-row items-center justify-between">
                <View className="flex-row gap-3">
                  <Text className="text-gray-400 text-xs">Tel: %{record.pronunciationScore}</Text>
                  <Text className="text-gray-400 text-xs">Akıc: %{record.fluencyScore}</Text>
                </View>
                <View className="flex-row">
                  {onPlay && (
                    <Pressable
                      onPress={() => onPlay(record)}
                      className="w-9 h-9 bg-primary/10 rounded-full items-center justify-center mr-2"
                    >
                      <Ionicons
                        name={playingId === record.id ? 'pause' : 'play'}
                        size={16}
                        color={COLORS.primary}
                      />
                    </Pressable>
                  )}
                  {onCompare && index < records.length - 1 && (
                    <Pressable
                      onPress={() => onCompare(record, records[index + 1])}
                      className="px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <Text className="text-gray-600 text-xs font-semibold">Karşılaştır</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}
