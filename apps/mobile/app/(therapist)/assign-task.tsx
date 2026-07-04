import { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { useTherapistStore } from '../../stores/therapistStore';
import { TherapistScreenHeader } from '../../components/therapist/TherapistScreenHeader';
import { DatePickerField, dateToIsoDate } from '../../components/therapist/DatePickerField';
import { COLORS } from '@logora/shared/constants';

const QUICK_TASKS = [
  { id: 'phoneme-r', label: 'R sesi pratiği', phoneme: 'r', minutes: 10, difficulty: 'Orta' },
  { id: 'phoneme-s', label: 'S sesi pratiği', phoneme: 's', minutes: 10, difficulty: 'Orta' },
  { id: 'bubble', label: 'Baloncuk Yakala ×3', game: 'bubble-catch', repeat: 3, minutes: 8, difficulty: 'Kolay' },
  { id: 'rocket', label: 'Roket Sesi ×3', game: 'rocket-voice', repeat: 3, minutes: 8, difficulty: 'Kolay' },
];

export default function AssignTaskScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ patientId?: string; childId?: string; patientName?: string }>();
  const { profile } = useAuthStore();
  const { patients, fetchPatients, assignExercise } = useTherapistStore();

  const [selectedPatient, setSelectedPatient] = useState(params.patientId ?? '');
  const [selectedChild, setSelectedChild] = useState(params.childId ?? '');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [note, setNote] = useState('');
  const [phoneme, setPhoneme] = useState('');
  const [game, setGame] = useState('');
  const [repeat, setRepeat] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile?.id) fetchPatients(profile.id);
  }, [profile?.id]);

  const patientOptions = patients.map((p) => ({
    id: p.link.patient_id,
    childId: p.link.child_id,
    name: p.child?.full_name ?? p.profile.full_name,
  }));

  const applyQuick = (task: (typeof QUICK_TASKS)[number]) => {
    setTitle(task.label);
    setPhoneme(task.phoneme ?? '');
    setGame(task.game ?? '');
    setRepeat(task.repeat ? String(task.repeat) : '');
    setNote(`Süre: ${task.minutes} dk · Zorluk: ${task.difficulty}`);
  };

  const handleAssign = async () => {
    if (!profile?.id || !selectedPatient || !title.trim()) {
      Alert.alert('Eksik bilgi', 'Danışan ve görev başlığı zorunludur.');
      return;
    }
    setSaving(true);
    try {
      await assignExercise({
        therapistId: profile.id,
        patientId: selectedPatient,
        childId: selectedChild || undefined,
        assignmentNote: `${title.trim()}${note ? `\n${note}` : ''}`,
        dueDate: dateToIsoDate(dueDate),
        targetPhoneme: phoneme || undefined,
        targetGame: game || undefined,
        repeatCount: repeat ? Number(repeat) : undefined,
      });
      Alert.alert('Atandı', 'Görev danışana iletildi.', [
        { text: 'Tamam', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('Hata', 'Görev atanamadı.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <TherapistScreenHeader title="Görev Ata" subtitle={params.patientName ?? 'Hızlı atama'} />
      <ScrollView className="flex-1 px-6 pt-4" showsVerticalScrollIndicator={false}>
        <Text className="text-gray-700 font-semibold text-sm mb-2">Danışan</Text>
        <View className="bg-white border border-gray-200 rounded-xl mb-4 overflow-hidden">
          {patientOptions.map((p) => (
            <Pressable
              key={`${p.id}-${p.childId}`}
              onPress={() => { setSelectedPatient(p.id); setSelectedChild(p.childId ?? ''); }}
              className={`px-4 py-3 border-b border-gray-50 ${selectedPatient === p.id ? 'bg-primary/5' : ''}`}
            >
              <Text className="text-gray-800">{p.name}</Text>
            </Pressable>
          ))}
        </View>

        <Text className="text-gray-700 font-semibold text-sm mb-2">Hızlı Şablonlar</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          {QUICK_TASKS.map((task) => (
            <Pressable key={task.id} onPress={() => applyQuick(task)} className="bg-white border border-gray-200 rounded-xl p-3 mr-2 w-40">
              <Text className="text-gray-900 font-semibold text-sm">{task.label}</Text>
              <Text className="text-gray-400 text-xs mt-1">{task.minutes} dk · {task.difficulty}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text className="text-gray-700 font-semibold text-sm mb-2">Görev başlığı</Text>
        <TextInput value={title} onChangeText={setTitle} className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4 text-gray-900" placeholder="Örn: R sesi ev ödevi" />

        <DatePickerField label="Son tarih" value={dueDate} onChange={setDueDate} minimumDate={new Date()} />

        <Text className="text-gray-700 font-semibold text-sm mb-2">Not (isteğe bağlı)</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          multiline
          className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-6 text-gray-900 min-h-[80px]"
          textAlignVertical="top"
          placeholder="Terapist notu..."
        />

        <Pressable onPress={handleAssign} disabled={saving} className="bg-primary rounded-2xl py-4 items-center mb-10">
          <Text className="text-white font-bold">{saving ? 'Atanıyor...' : 'Görevi Ata'}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
