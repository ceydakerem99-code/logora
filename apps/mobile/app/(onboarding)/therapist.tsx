import { useState } from 'react';
import { View, Text, TextInput, Pressable, SafeAreaView, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import { useTherapistStore } from '../../stores/therapistStore';
import { COLORS } from '@logora/shared/constants';

export default function TherapistOnboardingScreen() {
  const router = useRouter();
  const { profile, setOnboarded, refreshTherapistStatus } = useAuthStore();
  const { saveTherapistProfile } = useTherapistStore();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    specialization: '',
    license_number: '',
    clinic_name: '',
    years_experience: '1',
    bio: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!profile?.id || !form.specialization.trim() || !form.license_number.trim()) {
      Alert.alert('Eksik bilgi', 'Uzmanlık ve lisans numarası zorunludur.');
      return;
    }
    setSaving(true);
    try {
      await saveTherapistProfile(profile.id, {
        full_name: profile.full_name,
        specialization: form.specialization.trim(),
        license_number: form.license_number.trim(),
        clinic_name: form.clinic_name.trim(),
        years_experience: parseInt(form.years_experience, 10) || 0,
        bio: form.bio.trim(),
      });
      setStep(4);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Profil kaydedilemedi.';
      Alert.alert('Hata', message);
    } finally {
      setSaving(false);
    }
  };

  const finishPending = async () => {
    await setOnboarded();
    await refreshTherapistStatus();
    router.replace('/(therapist)/(tabs)/patients');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-6 pt-8" keyboardShouldPersistTaps="handled">
        <Text className="text-primary font-extrabold text-2xl tracking-widest">LOGORA</Text>
        <Text className="text-gray-900 font-bold text-2xl mt-4">Terapist Kaydı</Text>
        <Text className="text-gray-500 text-sm mt-2 mb-6">Adım {Math.min(step, 3)} / 3</Text>

        {step === 1 && (
          <View>
            <Text className="text-gray-700 font-medium mb-1">Uzmanlık Alanı *</Text>
            <TextInput value={form.specialization} onChangeText={(v) => setForm({ ...form, specialization: v })} className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4" placeholder="Çocuk Artikülasyon" />
            <Text className="text-gray-700 font-medium mb-1">Klinik Adı</Text>
            <TextInput value={form.clinic_name} onChangeText={(v) => setForm({ ...form, clinic_name: v })} className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4" />
            <Pressable
              onPress={() => {
                if (!form.specialization.trim()) {
                  Alert.alert('Eksik bilgi', 'Uzmanlık alanı zorunludur.');
                  return;
                }
                setStep(2);
              }}
              className="bg-primary rounded-xl py-4 items-center"
            >
              <Text className="text-white font-bold">Devam</Text>
            </Pressable>
          </View>
        )}

        {step === 2 && (
          <View>
            <Text className="text-gray-700 font-medium mb-1">Lisans Numarası *</Text>
            <TextInput value={form.license_number} onChangeText={(v) => setForm({ ...form, license_number: v })} className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4" />
            <Text className="text-gray-700 font-medium mb-1">Deneyim (yıl)</Text>
            <TextInput value={form.years_experience} onChangeText={(v) => setForm({ ...form, years_experience: v })} keyboardType="numeric" className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4" />
            <Text className="text-gray-700 font-medium mb-1">Biyografi</Text>
            <TextInput value={form.bio} onChangeText={(v) => setForm({ ...form, bio: v })} multiline className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4 h-24" textAlignVertical="top" />
            <Pressable
              onPress={() => {
                if (!form.license_number.trim()) {
                  Alert.alert('Eksik bilgi', 'Lisans numarası zorunludur.');
                  return;
                }
                setStep(3);
              }}
              className="bg-primary rounded-xl py-4 items-center"
            >
              <Text className="text-white font-bold">Devam</Text>
            </Pressable>
          </View>
        )}

        {step === 3 && (
          <View>
            <Text className="text-gray-700 mb-4">Lisans belgenizi yükleyin (opsiyonel — admin incelemesine gönderilir).</Text>
            <Pressable className="border-2 border-dashed border-gray-300 rounded-xl py-12 items-center mb-6">
              <Text className="text-gray-400">📄 Belge Yükle</Text>
            </Pressable>
            <Pressable onPress={handleSubmit} disabled={saving} className="bg-primary rounded-xl py-4 items-center">
              <Text className="text-white font-bold">{saving ? 'Gönderiliyor...' : 'Başvuruyu Gönder'}</Text>
            </Pressable>
          </View>
        )}

        {step === 4 && (
          <View className="items-center py-8">
            <Text className="text-5xl mb-4">⏳</Text>
            <Text className="text-xl font-bold text-gray-900 mb-2">Doğrulama Bekleniyor</Text>
            <Text className="text-gray-500 text-center mb-8">Başvurunuz admin ekibine iletildi. Onay sonrası tam erişim sağlanacaktır. Şimdilik sınırlı panele erişebilirsiniz.</Text>
            <Pressable onPress={finishPending} className="bg-primary rounded-xl py-4 px-8 w-full items-center">
              <Text className="text-white font-bold">Panele Devam Et</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
