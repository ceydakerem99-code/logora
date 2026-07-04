import { View, Text, Pressable, SafeAreaView, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { COLORS } from '@logora/shared/constants';

import { useExerciseStore } from '../../stores/exerciseStore';
import { getWeakestPhonemes } from '@logora/shared/speech';
import { PERFORMANCE_DISCLAIMER } from '@logora/shared/speech';

const PHONEME_DATA_FALLBACK = [
  { letter: 'R', score: 80 },
  { letter: 'O', score: 95 },
];

function getBarColor(score: number) {
  if (score >= 85) return '#10B981';
  if (score >= 70) return '#F59E0B';
  return '#EF4444';
}

function getScoreLabel(score: number) {
  if (score >= 90) return 'Mükemmel! 🎉';
  if (score >= 80) return 'Harika! 🎉';
  if (score >= 70) return 'İyi! 👍';
  if (score >= 60) return 'Fena Değil 💪';
  return 'Tekrar Dene 🔄';
}

function ScoreCircle({ score }: { score: number }) {
  const color = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#EF4444';

  return (
    <Animated.View entering={ZoomIn.delay(300).duration(500)}>
      <View
        className="w-40 h-40 rounded-full items-center justify-center"
        style={{
          borderWidth: 8,
          borderColor: color,
          backgroundColor: color + '10',
        }}
      >
        <Text style={{ color }} className="text-5xl font-bold">{score}</Text>
        <Text style={{ color: color + 'AA' }} className="text-sm font-medium">/100</Text>
      </View>
    </Animated.View>
  );
}

function PhonemeBar({ letter, score, index }: { letter: string; score: number; index: number }) {
  const color = getBarColor(score);
  return (
    <Animated.View entering={FadeInDown.delay(400 + index * 60).duration(300)}>
      <View className="flex-row items-center mb-3">
        <View className="w-9 h-9 rounded-lg items-center justify-center bg-gray-100 mr-3">
          <Text className="text-gray-900 font-bold text-base">{letter}</Text>
        </View>
        <View className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden mr-3">
          <View
            className="h-full rounded-full"
            style={{ width: `${score}%`, backgroundColor: color }}
          />
        </View>
        <Text className="text-gray-700 font-semibold text-sm w-12 text-right">{score}%</Text>
      </View>
    </Animated.View>
  );
}

function StarRating({ score }: { score: number }) {
  const stars = score >= 90 ? 3 : score >= 75 ? 2 : score >= 50 ? 1 : 0;
  return (
    <Animated.View entering={FadeInDown.delay(350).duration(400)} className="flex-row mt-3">
      {[1, 2, 3].map(i => (
        <Ionicons
          key={i}
          name={i <= stars ? 'star' : 'star-outline'}
          size={28}
          color={i <= stars ? '#F59E0B' : '#D1D5DB'}
          style={{ marginHorizontal: 4 }}
        />
      ))}
    </Animated.View>
  );
}

export default function ResultScreen() {
  const router = useRouter();
  const { lastAnalysisResult } = useExerciseStore();
  const params = useLocalSearchParams<{
    score: string;
    word: string;
    currentIndex: string;
    totalItems: string;
    exerciseId: string;
  }>();

  const score = lastAnalysisResult?.overall_score ?? parseInt(params.score || '85', 10);
  const word = params.word || 'Roket';
  const currentIndex = parseInt(params.currentIndex || '0', 10);
  const totalItems = parseInt(params.totalItems || '10', 10);
  const hasNext = currentIndex < totalItems - 1;

  const phonemeData = lastAnalysisResult?.phoneme_analysis
    ? Object.entries(lastAnalysisResult.phoneme_analysis).map(([letter, s]) => ({ letter, score: s }))
    : PHONEME_DATA_FALLBACK;

  const studyAreas = getWeakestPhonemes(
    Object.fromEntries(phonemeData.map((p) => [p.letter, p.score])),
    3,
  ).map((p) => ({ label: `${p} Sesi`, progress: lastAnalysisResult?.phoneme_analysis?.[p] ?? 50 }));

  const handleRetry = () => {
    router.back();
  };

  const handleContinue = () => {
    if (hasNext) {
      router.back();
    } else {
      router.replace('/(tabs)/home');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 pt-2 pb-2">
        <Pressable
          onPress={() => router.replace('/(tabs)/home')}
          className="w-10 h-10 items-center justify-center rounded-full bg-gray-50"
        >
          <Ionicons name="close" size={22} color="#374151" />
        </Pressable>
        <Text className="text-sm font-semibold text-gray-500">Sonuç</Text>
        <View className="w-10" />
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
      >
        {/* Score Section */}
        <View className="items-center mt-4">
          <Animated.Text
            entering={FadeInUp.delay(100).duration(400)}
            className="text-2xl font-bold text-gray-900 mb-1"
          >
            {getScoreLabel(score)}
          </Animated.Text>
          <Animated.Text
            entering={FadeInUp.delay(200).duration(400)}
            className="text-gray-500 text-sm mb-6"
          >
            Çalışmanız tamamlandı!
          </Animated.Text>

          <ScoreCircle score={score} />
          <StarRating score={score} />

          <Animated.Text
            entering={FadeInDown.delay(400).duration(300)}
            className="text-gray-400 text-xs mt-2"
          >
            Doğru telaffuz edilen kelime: "{word}"
          </Animated.Text>
        </View>

        {/* Phoneme Analysis */}
        <Animated.View
          entering={FadeInDown.delay(350).duration(400)}
          className="mt-8 bg-gray-50 rounded-2xl p-5"
        >
          <Text className="font-bold text-gray-900 text-base mb-4">Fonem Analizi</Text>
          {phonemeData.map((p, i) => (
            <PhonemeBar key={p.letter} letter={p.letter} score={p.score} index={i} />
          ))}
        </Animated.View>

        {/* Study Areas */}
        <Animated.View
          entering={FadeInDown.delay(600).duration(400)}
          className="mt-4 bg-gray-50 rounded-2xl p-5"
        >
          <Text className="font-bold text-gray-900 text-base mb-4">En Çok Çalışılan Alanlar</Text>
          {studyAreas.map(area => (
            <View key={area.label} className="mb-3">
              <View className="flex-row items-center justify-between mb-1.5">
                <Text className="text-gray-700 text-sm font-medium">{area.label}</Text>
                <Text className="text-gray-900 font-bold text-sm">%{area.progress}</Text>
              </View>
              <View className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <View
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${area.progress}%` }}
                />
              </View>
            </View>
          ))}
        </Animated.View>

        <Text className="text-gray-400 text-[10px] text-center px-6 mb-2">{PERFORMANCE_DISCLAIMER}</Text>
      </ScrollView>

      {/* Bottom Buttons */}
      <View className="px-6 pb-8 pt-4 flex-row gap-3">
        <Pressable
          onPress={handleRetry}
          className="flex-1 py-4 rounded-2xl items-center border-2 border-gray-200 active:opacity-80"
        >
          <Text className="text-gray-700 font-bold text-base">Tekrar Dene</Text>
        </Pressable>
        <Pressable
          onPress={handleContinue}
          className="flex-1 py-4 rounded-2xl items-center bg-primary active:opacity-90"
          style={{
            shadowColor: COLORS.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <Text className="text-white font-bold text-base">
            {hasNext ? 'Devam Et' : 'Bitir'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
