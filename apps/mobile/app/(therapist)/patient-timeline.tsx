import { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { useTherapistStore } from '../../stores/therapistStore';
import { TherapistScreenHeader } from '../../components/therapist/TherapistScreenHeader';
import { COLORS } from '@logora/shared/constants';

type TimelineFilter = 'all' | 'therapy' | 'homework' | 'reports' | 'notes' | 'voice' | 'milestones';

interface TimelineEvent {
  id: string;
  type: TimelineFilter;
  title: string;
  description: string;
  at: string;
  icon: keyof typeof Ionicons.glyphMap;
}

export default function PatientTimelineScreen() {
  const { childId, patientName } = useLocalSearchParams<{ childId: string; patientName?: string }>();
  const { profile } = useAuthStore();
  const { fetchAssignments, fetchNotes, fetchReports, assignments, notes, reports } = useTherapistStore();
  const [filter, setFilter] = useState<TimelineFilter>('all');

  useEffect(() => {
    if (!profile?.id) return;
    fetchAssignments(profile.id, childId);
    fetchNotes(profile.id, childId);
    fetchReports(profile.id);
  }, [profile?.id, childId]);

  const events = useMemo(() => {
    const list: TimelineEvent[] = [];

    assignments
      .filter((a) => a.child_id === childId)
      .forEach((a) => {
        list.push({
          id: `hw-${a.id}`,
          type: 'homework',
          title: a.status === 'completed' ? 'Ödev tamamlandı' : 'Ödev atandı',
          description: a.assignment_note?.split('\n')[0] ?? 'Terapi görevi',
          at: a.completed_at ?? a.assigned_at ?? new Date().toISOString(),
          icon: 'clipboard-outline',
        });
      });

    notes
      .filter((n) => n.child_id === childId)
      .forEach((n) => {
        list.push({
          id: `note-${n.id}`,
          type: 'notes',
          title: 'Klinik not eklendi',
          description: n.content.slice(0, 80),
          at: n.created_at,
          icon: 'document-text-outline',
        });
      });

    reports
      .filter((r) => r.child_id === childId)
      .forEach((r) => {
        list.push({
          id: `rep-${r.id}`,
          type: 'reports',
          title: 'İlerleme raporu',
          description: r.summary?.slice(0, 80) ?? 'Rapor oluşturuldu',
          at: r.created_at,
          icon: 'bar-chart-outline',
        });
      });

    return list
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .filter((e) => filter === 'all' || e.type === filter);
  }, [assignments, notes, reports, childId, filter]);

  const filters: { id: TimelineFilter; label: string }[] = [
    { id: 'all', label: 'Tümü' },
    { id: 'homework', label: 'Ödev' },
    { id: 'reports', label: 'Rapor' },
    { id: 'notes', label: 'Not' },
    { id: 'therapy', label: 'Terapi' },
    { id: 'milestones', label: 'Kilometre taşı' },
  ];

  return (
    <View className="flex-1 bg-gray-50">
      <TherapistScreenHeader title="Zaman Çizelgesi" subtitle={patientName ?? 'Danışan geçmişi'} fallbackHref="/(therapist)/(tabs)/patients" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-6 pt-3">
        {filters.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => setFilter(f.id)}
            className={`rounded-full px-3 py-1.5 mr-2 border ${filter === f.id ? 'bg-primary border-primary' : 'bg-white border-gray-200'}`}
          >
            <Text className={`text-xs font-semibold ${filter === f.id ? 'text-white' : 'text-gray-600'}`}>{f.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <ScrollView className="flex-1 px-6 pt-4">
        {events.length === 0 ? (
          <Text className="text-gray-400 text-center py-12">Bu filtrede olay yok</Text>
        ) : (
          events.map((event) => (
            <View key={event.id} className="flex-row mb-4">
              <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center mr-3">
                <Ionicons name={event.icon} size={18} color={COLORS.primary} />
              </View>
              <View className="flex-1 bg-white rounded-xl border border-gray-100 p-3">
                <Text className="text-gray-900 font-semibold">{event.title}</Text>
                <Text className="text-gray-500 text-xs mt-1">{new Date(event.at).toLocaleString('tr-TR')}</Text>
                <Text className="text-gray-600 text-sm mt-2">{event.description}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
