import { View, Text, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@logora/shared/constants';

interface TherapistScreenHeaderProps {
  title: string;
  subtitle?: string;
  fallbackHref?: string;
}

export function TherapistScreenHeader({
  title,
  subtitle,
  fallbackHref = '/(therapist)/(tabs)/patients',
}: TherapistScreenHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(fallbackHref as never);
  };

  return (
    <SafeAreaView className="bg-white">
      <View className="bg-white px-4 pt-2 pb-3 border-b border-gray-100 flex-row items-center">
        <Pressable onPress={handleBack} className="mr-3 p-1" hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textSecondary} />
        </Pressable>
        <View className="flex-1">
          <Text className="text-gray-900 font-bold text-lg">{title}</Text>
          {subtitle ? <Text className="text-gray-400 text-xs mt-0.5">{subtitle}</Text> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
