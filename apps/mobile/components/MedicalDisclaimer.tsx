import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface MedicalDisclaimerProps {
  compact?: boolean;
}

export function MedicalDisclaimer({ compact = false }: MedicalDisclaimerProps) {
  return (
    <View className={`flex-row items-start bg-amber-50 border border-amber-100 rounded-xl ${compact ? 'p-2.5' : 'p-3'}`}>
      <Ionicons name="information-circle" size={compact ? 16 : 18} color="#D97706" style={{ marginTop: 1 }} />
      <Text className={`flex-1 ml-2 text-amber-800 ${compact ? 'text-[11px]' : 'text-xs'} leading-4`}>
        LOGORA teşhis koymaz ve tedavi önerisinde bulunmaz. Tüm sağlık kararları terapistinize aittir.
      </Text>
    </View>
  );
}
