import { View, Text, StyleSheet } from 'react-native';
import { TherapistNotesFeed } from '../TherapistNotesFeed';
import type { TherapistNote } from '@logora/shared/types/database';

interface ParentDashboardTherapistSectionProps {
  notes: TherapistNote[];
}

export function ParentDashboardTherapistSection({ notes }: ParentDashboardTherapistSectionProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Terapist notları</Text>
      <View style={styles.card}>
        <TherapistNotesFeed notes={notes.slice(0, 3)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 20 },
  title: { fontSize: 16, fontWeight: '800', color: '#44403C', marginBottom: 12 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F5F5F4',
  },
});
