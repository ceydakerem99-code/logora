import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { TherapistNote } from '@logora/shared/types/database';
import { COLORS } from '@logora/shared/constants';

interface TherapistNotesFeedProps {
  notes: TherapistNote[];
}

export function TherapistNotesFeed({ notes }: TherapistNotesFeedProps) {
  if (notes.length === 0) {
    return (
      <View style={styles.empty}>
        <Ionicons name="chatbubble-ellipses-outline" size={32} color="#D1D5DB" />
        <Text style={styles.emptyText}>Henüz terapist notu yok</Text>
      </View>
    );
  }

  return (
    <View>
      {notes.map((note) => (
        <View key={note.id} style={styles.note}>
          <View style={styles.noteHeader}>
            <Ionicons name="medical" size={16} color={COLORS.primary} />
            <Text style={styles.date}>
              {new Date(note.session_date || note.created_at).toLocaleDateString('tr-TR')}
            </Text>
          </View>
          <Text style={styles.content}>{note.content}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', padding: 24 },
  emptyText: { color: '#9CA3AF', fontSize: 13, marginTop: 8 },
  note: { backgroundColor: '#F5F3FF', borderRadius: 14, padding: 14, marginBottom: 10, borderLeftWidth: 3, borderLeftColor: COLORS.primary },
  noteHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  date: { fontSize: 11, color: '#6B7280', marginLeft: 6, fontWeight: '600' },
  content: { fontSize: 14, color: '#374151', lineHeight: 20 },
});
