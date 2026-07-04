import { View, Text, ScrollView, SafeAreaView, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuthStore } from '../../stores/authStore';
import { signOutAndNavigate } from '../../lib/authSession';
import { COLORS } from '@logora/shared/constants';

const PROFILE_SECTIONS = [
  {
    title: null,
    items: [
      { icon: 'person-outline', label: 'Kişisel Bilgilerin', color: COLORS.primary },
      { icon: 'flag-outline', label: 'Hedeflerim', color: COLORS.info },
      { icon: 'mic-outline', label: 'Ses & Konuşma Çalışmaları', color: COLORS.success },
      { icon: 'stats-chart-outline', label: 'İlerleme Raporu', color: COLORS.secondary },
    ],
  },
  {
    title: null,
    items: [
      { icon: 'settings-outline', label: 'Ayarlar', color: '#6B7280' },
      { icon: 'help-circle-outline', label: 'Yardım & Destek', color: '#6B7280' },
      { icon: 'shield-checkmark-outline', label: 'Gizlilik & Güvenlik', color: '#6B7280' },
    ],
  },
];

function SettingsItem({ icon, label, color, onPress }: {
  icon: string; label: string; color: string; onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center py-4 border-b border-gray-50 active:opacity-70"
    >
      <View
        className="w-10 h-10 rounded-xl items-center justify-center mr-3"
        style={{ backgroundColor: color + '15' }}
      >
        <Ionicons name={icon as any} size={20} color={color} />
      </View>
      <Text className="flex-1 text-base text-gray-900 font-medium">{label}</Text>
      <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();

  const handleSignOut = () => {
    Alert.alert('Çıkış Yap', 'Hesabınızdan çıkış yapmak istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          await signOutAndNavigate(router);
        },
      },
    ]);
  };

  const fullName = profile?.full_name || 'Ali Yılmaz';
  const initial = fullName[0] || '?';

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <Animated.View entering={FadeInDown.delay(50).duration(400)}>
          <View className="bg-white px-6 pt-8 pb-6 items-center border-b border-gray-100">
            <View className="w-24 h-24 bg-primary-100 rounded-full items-center justify-center mb-4">
              <Text className="text-primary text-3xl font-bold">{initial}</Text>
            </View>
            <Text className="text-gray-900 text-xl font-bold">{fullName}</Text>
            <View className="flex-row items-center mt-2">
              <View className="bg-primary-50 px-3 py-1.5 rounded-full flex-row items-center">
                <Ionicons name="star" size={14} color={COLORS.primary} />
                <Text className="text-primary text-sm font-semibold ml-1">Seviye 3</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Settings Sections */}
        {PROFILE_SECTIONS.map((section, sectionIdx) => (
          <Animated.View
            key={sectionIdx}
            entering={FadeInDown.delay(100 + sectionIdx * 100).duration(400)}
            className="mx-6 mt-4 bg-white rounded-2xl px-4 border border-gray-100"
          >
            {section.items.map((item) => (
              <SettingsItem
                key={item.label}
                icon={item.icon}
                label={item.label}
                color={item.color}
                onPress={() => {}}
              />
            ))}
          </Animated.View>
        ))}

        {/* Sign Out */}
        <Animated.View entering={FadeInDown.delay(350).duration(400)} className="mx-6 mt-4 mb-8">
          <View className="bg-white rounded-2xl px-4 border border-gray-100">
            <Pressable
              onPress={handleSignOut}
              className="flex-row items-center py-4 active:opacity-70"
            >
              <View className="w-10 h-10 rounded-xl items-center justify-center mr-3 bg-red-50">
                <Ionicons name="log-out-outline" size={20} color="#EF4444" />
              </View>
              <Text className="flex-1 text-base text-red-500 font-medium">Çıkış Yap</Text>
              <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
