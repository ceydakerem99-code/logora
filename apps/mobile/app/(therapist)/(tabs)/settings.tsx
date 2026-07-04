import { View, Text, ScrollView, Pressable, SafeAreaView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { useAuthStore } from '../../../stores/authStore';
import { signOutAndNavigate } from '../../../lib/authSession';
import { supabase } from '../../../lib/supabase';
import { COLORS } from '@logora/shared/constants';

function SettingsMenuItem({ icon, label, iconColor, iconBg, onPress, isDestructive }: {
  icon: string;
  label: string;
  iconColor?: string;
  iconBg?: string;
  onPress: () => void;
  isDestructive?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center px-4 py-4 active:bg-gray-50 border-b border-gray-50"
    >
      <View className="w-9 h-9 rounded-lg items-center justify-center mr-3"
        style={{ backgroundColor: iconBg || '#F3F4F6' }}>
        <Ionicons name={icon as any} size={18} color={iconColor || COLORS.textSecondary} />
      </View>
      <Text className={`text-base flex-1 ${isDestructive ? 'text-red-500 font-medium' : 'text-gray-800'}`}>
        {label}
      </Text>
      {!isDestructive && <Ionicons name="chevron-forward" size={18} color={COLORS.textTertiary} />}
    </Pressable>
  );
}

export default function TherapistSettings() {
  const router = useRouter();
  const { profile } = useAuthStore();

  useEffect(() => {
    (async () => {
      if (!profile?.id) return;
      const { data } = await supabase.from('therapists').select('specialization, license_number').eq('id', profile.id).maybeSingle();
      if (!data?.specialization || !data?.license_number) {
        router.replace('/(therapist)/onboarding');
      }
    })();
  }, [profile?.id]);

  const handleSignOut = () => {
    Alert.alert('Çıkış Yap', 'Çıkış yapmak istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      { text: 'Çıkış Yap', style: 'destructive', onPress: () => signOutAndNavigate(router) },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white px-6 pt-4 pb-5 border-b border-gray-100">
        <Text className="text-primary font-extrabold text-2xl tracking-widest">LOGORA</Text>
        <Text className="text-gray-900 font-bold text-xl mt-1">Ayarlar</Text>
      </View>

      <ScrollView className="flex-1 px-6 pt-4" showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View className="bg-white rounded-2xl p-5 border border-gray-100 mb-6">
          <View className="flex-row items-center">
            <View className="w-16 h-16 bg-primary/10 rounded-full items-center justify-center mr-4">
              <Text className="text-primary font-bold text-2xl">
                {profile?.full_name?.charAt(0) || 'T'}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-gray-900 font-bold text-lg">
                {profile?.full_name || 'Terapist'}
              </Text>
              <Text className="text-gray-400 text-sm">Konuşma Terapisti</Text>
              <Text className="text-primary text-xs font-medium mt-1">
                {profile?.email || ''}
              </Text>
            </View>
            <Pressable
              onPress={() => router.push('/(therapist)/profile-edit')}
              className="w-9 h-9 bg-gray-50 rounded-lg items-center justify-center"
            >
              <Ionicons name="create-outline" size={18} color={COLORS.textSecondary} />
            </Pressable>
          </View>
        </View>

        {/* Settings Menu */}
        <View className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-4">
          <SettingsMenuItem
            icon="person-outline"
            label="Profesyonel Profil"
            iconColor={COLORS.primary}
            iconBg={COLORS.primary + '15'}
            onPress={() => router.push('/(therapist)/profile-edit')}
          />
          <SettingsMenuItem
            icon="id-card-outline"
            label="Hesap Bilgileri"
            iconColor="#10B981"
            iconBg="#10B98115"
            onPress={() => router.push('/(therapist)/account')}
          />
          <SettingsMenuItem
            icon="document-text-outline"
            label="Raporlar"
            iconColor="#0EA5E9"
            iconBg="#0EA5E915"
            onPress={() => router.push('/(therapist)/reports')}
          />
          <SettingsMenuItem
            icon="layers-outline"
            label="Terapi Planı Oluştur"
            iconColor="#6366F1"
            iconBg="#6366F115"
            onPress={() => router.push('/(therapist)/plan-builder')}
          />
          <SettingsMenuItem
            icon="chatbubble-outline"
            label="Danışan İletişimi"
            iconColor="#8B5CF6"
            iconBg="#8B5CF615"
            onPress={() => router.push('/(therapist)/communicate')}
          />
          <SettingsMenuItem
            icon="notifications-outline"
            label="Bildirim Ayarları"
            iconColor="#F59E0B"
            iconBg="#F59E0B15"
            onPress={() => router.push('/(therapist)/notification-settings')}
          />
          <SettingsMenuItem
            icon="help-circle-outline"
            label="Yardım & Destek"
            iconColor="#3B82F6"
            iconBg="#3B82F615"
            onPress={() => router.push('/(therapist)/help-support')}
          />
        </View>

        {/* Sign Out */}
        <View className="bg-white rounded-2xl border border-red-100 overflow-hidden mb-8">
          <SettingsMenuItem
            icon="log-out-outline"
            label="Çıkış Yap"
            iconColor={COLORS.error}
            iconBg="#FEE2E2"
            onPress={handleSignOut}
            isDestructive
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
