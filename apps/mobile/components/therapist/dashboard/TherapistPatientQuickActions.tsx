import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface TherapistPatientQuickActionsProps {
  patientId: string;
  childId: string;
  patientName: string;
}

export function TherapistPatientQuickActions({ patientId, childId, patientName }: TherapistPatientQuickActionsProps) {
  const router = useRouter();

  const actions = [
    {
      id: 'timeline',
      label: 'Zaman çizelgesi',
      icon: 'git-commit-outline' as const,
      onPress: () =>
        router.push({
          pathname: '/(therapist)/patient-timeline',
          params: { childId, patientName },
        }),
    },
    {
      id: 'chat',
      label: 'Mesaj',
      icon: 'chatbubble-outline' as const,
      onPress: () =>
        router.push({
          pathname: '/(therapist)/communicate',
          params: { patientId, childId, patientName },
        }),
    },
    {
      id: 'task',
      label: 'Görev ata',
      icon: 'clipboard-outline' as const,
      onPress: () =>
        router.push({
          pathname: '/(therapist)/assign-task',
          params: { patientId, childId, patientName },
        }),
    },
    {
      id: 'reports',
      label: 'Rapor',
      icon: 'document-text-outline' as const,
      onPress: () =>
        router.push({
          pathname: '/(therapist)/reports',
          params: { childId, patientName },
        }),
    },
  ];

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Hızlı işlemler</Text>
      <View style={styles.row}>
        {actions.map((action) => (
          <Pressable key={action.id} onPress={action.onPress} style={styles.chip}>
            <Ionicons name={action.icon} size={18} color="#2563EB" />
            <Text style={styles.chipText}>{action.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 16 },
  title: { fontSize: 14, fontWeight: '800', color: '#0F172A', marginBottom: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  chipText: { fontSize: 12, fontWeight: '600', color: '#334155' },
});
