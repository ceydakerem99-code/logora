import { View, Text, ScrollView, Pressable } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { TherapistScreenHeader } from '../../components/therapist/TherapistScreenHeader';
import { COLORS } from '@logora/shared/constants';

export default function VoiceComparisonScreen() {
  const params = useLocalSearchParams<{
    currentId?: string; previousId?: string;
    currentScore?: string; previousScore?: string;
    currentText?: string; previousText?: string;
  }>();

  const currentScore = parseInt(params.currentScore ?? '65', 10);
  const previousScore = parseInt(params.previousScore ?? '40', 10);
  const improvement = currentScore - previousScore;
  const isPositive = improvement >= 0;

  return (
    <View className="flex-1 bg-gray-50">
      <TherapistScreenHeader title="Ses Karşılaştırma" subtitle="Zaman çizelgesi analizi" />

      <ScrollView className="flex-1 px-6 pt-4">
        <View className="bg-white rounded-2xl p-5 border border-gray-100 mb-4">
          <Text className="text-gray-500 text-xs mb-1">Güncel Kayıt</Text>
          <Text className="text-gray-900 font-medium mb-2">{params.currentText || 'Son kayıt'}</Text>
          <View className="h-12 bg-primary/5 rounded-xl items-center justify-center">
            <Ionicons name="mic" size={24} color={COLORS.primary} />
          </View>
        </View>

        <View className="items-center my-2">
          <Ionicons name="arrow-down" size={20} color={COLORS.textTertiary} />
        </View>

        <View className="bg-white rounded-2xl p-5 border border-gray-100 mb-4">
          <Text className="text-gray-500 text-xs mb-1">Önceki Kayıt</Text>
          <Text className="text-gray-900 font-medium mb-2">{params.previousText || 'Önceki kayıt'}</Text>
          <View className="h-12 bg-gray-100 rounded-xl items-center justify-center">
            <Ionicons name="mic-outline" size={24} color={COLORS.textSecondary} />
          </View>
        </View>

        <View className="bg-white rounded-2xl p-5 border border-gray-100 mb-4">
          <Text className="text-gray-900 font-bold text-base mb-4">Skor Karşılaştırması</Text>
          <View className="flex-row items-center justify-around">
            <View className="items-center">
              <Text className="text-primary font-extrabold text-3xl">%{currentScore}</Text>
              <Text className="text-gray-400 text-xs">Güncel</Text>
            </View>
            <Ionicons name={isPositive ? 'trending-up' : 'trending-down'} size={28} color={isPositive ? COLORS.success : COLORS.error} />
            <View className="items-center">
              <Text className="text-gray-500 font-extrabold text-3xl">%{previousScore}</Text>
              <Text className="text-gray-400 text-xs">Önceki</Text>
            </View>
          </View>
          <View className={`rounded-xl p-4 mt-4 ${isPositive ? 'bg-green-50' : 'bg-red-50'}`}>
            <Text className={`text-center font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? '+' : ''}{improvement}% {isPositive ? 'iyileşme' : 'düşüş'}
            </Text>
          </View>
        </View>

        <View className="bg-white rounded-2xl p-5 border border-gray-100 mb-8">
          <Text className="text-gray-900 font-bold text-base mb-3">Telaffuz Değişimi</Text>
          <Text className="text-gray-600 text-sm leading-5">
            Bu karşılaştırma, seçilen iki kayıt arasındaki genel performans farkını gösterir.
            Detaylı fonem analizi için danışan profilindeki Fonemler sekmesini inceleyin.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
