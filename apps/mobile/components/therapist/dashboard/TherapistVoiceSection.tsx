import { View, Text, StyleSheet } from 'react-native';
import type { VoiceRecordItem } from '@logora/shared/analytics';
import { VoiceTimeline } from '../VoiceTimeline';

interface TherapistVoiceSectionProps {
  records: VoiceRecordItem[];
  onCompare: (a: VoiceRecordItem, b: VoiceRecordItem) => void;
}

export function TherapistVoiceSection({ records, onCompare }: TherapistVoiceSectionProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>Ses kayıtları</Text>
      <Text style={styles.sectionSub}>Yan yana karşılaştırmalı zaman çizelgesi</Text>
      <VoiceTimeline records={records} onCompare={onCompare} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  sectionSub: { fontSize: 12, color: '#64748B', marginTop: 2, marginBottom: 12 },
});
