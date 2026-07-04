import { useEffect, useState } from 'react';
import { View, Text, ScrollView, SafeAreaView, Pressable } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuthStore } from '../../stores/authStore';
import { useExerciseStore } from '../../stores/exerciseStore';
import { COLORS } from '@logora/shared/constants';

type Period = 'daily' | 'weekly' | 'monthly';

const PERIOD_OPTIONS: { key: Period; label: string }[] = [
  { key: 'daily', label: 'Günlük' },
  { key: 'weekly', label: 'Haftalık' },
  { key: 'monthly', label: 'Aylık' },
];

const WEEK_DATA = [
  { day: 'Pzt', value: 55 },
  { day: 'Sal', value: 72 },
  { day: 'Çar', value: 85 },
  { day: 'Per', value: 60 },
  { day: 'Cum', value: 90 },
  { day: 'Cmt', value: 40 },
  { day: 'Paz', value: 78 },
];

const STUDY_AREAS = [
  { label: 'R Sesi', score: 70, color: COLORS.primary },
  { label: 'S Sesi', score: 50, color: COLORS.info },
  { label: 'Kekemelik Notları', score: 40, color: COLORS.secondary },
];

function PeriodSelector({ period, onChange }: { period: Period; onChange: (p: Period) => void }) {
  return (
    <View className="flex-row bg-gray-100 rounded-xl p-1">
      {PERIOD_OPTIONS.map(opt => (
        <Pressable
          key={opt.key}
          onPress={() => onChange(opt.key)}
          className={`flex-1 py-2.5 rounded-lg items-center ${
            period === opt.key ? 'bg-white shadow-sm' : ''
          }`}
        >
          <Text className={`text-sm font-semibold ${
            period === opt.key ? 'text-primary' : 'text-gray-400'
          }`}>
            {opt.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function ScoreCircle({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 52;
  const progress = (score / 100) * circumference;
  const remaining = circumference - progress;

  return (
    <View className="items-center justify-center" style={{ width: 140, height: 140 }}>
      <View
        className="absolute w-full h-full rounded-full border-8"
        style={{ borderColor: COLORS.borderLight }}
      />
      <View
        className="absolute w-full h-full rounded-full border-8"
        style={{
          borderColor: COLORS.primary,
          borderRightColor: 'transparent',
          borderBottomColor: score > 50 ? COLORS.primary : 'transparent',
          transform: [{ rotate: '-90deg' }],
        }}
      />
      <Text className="text-primary text-4xl font-bold">%{score}</Text>
    </View>
  );
}

function WeekChart({ data }: { data: typeof WEEK_DATA }) {
  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <View className="flex-row items-end justify-between" style={{ height: 140 }}>
      {data.map((item, i) => {
        const barHeight = (item.value / maxValue) * 110;
        const isHighest = item.value === maxValue;
        return (
          <View key={item.day} className="items-center flex-1 mx-0.5">
            <Text className="text-xs font-medium text-gray-500 mb-1">{item.value}%</Text>
            <View
              className="w-7 rounded-t-lg"
              style={{
                height: barHeight,
                backgroundColor: isHighest ? COLORS.primary : COLORS.primaryLight + '50',
              }}
            />
            <Text className="text-xs text-gray-400 mt-2 font-medium">{item.day}</Text>
          </View>
        );
      })}
    </View>
  );
}

function ProgressBar({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <View className="mb-4">
      <View className="flex-row items-center justify-between mb-1.5">
        <Text className="text-gray-700 text-sm font-medium">{label}</Text>
        <Text className="text-gray-900 font-bold text-sm">%{score}</Text>
      </View>
      <View className="h-3 bg-gray-100 rounded-full overflow-hidden">
        <View
          className="h-full rounded-full"
          style={{ width: `${score}%`, backgroundColor: color }}
        />
      </View>
    </View>
  );
}

export default function ProgressScreen() {
  const { profile } = useAuthStore();
  const { voiceRecords, fetchVoiceRecords } = useExerciseStore();
  const [period, setPeriod] = useState<Period>('weekly');

  useEffect(() => {
    if (profile) {
      fetchVoiceRecords(profile.id);
    }
  }, [profile]);

  const overallScore = 68;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white px-6 pt-4 pb-4 border-b border-gray-100">
        <Text className="text-2xl font-bold text-gray-900">İlerleme</Text>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Period Selector */}
        <Animated.View entering={FadeInDown.delay(50).duration(400)} className="px-6 mt-4">
          <PeriodSelector period={period} onChange={setPeriod} />
        </Animated.View>

        {/* Overall Score */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} className="mx-6 mt-4">
          <View className="bg-white rounded-2xl p-5 border border-gray-100 items-center">
            <Text className="font-bold text-gray-900 text-base mb-4 self-start">Genel İlerleme</Text>
            <ScoreCircle score={overallScore} />
            <View className="flex-row items-center mt-4">
              <View className="bg-green-50 px-2.5 py-1 rounded-full flex-row items-center">
                <Text className="text-green-600 text-xs font-semibold">↑ %12 geçen haftaya göre</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Weekly Chart */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} className="mx-6 mt-4">
          <View className="bg-white rounded-2xl p-5 border border-gray-100">
            <Text className="font-bold text-gray-900 text-base mb-4">Haftalık Performans</Text>
            <WeekChart data={WEEK_DATA} />
          </View>
        </Animated.View>

        {/* Study Areas */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)} className="mx-6 mt-4 mb-8">
          <View className="bg-white rounded-2xl p-5 border border-gray-100">
            <Text className="font-bold text-gray-900 text-base mb-4">En Çok Çalışılan Alanlar</Text>
            {STUDY_AREAS.map(area => (
              <ProgressBar
                key={area.label}
                label={area.label}
                score={area.score}
                color={area.color}
              />
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
