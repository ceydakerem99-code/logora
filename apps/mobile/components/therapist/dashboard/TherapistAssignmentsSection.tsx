import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ExerciseAssignment } from '@logora/shared/types/database';
import { getGame, type GameId } from '../../../lib/kids/games';

interface TherapistAssignmentsSectionProps {
  assignments: ExerciseAssignment[];
  onAssignExercise: () => void;
  onCustomTask: () => void;
}

export function TherapistAssignmentsSection({
  assignments,
  onAssignExercise,
  onCustomTask,
}: TherapistAssignmentsSectionProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>Ödevler</Text>
      <Text style={styles.sectionSub}>Egzersiz ve özel görev ata</Text>

      <View style={styles.ctaRow}>
        <Pressable onPress={onAssignExercise} style={styles.primaryCta}>
          <Ionicons name="add-circle" size={20} color="#fff" />
          <Text style={styles.primaryCtaText}>Egzersiz ata</Text>
        </Pressable>
        <Pressable onPress={onCustomTask} style={styles.secondaryCta}>
          <Ionicons name="create" size={18} color="#334155" />
          <Text style={styles.secondaryCtaText}>Özel görev</Text>
        </Pressable>
      </View>

      {assignments.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Henüz ödev yok</Text>
        </View>
      ) : (
        assignments.map((a) => {
          const row = a as Record<string, unknown>;
          const note = (row.assignment_note as string) || 'Egzersiz ödevi';
          const phoneme = row.target_phoneme as string | undefined;
          const game = row.target_game as string | undefined;
          return (
            <View key={a.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{note}</Text>
                <View style={[styles.statusPill, a.completed ? styles.donePill : styles.pendingPill]}>
                  <Text style={[styles.statusText, a.completed ? styles.doneText : styles.pendingText]}>
                    {a.completed ? 'Tamamlandı' : 'Bekliyor'}
                  </Text>
                </View>
              </View>
              {(phoneme || game) && (
                <Text style={styles.cardMeta}>
                  {phoneme ? `Odak: ${phoneme}` : ''}
                  {phoneme && game ? ' · ' : ''}
                  {game ? `Oyun: ${getGame(game as GameId).title}` : ''}
                </Text>
              )}
              {a.due_date && (
                <Text style={styles.dueDate}>
                  Son tarih {new Date(a.due_date).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' })}
                </Text>
              )}
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  sectionSub: { fontSize: 12, color: '#64748B', marginTop: 2, marginBottom: 12 },
  ctaRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  primaryCta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 14,
  },
  primaryCtaText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  secondaryCta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secondaryCtaText: { color: '#334155', fontWeight: '700', fontSize: 14 },
  empty: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyText: { color: '#94A3B8', fontSize: 13 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  cardTitle: { flex: 1, fontSize: 14, fontWeight: '700', color: '#0F172A' },
  statusPill: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  donePill: { backgroundColor: '#DCFCE7' },
  pendingPill: { backgroundColor: '#FEF3C7' },
  statusText: { fontSize: 10, fontWeight: '800' },
  doneText: { color: '#059669' },
  pendingText: { color: '#D97706' },
  cardMeta: { fontSize: 11, color: '#64748B', marginTop: 6 },
  dueDate: { fontSize: 10, color: '#94A3B8', marginTop: 4 },
});
