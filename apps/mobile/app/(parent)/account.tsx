import { View, Text, SafeAreaView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AccountManagement } from '../../components/AccountManagement';
import { COLORS } from '@logora/shared/constants';

export default function AccountScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white px-4 pt-4 pb-3 border-b border-gray-100 flex-row items-center">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="arrow-back" size={22} color={COLORS.textSecondary} />
        </Pressable>
        <Text className="text-gray-900 font-bold text-lg flex-1">Hesap & Güvenlik</Text>
      </View>
      <AccountManagement />
    </SafeAreaView>
  );
}
