'use client';

import { useState } from 'react';
import { View, Text, TextInput, Pressable, SafeAreaView, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { useChildStore } from '../../stores/childStore';
import type { MascotType } from '@logora/shared/types/database';
import { COLORS } from '@logora/shared/constants';

const MASCOT_OPTIONS: { id: MascotType; emoji: string }[] = [
  { id: 'panda', emoji: '🐼' },
  { id: 'fox', emoji: '🦊' },
  { id: 'owl', emoji: '🦉' },
  { id: 'rabbit', emoji: '🐰' },
];

const GOALS = [
  { id: 'articulation', label: 'Telaffuz geliştirme' },
  { id: 'stuttering', label: 'Kekemelik desteği' },
  { id: 'language', label: 'Dil gelişimi' },
  { id: 'fluency', label: 'Akıcılık' },
];

export default function ParentOnboardingScreen() {
  const router = useRouter();
  const { profile, setOnboarded } = useAuthStore();
  const { createChild } = useChildStore();

  const [step, setStep] = useState(1);
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState('6');
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [mascot, setMascot] = useState<MascotType>('panda');
  const [saving, setSaving] = useState(false);

  const handleCreateChild = async () => {
    if (!profile?.id || !childName.trim()) {
      Alert.alert('Eksik bilgi', 'Lütfen çocuğun adını girin.');
      return;
    }
    setSaving(true);
    try {
      await createChild({
        parent_id: profile.id,
        full_name: childName.trim(),
        age: parseInt(childAge, 10) || 6,
        birth_date: null,
        mascot,
        screen_time_limit: 30,
      });
      setStep(4);
    } catch (e: any) {
      Alert.alert('Hata', e.message ?? 'Profil oluşturulamadı');
    } finally {
      setSaving(false);
    }
  };

  const finish = async (enterChildMode: boolean) => {
    await setOnboarded();
    if (enterChildMode) {
      router.replace('/(child)/home');
    } else {
      router.replace('/(parent)/dashboard');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-6 pt-8" keyboardShouldPersistTaps="handled">
        <Text className="text-primary font-extrabold text-2xl tracking-widest">LOGORA</Text>
        <Text className="text-gray-900 font-bold text-2xl mt-4">Ebeveyn Kurulumu</Text>
        <Text className="text-gray-500 text-sm mt-2 mb-6">Adım {step} / 5</Text>

        {step === 1 && (
          <View>
            <Text className="text-gray-700 font-medium mb-2">Çocuğunuzun adı</Text>
            <TextInput value={childName} onChangeText={setChildName} placeholder="Örn: Elif" className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-4 text-gray-900" />
            <Text className="text-gray-700 font-medium mb-2">Yaş</Text>
            <TextInput value={childAge} onChangeText={setChildAge} keyboardType="numeric" className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-6 text-gray-900" />
            <Pressable onPress={() => setStep(2)} disabled={!childName.trim()} className="bg-primary rounded-xl py-4 items-center" style={{ opacity: childName.trim() ? 1 : 0.5 }}>
              <Text className="text-white font-bold">Devam</Text>
            </Pressable>
          </View>
        )}

        {step === 2 && (
          <View>
            <Text className="text-gray-700 font-medium mb-3">Terapi hedefleri</Text>
            {GOALS.map((g) => (
              <Pressable
                key={g.id}
                onPress={() => setSelectedGoals((p) => p.includes(g.id) ? p.filter((x) => x !== g.id) : [...p, g.id])}
                className={`p-4 rounded-xl mb-2 border ${selectedGoals.includes(g.id) ? 'border-primary bg-primary/5' : 'border-gray-200'}`}
              >
                <Text className={selectedGoals.includes(g.id) ? 'text-primary font-semibold' : 'text-gray-700'}>{g.label}</Text>
              </Pressable>
            ))}
            <Pressable onPress={() => setStep(3)} className="bg-primary rounded-xl py-4 items-center mt-4">
              <Text className="text-white font-bold">Devam</Text>
            </Pressable>
          </View>
        )}

        {step === 3 && (
          <View>
            <Text className="text-gray-700 font-medium mb-3">Maskot seçin</Text>
            <View className="flex-row flex-wrap gap-3 mb-6">
              {MASCOT_OPTIONS.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => setMascot(m.id as MascotType)}
                  className={`w-20 h-20 rounded-2xl items-center justify-center border-2 ${mascot === m.id ? 'border-primary bg-primary/10' : 'border-gray-200'}`}
                >
                  <Text className="text-3xl">{m.emoji}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable onPress={handleCreateChild} disabled={saving} className="bg-primary rounded-xl py-4 items-center">
              <Text className="text-white font-bold">{saving ? 'Oluşturuluyor...' : 'Profili Oluştur'}</Text>
            </Pressable>
          </View>
        )}

        {step === 4 && (
          <View className="items-center py-8">
            <Text className="text-5xl mb-4">🎉</Text>
            <Text className="text-xl font-bold text-gray-900 mb-2">{childName} hazır!</Text>
            <Text className="text-gray-500 text-center mb-8">Çocuk moduna geçerek terapiye başlayabilir veya önce ebeveyn panelini keşfedebilirsiniz.</Text>
            <Pressable onPress={() => finish(true)} className="bg-primary rounded-xl py-4 px-8 w-full items-center mb-3">
              <Text className="text-white font-bold">Çocuk Moduna Geç</Text>
            </Pressable>
            <Pressable onPress={() => finish(false)} className="border border-gray-200 rounded-xl py-4 px-8 w-full items-center">
              <Text className="text-gray-700 font-semibold">Ebeveyn Paneline Git</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
