import { useEffect, useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import { useTherapistStore } from '../../stores/therapistStore';
import { supabase } from '../../lib/supabase';
import { TherapistScreenHeader } from '../../components/therapist/TherapistScreenHeader';

export default function ProfileEditScreen() {
  const router = useRouter();
  const { profile, fetchProfile } = useAuthStore();
  const { saveTherapistProfile } = useTherapistStore();
  const [form, setForm] = useState({
    full_name: '',
    specialization: '',
    license_number: '',
    clinic_name: '',
    years_experience: '0',
    bio: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      if (!profile?.id) return;
      setForm((f) => ({ ...f, full_name: profile.full_name ?? '' }));
      const { data } = await supabase.from('therapists').select('*').eq('id', profile.id).maybeSingle();
      if (data) {
        setForm({
          full_name: profile.full_name ?? '',
          specialization: data.specialization ?? '',
          license_number: data.license_number ?? '',
          clinic_name: data.clinic_name ?? '',
          years_experience: String(data.years_experience ?? 0),
          bio: data.bio ?? '',
        });
      }
    })();
  }, [profile?.id]);

  const handleSave = async () => {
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
      Alert.alert('Kaydedildi', 'Profiliniz güncellendi.');
      router.back();
    } catch {
      Alert.alert('Hata', 'Profil güncellenemedi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <TherapistScreenHeader title="Profesyonel Profil" fallbackHref="/(therapist)/(tabs)/patients" />

      <ScrollView className="flex-1 px-4 pt-4" keyboardShouldPersistTaps="handled">
        {[
          { key: 'full_name', label: 'Ad Soyad' },
          { key: 'specialization', label: 'Uzmanlık' },
          { key: 'license_number', label: 'Lisans No' },
          { key: 'clinic_name', label: 'Klinik Adı' },
          { key: 'years_experience', label: 'Deneyim (yıl)', keyboard: 'numeric' as const },
        ].map((field) => (
          <View key={field.key} className="mb-4">
            <Text className="text-gray-700 font-medium text-sm mb-1.5">{field.label}</Text>
            <TextInput
              value={form[field.key as keyof typeof form]}
              onChangeText={(v) => setForm({ ...form, [field.key]: v })}
              keyboardType={field.keyboard}
              className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            />
          </View>
        ))}
        <View className="mb-6">
          <Text className="text-gray-700 font-medium text-sm mb-1.5">Biyografi</Text>
          <TextInput
            value={form.bio}
            onChangeText={(v) => setForm({ ...form, bio: v })}
            multiline
            numberOfLines={4}
            className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 h-24"
            textAlignVertical="top"
          />
        </View>
        <Pressable onPress={handleSave} disabled={saving} className="bg-primary rounded-xl py-4 items-center mb-10">
          <Text className="text-white font-bold">{saving ? 'Kaydediliyor...' : 'Kaydet'}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
