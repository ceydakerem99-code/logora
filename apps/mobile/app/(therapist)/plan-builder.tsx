import { useEffect, useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import { useTherapistStore } from '../../stores/therapistStore';
import { TherapistScreenHeader, DatePickerField, dateToIsoDate } from '../../components/therapist';

const EXERCISE_TYPES = [
  { value: 'word_repetition', label: 'Kelime' },
  { value: 'syllable_repetition', label: 'Hece' },
  { value: 'sentence_repetition', label: 'Cümle' },
  { value: 'story_reading', label: 'Hikaye' },
  { value: 'breathing', label: 'Nefes' },
  { value: 'pacing', label: 'Tempo' },
];

export default function PlanBuilderScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { patients, fetchPatients, createTherapyPlanWithItems } = useTherapistStore();
  const [title, setTitle] = useState('');
  const [sessionCount, setSessionCount] = useState('12');
  const [durationWeeks, setDurationWeeks] = useState('6');
  const [phonemeFocus, setPhonemeFocus] = useState('');
  const [difficulty, setDifficulty] = useState('2');
  const [selectedPatientIdx, setSelectedPatientIdx] = useState(0);
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [items, setItems] = useState([{ title: '', exercise_type: 'word_repetition', repeat_count: '3' }]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile?.id) fetchPatients(profile.id);
  }, [profile?.id]);

  const handleSave = async () => {
    if (!profile?.id || !title.trim()) {
      Alert.alert('Eksik bilgi', 'Plan başlığı gerekli.');
      return;
    }
    const patient = patients[selectedPatientIdx];
    if (!patient) {
      Alert.alert('Danışan seçin', 'Önce bir danışan ekleyin.');
      return;
    }

    setSaving(true);
    try {
      await createTherapyPlanWithItems({
        plan: {
          therapist_id: profile.id,
          patient_id: patient.link.child_id ? null : patient.link.patient_id,
          child_id: patient.link.child_id,
          title: title.trim(),
          description: `${sessionCount} seans · ${durationWeeks} hafta`,
          disorder_id: null,
          start_date: dateToIsoDate(startDate) ?? new Date().toISOString().slice(0, 10),
          end_date: dateToIsoDate(endDate) ?? null,
          is_active: true,
        },
        items: items.filter((i) => i.title.trim()).map((i) => ({
          title: i.title.trim(),
          exercise_type: i.exercise_type,
          difficulty: parseInt(difficulty, 10) || 2,
          phoneme_focus: phonemeFocus || undefined,
          repeat_count: parseInt(i.repeat_count, 10) || 1,
        })),
      });
      Alert.alert('Başarılı', 'Terapi planı oluşturuldu.');
      router.back();
    } catch {
      Alert.alert('Hata', 'Plan kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <TherapistScreenHeader title="Terapi Planı Oluştur" fallbackHref="/(therapist)/(tabs)/patients" />

      <ScrollView className="flex-1 px-4 pt-4" keyboardShouldPersistTaps="handled">
        <Text className="text-gray-700 font-medium text-sm mb-1">Plan Başlığı</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder="R Sesi 6 Haftalık Program" className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4" />

        <Text className="text-gray-700 font-medium text-sm mb-1">Danışan</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          {patients.map((p, i) => (
            <Pressable
              key={p.link.id}
              onPress={() => setSelectedPatientIdx(i)}
              className={`mr-2 px-4 py-2 rounded-full border ${selectedPatientIdx === i ? 'bg-primary border-primary' : 'bg-white border-gray-200'}`}
            >
              <Text className={`text-sm font-medium ${selectedPatientIdx === i ? 'text-white' : 'text-gray-700'}`}>
                {p.child?.full_name ?? p.profile.full_name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <DatePickerField label="Başlangıç tarihi" value={startDate} onChange={setStartDate} />
        <DatePickerField label="Bitiş tarihi (isteğe bağlı)" value={endDate} onChange={setEndDate} minimumDate={startDate ?? undefined} />

        <View className="flex-row gap-3 mb-4">
          <View className="flex-1">
            <Text className="text-gray-700 font-medium text-sm mb-1">Seans</Text>
            <TextInput value={sessionCount} onChangeText={setSessionCount} keyboardType="numeric" className="bg-white border border-gray-200 rounded-xl px-4 py-3" />
          </View>
          <View className="flex-1">
            <Text className="text-gray-700 font-medium text-sm mb-1">Hafta</Text>
            <TextInput value={durationWeeks} onChangeText={setDurationWeeks} keyboardType="numeric" className="bg-white border border-gray-200 rounded-xl px-4 py-3" />
          </View>
          <View className="flex-1">
            <Text className="text-gray-700 font-medium text-sm mb-1">Zorluk</Text>
            <TextInput value={difficulty} onChangeText={setDifficulty} keyboardType="numeric" className="bg-white border border-gray-200 rounded-xl px-4 py-3" />
          </View>
        </View>

        <TextInput value={phonemeFocus} onChangeText={setPhonemeFocus} placeholder="Fonem odağı (R, S...)" className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4" />

        <Text className="text-gray-900 font-bold mb-2">Egzersizler</Text>
        {items.map((item, idx) => (
          <View key={idx} className="bg-white rounded-xl p-3 mb-2 border border-gray-100">
            <TextInput
              value={item.title}
              onChangeText={(v) => {
                const next = [...items];
                next[idx] = { ...next[idx], title: v };
                setItems(next);
              }}
              placeholder="Egzersiz adı"
              className="border-b border-gray-100 pb-2 mb-2 text-gray-900"
            />
            <View className="flex-row flex-wrap gap-2">
              {EXERCISE_TYPES.map((t) => (
                <Pressable
                  key={t.value}
                  onPress={() => {
                    const next = [...items];
                    next[idx] = { ...next[idx], exercise_type: t.value };
                    setItems(next);
                  }}
                  className={`px-3 py-1 rounded-full ${item.exercise_type === t.value ? 'bg-primary' : 'bg-gray-100'}`}
                >
                  <Text className={`text-xs font-medium ${item.exercise_type === t.value ? 'text-white' : 'text-gray-600'}`}>{t.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <Pressable onPress={() => setItems([...items, { title: '', exercise_type: 'word_repetition', repeat_count: '3' }])} className="py-3 mb-4">
          <Text className="text-primary font-semibold text-sm text-center">+ Egzersiz Ekle</Text>
        </Pressable>

        <Pressable onPress={handleSave} disabled={saving} className="bg-primary rounded-xl py-4 items-center mb-10" style={{ opacity: saving ? 0.7 : 1 }}>
          <Text className="text-white font-bold">{saving ? 'Kaydediliyor...' : 'Planı Kaydet'}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
