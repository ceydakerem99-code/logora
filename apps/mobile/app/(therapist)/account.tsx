import { View } from 'react-native';
import { TherapistScreenHeader } from '../../components/therapist/TherapistScreenHeader';
import { AccountManagement } from '../../components/AccountManagement';

export default function TherapistAccountScreen() {
  return (
    <View className="flex-1 bg-gray-50">
      <TherapistScreenHeader title="Hesap & Güvenlik" fallbackHref="/(therapist)/(tabs)/patients" />
      <AccountManagement />
    </View>
  );
}
