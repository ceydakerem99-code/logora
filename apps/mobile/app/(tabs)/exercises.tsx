import { useState } from 'react';
import { View, Text, ScrollView, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useExerciseStore } from '../../stores/exerciseStore';
import { COLORS } from '@logora/shared/constants';

const EXERCISE_TYPES = [
  {
    id: 'letter',
    title: 'Harf Tekrarı',
    description: 'R harfini tek başına tekrar et. Doğru pozisyonu öğren.',
    icon: 'text' as const,
    color: '#7C3AED',
    bgColor: '#F5F3FF',
    progress: 60,
  },
  {
    id: 'syllable',
    title: 'Hece Tekrarı',
    description: 'Ra, Re, Rı, Ri, Ro, Ru hecelerini tekrarla',
    icon: 'chatbubble-ellipses' as const,
    color: '#3B82F6',
    bgColor: '#EFF6FF',
    progress: 40,
  },
  {
    id: 'word',
    title: 'Kelime Tekrarı',
    description: 'R sesi içeren kelimeleri tekrarla',
    icon: 'mic' as const,
    color: '#10B981',
    bgColor: '#ECFDF5',
    progress: 20,
  },
  {
    id: 'sentence',
    title: 'Cümle Tekrarı',
    description: 'R sesi içeren cümleleri tekrar et',
    icon: 'document-text' as const,
    color: '#F59E0B',
    bgColor: '#FFFBEB',
    progress: 0,
  },
  {
    id: 'story',
    title: 'Hikaye Okuma',
    description: 'R içeren hikayeyi oku ve kaydet',
    icon: 'book' as const,
    color: '#EF4444',
    bgColor: '#FEF2F2',
    progress: 0,
  },
];

function ExerciseTypeCard({ item, index, onPress }: {
  item: typeof EXERCISE_TYPES[0]; index: number; onPress: () => void;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(400)}>
      <Pressable
        onPress={onPress}
        className="bg-white rounded-2xl p-4 mb-3 border border-gray-100 flex-row items-center active:scale-[0.98]"
      >
        <View
          className="w-12 h-12 rounded-xl items-center justify-center mr-4"
          style={{ backgroundColor: item.bgColor }}
        >
          <Ionicons name={item.icon} size={22} color={item.color} />
        </View>
        <View className="flex-1">
          <Text className="text-gray-900 font-semibold text-base">{item.title}</Text>
          <Text className="text-gray-400 text-xs mt-0.5" numberOfLines={1}>
            {item.description}
          </Text>
          {item.progress > 0 && (
            <View className="flex-row items-center mt-2">
              <View className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden mr-2">
                <View
                  className="h-full rounded-full"
                  style={{ width: `${item.progress}%`, backgroundColor: item.color }}
                />
              </View>
              <Text className="text-gray-400 text-xs">{item.progress}%</Text>
            </View>
          )}
        </View>
        <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
      </Pressable>
    </Animated.View>
  );
}

export default function ExercisesScreen() {
  const router = useRouter();
  const { exercises, setCurrentExercise } = useExerciseStore();

  const handleExercisePress = (typeId: string) => {
    const exercise = exercises.find(e => e.type === typeId) || exercises[0];
    if (exercise) {
      setCurrentExercise(exercise);
      router.push(`/exercise/${exercise.id}`);
    } else {
      router.push('/exercise/demo');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 pt-4 pb-4 border-b border-gray-100">
        <View className="flex-row items-center">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 items-center justify-center rounded-full bg-gray-50 mr-3"
          >
            <Ionicons name="arrow-back" size={20} color="#374151" />
          </Pressable>
          <View className="flex-1">
            <Text className="text-xl font-bold text-gray-900">R Sesi Çalışması</Text>
          </View>
        </View>
      </View>

      {/* Level Indicator */}
      <View className="px-6 py-3 bg-white border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="bg-primary-50 px-3 py-1.5 rounded-full">
              <Text className="text-primary text-sm font-semibold">Seviye 1</Text>
            </View>
          </View>
          <Text className="text-gray-400 text-sm">5 Egzersiz</Text>
        </View>
        <View className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
          <View className="h-full bg-primary rounded-full" style={{ width: '24%' }} />
        </View>
      </View>

      {/* Exercise List */}
      <ScrollView
        className="flex-1 px-4 pt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {EXERCISE_TYPES.map((item, i) => (
          <ExerciseTypeCard
            key={item.id}
            item={item}
            index={i}
            onPress={() => handleExercisePress(item.id)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
