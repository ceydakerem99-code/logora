import { useEffect } from 'react';
import { View, Text, ScrollView, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuthStore } from '../../stores/authStore';
import { useExerciseStore } from '../../stores/exerciseStore';
import { COLORS } from '@logora/shared/constants';

const DAILY_TASKS = [
  { id: '1', title: 'R sesi çalışması', time: '14:16', completed: true, icon: 'mic' as const },
  { id: '2', title: 'Hikaye okuma', progress: '1/3', completed: false, icon: 'book' as const },
  { id: '3', title: 'Nefes egzersizi', progress: '', completed: false, icon: 'leaf' as const },
];

function StreakCard({ count }: { count: number }) {
  return (
    <View className="bg-orange-50 rounded-2xl p-4 flex-row items-center mt-4">
      <View className="w-14 h-14 bg-orange-100 rounded-full items-center justify-center mr-4">
        <Text className="text-3xl">🔥</Text>
      </View>
      <View className="flex-1">
        <View className="flex-row items-baseline">
          <Text className="text-orange-500 text-3xl font-bold mr-2">{count}</Text>
          <Text className="text-orange-500 font-semibold text-sm">gün seri</Text>
        </View>
        <Text className="text-orange-400 text-xs mt-0.5">Bugün birbirini izleyen günler!</Text>
      </View>
    </View>
  );
}

function TaskItem({ task, index }: { task: typeof DAILY_TASKS[0]; index: number }) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(400)}>
      <View className="flex-row items-center py-3.5 border-b border-gray-50">
        <View className={`w-9 h-9 rounded-full items-center justify-center mr-3 ${
          task.completed ? 'bg-green-100' : 'bg-primary-50'
        }`}>
          {task.completed ? (
            <Ionicons name="checkmark" size={18} color="#10B981" />
          ) : (
            <Ionicons name={task.icon} size={16} color={COLORS.primary} />
          )}
        </View>
        <View className="flex-1">
          <Text className={`text-base font-medium ${
            task.completed ? 'text-gray-400 line-through' : 'text-gray-900'
          }`}>
            {task.title}
          </Text>
        </View>
        {task.completed && task.time ? (
          <Text className="text-gray-400 text-xs">{task.time}</Text>
        ) : task.progress ? (
          <Text className="text-primary text-xs font-medium">{task.progress}</Text>
        ) : null}
        <Ionicons name="chevron-forward" size={16} color="#D1D5DB" className="ml-2" />
      </View>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { fetchDisorders, assignments, fetchAssignments } = useExerciseStore();

  useEffect(() => {
    fetchDisorders();
    if (profile) {
      fetchAssignments(profile.id);
    }
  }, [profile]);

  const firstName = profile?.full_name?.split(' ')[0] || 'Kullanıcı';

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-4 pb-2">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-2xl font-bold text-gray-900">
                Merhaba, {firstName}! 👋
              </Text>
              <Text className="text-gray-500 text-sm mt-1">
                Bugün kendine iyi bak!
              </Text>
            </View>
            <View className="w-12 h-12 bg-primary-100 rounded-full items-center justify-center">
              <Text className="text-primary text-lg font-bold">
                {firstName[0]}
              </Text>
            </View>
          </View>
        </View>

        {/* Streak Card */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)} className="px-6">
          <StreakCard count={7} />
        </Animated.View>

        {/* Daily Tasks */}
        <Animated.View entering={FadeInDown.delay(200).duration(500)} className="mx-6 mt-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-bold text-gray-900">Bugünkü Görevlerin</Text>
            <View className="bg-primary-50 px-2.5 py-1 rounded-full">
              <Text className="text-primary text-xs font-semibold">1/3</Text>
            </View>
          </View>

          <View className="bg-white rounded-2xl p-4 border border-gray-100">
            {DAILY_TASKS.map((task, i) => (
              <TaskItem key={task.id} task={task} index={i} />
            ))}
          </View>
        </Animated.View>

        {/* Start Exercises Button */}
        <Animated.View entering={FadeInDown.delay(300).duration(500)} className="px-6 mt-6 mb-8">
          <Pressable
            onPress={() => router.push('/(tabs)/exercises')}
            className="bg-primary rounded-2xl py-4 items-center active:opacity-90"
            style={{ shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}
          >
            <View className="flex-row items-center">
              <Ionicons name="play-circle" size={22} color="#fff" />
              <Text className="text-white font-bold text-base ml-2">Egzersizlere Başla</Text>
            </View>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
