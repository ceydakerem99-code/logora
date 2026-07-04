import { useEffect } from 'react';
import { View, Text, ScrollView, Pressable, Switch } from 'react-native';
import { useAuthStore } from '../../stores/authStore';
import {
  useTherapistNotificationStore,
  NOTIFICATION_LABELS,
  type TherapistNotificationPrefs,
} from '../../stores/therapistNotificationStore';
import { TherapistScreenHeader } from '../../components/therapist/TherapistScreenHeader';
import { COLORS } from '@logora/shared/constants';

const PREF_KEYS = Object.keys(NOTIFICATION_LABELS) as Array<keyof typeof NOTIFICATION_LABELS>;

export default function TherapistNotificationSettingsScreen() {
  const { profile } = useAuthStore();
  const { prefs, load, toggle } = useTherapistNotificationStore();

  useEffect(() => {
    if (profile?.id) load(profile.id);
  }, [profile?.id]);

  if (!profile?.id) return null;

  return (
    <View className="flex-1 bg-gray-50">
      <TherapistScreenHeader title="Bildirim Ayarları" subtitle="Hangi olaylarda bildirim alacağınızı seçin" fallbackHref="/(therapist)/(tabs)/settings" />
      <ScrollView className="flex-1 px-6 pt-4">
        <View className="bg-white rounded-2xl border border-gray-100 p-4 mb-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-4">
              <Text className="text-gray-900 font-semibold">Push bildirimleri</Text>
              <Text className="text-gray-400 text-xs mt-1">Cihaz bildirimlerini aç/kapat</Text>
            </View>
            <Switch
              value={prefs.pushEnabled}
              onValueChange={() => toggle(profile.id, 'pushEnabled')}
              trackColor={{ true: COLORS.primary }}
            />
          </View>
        </View>

        <View className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-8">
          {PREF_KEYS.map((key) => (
            <View key={key} className="flex-row items-center justify-between px-4 py-4 border-b border-gray-50">
              <Text className="text-gray-800 flex-1 pr-4">{NOTIFICATION_LABELS[key]}</Text>
              <Switch
                value={prefs[key as keyof TherapistNotificationPrefs] as boolean}
                onValueChange={() => toggle(profile.id, key as keyof TherapistNotificationPrefs)}
                trackColor={{ true: COLORS.primary }}
                disabled={!prefs.pushEnabled}
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
