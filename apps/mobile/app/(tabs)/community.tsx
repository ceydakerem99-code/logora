import { View, Text, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@logora/shared/constants';

/** Legacy tab route — adults cannot access community. Parent/therapist use role-specific tabs. */
export default function CommunityBlockedScreen() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center px-8">
      <Ionicons name="shield-checkmark" size={56} color={COLORS.primary} />
      <Text className="text-xl font-bold text-gray-900 mt-4 text-center">Topluluk Erişimi Yok</Text>
      <Text className="text-gray-500 text-center mt-2 leading-6">
        Topluluk alanı yalnızca ebeveyn ve terapist hesapları içindir. Güvenli destek paylaşımı için uygun hesap türüyle giriş yapın.
      </Text>
    </SafeAreaView>
  );
}
