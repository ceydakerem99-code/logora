import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, SafeAreaView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import { useTherapistStore } from '../../stores/therapistStore';
import { COLORS } from '@logora/shared/constants';

export default function TherapistOnboardingScreen() {
  const router = useRouter();
  const { profile, fetchProfile } = useAuthStore();
  const { saveTherapistProfile } = useTherapistStore();
  const [form, setForm] = useState({
    full_name: profile?.full_name ?? '',
    specialization: '',
    license_number: '',
    clinic_name: '',
    years_experience: '1',
    bio: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!form.full_name.trim() || !form.specialization.trim() || !form.license_number.trim()) {
      Alert.alert('Eksik bilgi', 'Ad, uzmanlık ve lisans numarası zorunludur.');
      return;
    }
    if (!profile?.id) return;

    setSaving(true);
    try {
      await saveTherapistProfile(profile.id, {
        full_name: form.full_name.trim(),
        specialization: form.specialization.trim(),
        license_number: form.license_number.trim(),
        clinic_name: form.clinic_name.trim(),
        years_experience: parseInt(form.years_experience, 10) || 0,
        bio: form.bio.trim(),
      });
      await fetchProfile();
      router.replace('/(therapist)/(tabs)/patients');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Profil kaydedilemedi.';
      Alert.alert('Hata', message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-6 pt-8" keyboardShouldPersistTaps="handled">
        <Text className="text-primary font-extrabold text-2xl tracking-widest">LOGORA</Text>
        <Text className="text-gray-900 font-bold text-2xl mt-4">Terapist Profiliniz</Text>
        <Text className="text-gray-500 text-sm mt-2 mb-6">Klinik yönetim sistemine başlamak için profesyonel bilgilerinizi tamamlayın.</Text>

        {[
          { key: 'full_name', label: 'Ad Soyad *', placeholder: 'Dr. Ayşe Yılmaz' },
          { key: 'specialization', label: 'Uzmanlık *', placeholder: 'Çocuk Artikülasyon' },
          { key: 'license_number', label: 'Lisans No *', placeholder: '12345' },
          { key: 'clinic_name', label: 'Klinik Adı', placeholder: 'Logora Konuşma Merkezi' },
          { key: 'years_experience', label: 'Deneyim (yıl)', placeholder: '5', keyboard: 'numeric' as const },
        ].map((field) => (
          <View key={field.key} className="mb-4">
            <Text className="text-gray-700 font-medium text-sm mb-1.5">{field.label}</Text>
            <TextInput
              value={form[field.key as keyof typeof form]}
              onChangeText={(v) => setForm({ ...form, [field.key]: v })}
              placeholder={field.placeholder}
              keyboardType={field.keyboard}
              className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
              placeholderTextColor={COLORS.textTertiary}
            />
          </View>
        ))}

        <View className="mb-6">
          <Text className="text-gray-700 font-medium text-sm mb-1.5">Biyografi</Text>
          <TextInput
            value={form.bio}
            onChangeText={(v) => setForm({ ...form, bio: v })}
            placeholder="Kısa profesyonel tanıtım..."
            multiline
            numberOfLines={4}
            className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 h-24"
            placeholderTextColor={COLORS.textTertiary}
            textAlignVertical="top"
          />
        </View>

        <Pressable
          onPress={handleSubmit}
          disabled={saving}
          className="bg-primary rounded-xl py-4 items-center mb-10"
          style={{ opacity: saving ? 0.7 : 1 }}
        >
          <Text className="text-white font-bold text-base">{saving ? 'Kaydediliyor...' : 'Profili Tamamla'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
