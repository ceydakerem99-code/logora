import { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import { useTherapistStore } from '../../stores/therapistStore';
import { TherapistScreenHeader } from '../../components/therapist/TherapistScreenHeader';
import { COLORS } from '@logora/shared/constants';
import type { ExerciseType } from '@logora/shared/types/database';

const EXERCISE_TYPES: { id: ExerciseType; label: string }[] = [
  { id: 'word_repetition', label: 'Kelime Tekrarı' },
  { id: 'sentence_repetition', label: 'Cümle Tekrarı' },
  { id: 'story_reading', label: 'Hikaye Okuma' },
  { id: 'letter_repetition', label: 'Harf Tekrarı' },
  { id: 'syllable_repetition', label: 'Hece Tekrarı' },
];

export default function CustomExerciseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ patientId: string; childId: string; patientName: string }>();
  const { profile } = useAuthStore();
  const { createCustomExercise, assignExercise } = useTherapistStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [exerciseType, setExerciseType] = useState<ExerciseType>('word_repetition');
  const [words, setWords] = useState('');
  const [sentences, setSentences] = useState('');
  const [repeatCount, setRepeatCount] = useState('3');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!profile?.id || !title.trim()) return;
    setSaving(true);
    try {
      const content: Record<string, unknown> = { repeatCount: parseInt(repeatCount, 10) || 3 };
      if (words.trim()) content.words = words.split(',').map((w) => w.trim()).filter(Boolean);
      if (sentences.trim()) content.sentences = sentences.split('\n').map((s) => s.trim()).filter(Boolean);

      const custom = await createCustomExercise({
        therapist_id: profile.id,
        patient_id: params.patientId,
        child_id: params.childId || null,
        title: title.trim(),
        description: description.trim() || null,
        content,
        exercise_type: exerciseType,
        difficulty: 2,
      });

      if (custom) {
        await assignExercise({
          therapistId: profile.id,
          patientId: params.patientId,
          childId: params.childId,
          customExerciseId: custom.id,
          assignmentNote: title.trim(),
        });
      }

      Alert.alert('Başarılı', 'Özel egzersiz oluşturuldu ve atandı.', [
        { text: 'Tamam', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('Hata', 'Egzersiz oluşturulamadı.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <TherapistScreenHeader title="Özel Egzersiz Oluştur" subtitle={params.patientName} />

      <ScrollView className="flex-1 px-6 pt-5">
        <Text className="text-gray-700 font-semibold text-sm mb-2">Başlık</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder="R sesi kelime seti" className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4 text-gray-900" />

        <Text className="text-gray-700 font-semibold text-sm mb-2">Açıklama</Text>
        <TextInput value={description} onChangeText={setDescription} placeholder="Egzersiz açıklaması..." className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4 text-gray-900" />

        <Text className="text-gray-700 font-semibold text-sm mb-2">Egzersiz Türü</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          {EXERCISE_TYPES.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => setExerciseType(t.id)}
              className={`px-4 py-2 rounded-full mr-2 ${exerciseType === t.id ? 'bg-primary' : 'bg-white border border-gray-200'}`}
            >
              <Text className={`text-xs font-semibold ${exerciseType === t.id ? 'text-white' : 'text-gray-600'}`}>{t.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text className="text-gray-700 font-semibold text-sm mb-2">Özel Kelimeler (virgülle ayırın)</Text>
        <TextInput value={words} onChangeText={setWords} placeholder="araba, renk, kırmızı" className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4 text-gray-900" />

        <Text className="text-gray-700 font-semibold text-sm mb-2">Cümle Setleri (her satır bir cümle)</Text>
        <TextInput
          value={sentences}
          onChangeText={setSentences}
          placeholder={'Ali araba sürdü.\nRenkli bir kırmızı top.'}
          multiline
          numberOfLines={4}
          className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4 text-gray-900 min-h-[100px]"
          textAlignVertical="top"
        />

        <Text className="text-gray-700 font-semibold text-sm mb-2">Tekrar Sayısı</Text>
        <TextInput value={repeatCount} onChangeText={setRepeatCount} keyboardType="number-pad" className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-6 text-gray-900" />
      </ScrollView>

      <View className="px-6 pb-6">
        <Pressable onPress={handleSave} disabled={saving || !title.trim()} className="bg-primary rounded-2xl py-4 items-center">
          <Text className="text-white font-bold">{saving ? 'Kaydediliyor...' : 'Oluştur ve Ata'}</Text>
        </Pressable>
      </View>
    </View>
  );
}
