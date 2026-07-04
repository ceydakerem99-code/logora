import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../../stores/authStore';
import { useTherapistStore } from '../../../stores/therapistStore';
import type { ExerciseAssignment } from '@logora/shared/types/database';
import { COLORS } from '@logora/shared/constants';

function TaskCard({ task, patientName }: { task: ExerciseAssignment; patientName: string }) {
  const done = task.status === 'completed';
  const lines = (task.assignment_note ?? '').split('\n');
  const title = lines[0] || 'Terapi görevi';
  const meta = lines.find((l) => l.includes('dk') || l.includes('Zorluk')) ?? '';
  const goal = lines.slice(1).find((l) => !l.includes('dk') && !l.includes('Zorluk')) ?? '';
  const due = task.due_date ? new Date(task.due_date).toLocaleDateString('tr-TR') : 'Belirtilmedi';
  const assigned = task.assigned_at ? new Date(task.assigned_at).toLocaleDateString('tr-TR') : '—';

  return (
    <View className="bg-white rounded-2xl p-4 mb-3 border border-gray-100">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-gray-900 font-semibold text-base">{title}</Text>
          <Text className="text-gray-400 text-xs mt-1">{patientName}</Text>
          {goal ? <Text className="text-gray-500 text-xs mt-1">Hedef: {goal}</Text> : null}
        </View>
        <View className={`rounded-full px-2 py-1 ${done ? 'bg-emerald-50' : 'bg-amber-50'}`}>
          <Text className={`text-[10px] font-bold ${done ? 'text-emerald-600' : 'text-amber-600'}`}>
            {done ? 'Tamamlandı' : 'Bekliyor'}
          </Text>
        </View>
      </View>
      <View className="flex-row flex-wrap gap-2 mt-3">
        {meta ? <Text className="text-[10px] text-gray-500 bg-gray-50 rounded px-2 py-1">{meta}</Text> : null}
        <Text className="text-[10px] text-gray-500 bg-gray-50 rounded px-2 py-1">Son: {due}</Text>
        <Text className="text-[10px] text-gray-500 bg-gray-50 rounded px-2 py-1">Atandı: {assigned}</Text>
        {task.target_phoneme ? (
          <Text className="text-[10px] text-gray-500 bg-gray-50 rounded px-2 py-1">/{task.target_phoneme}/</Text>
        ) : null}
      </View>
    </View>
  );
}

export default function AssignExerciseTab() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { patients, fetchPatients, fetchAssignments, assignments } = useTherapistStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!profile?.id) return;
      await fetchPatients(profile.id);
      await fetchAssignments(profile.id);
      setLoading(false);
    })();
  }, [profile?.id]);

  const nameFor = (task: ExerciseAssignment) => {
    const p = patients.find((x) => x.link.patient_id === task.patient_id);
    return p?.child?.full_name ?? p?.profile.full_name ?? 'Danışan';
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white px-6 pt-4 pb-5 border-b border-gray-100">
        <Text className="text-gray-900 font-bold text-xl">Görevler</Text>
        <Text className="text-gray-400 text-xs mt-1">Atanan ödevler ve durumları</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.primary} className="mt-10" />
      ) : (
        <ScrollView className="flex-1 px-6 pt-4" showsVerticalScrollIndicator={false}>
          {assignments.length === 0 ? (
            <View className="items-center py-16">
              <Ionicons name="clipboard-outline" size={48} color={COLORS.textTertiary} />
              <Text className="text-gray-400 mt-3">Henüz görev yok</Text>
            </View>
          ) : (
            assignments.map((task) => <TaskCard key={task.id} task={task} patientName={nameFor(task)} />)
          )}
        </ScrollView>
      )}

      <View className="px-6 pb-6 pt-2">
        <Pressable
          onPress={() => router.push('/(therapist)/assign-task')}
          className="bg-primary rounded-2xl py-4 flex-row items-center justify-center"
        >
          <Ionicons name="add-circle" size={22} color="#fff" />
          <Text className="text-white font-bold text-base ml-2">Görev Ata</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
