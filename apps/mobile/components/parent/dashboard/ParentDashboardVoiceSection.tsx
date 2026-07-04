import { View, Text, StyleSheet, Pressable } from 'react-native';
import { VoiceHistoryTimeline } from '../VoiceHistoryTimeline';
import type { VoiceHistoryEntry } from '../../../lib/parent/types';

interface ParentDashboardVoiceSectionProps {
  entries: VoiceHistoryEntry[];
  onSeeAll?: () => void;
}

export function ParentDashboardVoiceSection({ entries, onSeeAll }: ParentDashboardVoiceSectionProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Ses geçmişi</Text>
        {onSeeAll && (
          <Pressable onPress={onSeeAll}>
            <Text style={styles.link}>Tümünü gör</Text>
          </Pressable>
        )}
      </View>
      <View style={styles.card}>
        <VoiceHistoryTimeline entries={entries.slice(0, 5)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 16, fontWeight: '800', color: '#44403C' },
  link: { fontSize: 12, fontWeight: '700', color: '#EA580C' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F5F5F4',
  },
});
