import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { PatientListItem } from '@logora/shared/analytics';
import { COLORS } from '@logora/shared/constants';
import { computePatientRisk } from '../../lib/therapist/risk';

interface TherapistPatientCardProps {
  patient: PatientListItem;
  onPress: () => void;
}

export function TherapistPatientCard({ patient, onPress }: TherapistPatientCardProps) {
  const initial = patient.childName.charAt(0).toUpperCase();
  const risk = computePatientRisk(patient);
  const lastActive = patient.lastSessionDate
    ? new Date(patient.lastSessionDate).toLocaleDateString('tr-TR')
    : 'Henüz yok';

  return (
    <Pressable onPress={onPress} className="bg-white rounded-2xl p-4 mb-3 border border-gray-100 active:bg-gray-50">
      <View className="flex-row items-start">
        <View className="w-12 h-12 bg-primary/10 rounded-full items-center justify-center mr-3">
          <Text className="text-primary font-bold text-lg">{initial}</Text>
        </View>
        <View className="flex-1">
          <View className="flex-row items-center justify-between">
            <Text className="text-gray-900 font-semibold text-base">{patient.childName}</Text>
            <View className="rounded-full px-2 py-1" style={{ backgroundColor: risk.bg }}>
              <Text className="text-[10px] font-bold" style={{ color: risk.color }}>{risk.label}</Text>
            </View>
          </View>
          <Text className="text-gray-400 text-xs mt-0.5">
            {patient.age} yaş · {patient.disorderLabel} · Seviye {patient.currentLevel}
          </Text>
          <Text className="text-gray-400 text-xs">Ebeveyn: {patient.parentName}</Text>
          <View className="flex-row flex-wrap gap-2 mt-2">
            <View className="bg-gray-50 rounded-lg px-2 py-1">
              <Text className="text-[10px] text-gray-500">Haftalık %{patient.overallScore}</Text>
            </View>
            <View className="bg-gray-50 rounded-lg px-2 py-1">
              <Text className="text-[10px] text-gray-500">Katılım %{patient.engagementScore}</Text>
            </View>
            <View className="bg-gray-50 rounded-lg px-2 py-1">
              <Text className="text-[10px] text-gray-500">Son: {lastActive}</Text>
            </View>
            <View className="bg-gray-50 rounded-lg px-2 py-1">
              <Text className="text-[10px] text-gray-500">Bu hafta {patient.sessionsThisWeek} seans</Text>
            </View>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={COLORS.textTertiary} style={{ marginTop: 4 }} />
      </View>
    </Pressable>
  );
}
