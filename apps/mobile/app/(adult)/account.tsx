import { View, Text, SafeAreaView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AccountManagement } from '../../components/AccountManagement';
import { useAdultTheme } from '../../components/adult';

export default function AdultAccountScreen() {
  const router = useRouter();
  const theme = useAdultTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: theme.border, flexDirection: 'row', alignItems: 'center' }}>
        <Pressable onPress={() => router.back()} style={{ marginRight: 12, padding: 4 }}>
          <Ionicons name="arrow-back" size={22} color={theme.textSecondary} />
        </Pressable>
        <Text style={{ color: theme.text, fontWeight: '700', fontSize: 18, flex: 1 }}>Hesap & Güvenlik</Text>
      </View>
      <AccountManagement />
    </SafeAreaView>
  );
}
