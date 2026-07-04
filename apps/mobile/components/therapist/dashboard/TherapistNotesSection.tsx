import { useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, Modal, TextInput, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { TherapistNote } from '@logora/shared/types/database';
import { NOTE_TYPES } from './therapistChildDashboardUtils';

interface TherapistNotesSectionProps {
  notes: TherapistNote[];
  onAddNote: (content: string, noteType: string, visibleToParent?: boolean) => Promise<void>;
}

const NOTE_TEMPLATES = [
  { id: 'progress-good', label: 'İyi ilerleme', text: 'Danışan hedef fonemde istikrarlı ilerleme gösteriyor. Ev pratiğine devam önerilir.' },
  { id: 'attention', label: 'Dikkat gerekli', text: 'Son hafta pratik sıklığı düştü. Motivasyon ve kısa günlük seanslar önerilir.' },
  { id: 'parent', label: 'Ebeveyn görüşmesi', text: 'Ebeveynle kısa görüşme yapıldı. Ev ortamında modelleme ve pozitif pekiştirme vurgulandı.' },
];

export function TherapistNotesSection({ notes, onAddNote }: TherapistNotesSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteType, setNoteType] = useState<string>('progress');
  const [privateNote, setPrivateNote] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!noteText.trim()) return;
    setSaving(true);
    try {
      await onAddNote(noteText.trim(), noteType, !privateNote);
      setNoteText('');
      setNoteType('progress');
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.sectionTitle}>Terapist notları</Text>
          <Text style={styles.sectionSub}>Klinik gözlemleri yaz ve incele</Text>
        </View>
        <Pressable onPress={() => setModalOpen(true)} style={styles.addBtn}>
          <Ionicons name="create-outline" size={18} color="#2563EB" />
        </Pressable>
      </View>

      {notes.length === 0 ? (
        <Pressable onPress={() => setModalOpen(true)} style={styles.empty}>
          <Ionicons name="document-text-outline" size={28} color="#CBD5E1" />
          <Text style={styles.emptyText}>Henüz not yok — eklemek için dokun</Text>
        </Pressable>
      ) : (
        notes.map((note) => {
          const typeLabel = NOTE_TYPES.find((t) => t.id === note.note_type)?.label ?? 'Not';
          return (
            <View key={note.id} style={styles.noteCard}>
              <View style={styles.noteHeader}>
                <View style={styles.typePill}>
                  <Text style={styles.typeText}>{typeLabel}</Text>
                </View>
                <Text style={styles.dateText}>
                  {new Date(note.created_at).toLocaleString('tr-TR', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
              <Text style={styles.noteBody}>{note.content}</Text>
              {note.visible_to_parent && (
                <Text style={styles.visibleTag}>Ebeveyne görünür</Text>
              )}
            </View>
          );
        })
      )}

      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Terapist notu</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeRow}>
              {NOTE_TEMPLATES.map((tpl) => (
                <Pressable
                  key={tpl.id}
                  onPress={() => setNoteText(tpl.text)}
                  style={styles.typeChip}
                >
                  <Text style={styles.typeChipText}>{tpl.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeRow}>
              {NOTE_TYPES.map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => setNoteType(t.id)}
                  style={[styles.typeChip, noteType === t.id && styles.typeChipActive]}
                >
                  <Text style={[styles.typeChipText, noteType === t.id && styles.typeChipTextActive]}>
                    {t.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable onPress={() => setPrivateNote((v) => !v)} style={styles.privateRow}>
              <Ionicons name={privateNote ? 'lock-closed' : 'lock-open-outline'} size={16} color="#64748B" />
              <Text style={styles.privateText}>{privateNote ? 'Özel not (ebeveyne gizli)' : 'Ebeveyne görünür not'}</Text>
            </Pressable>
            <TextInput
              value={noteText}
              onChangeText={setNoteText}
              placeholder="Klinik notunuzu yazın..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              style={styles.input}
            />
            <View style={styles.actions}>
              <Pressable onPress={() => setModalOpen(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>İptal</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                disabled={saving || !noteText.trim()}
                style={[styles.saveBtn, (!noteText.trim() || saving) && styles.saveBtnDisabled]}
              >
                <Text style={styles.saveText}>{saving ? 'Kaydediliyor...' : 'Notu kaydet'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 24 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  sectionSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    padding: 24,
    alignItems: 'center',
  },
  emptyText: { fontSize: 13, color: '#94A3B8', marginTop: 8 },
  noteCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  noteHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  typePill: { backgroundColor: '#EFF6FF', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  typeText: { fontSize: 10, fontWeight: '700', color: '#2563EB' },
  dateText: { fontSize: 11, color: '#94A3B8' },
  noteBody: { fontSize: 14, color: '#334155', lineHeight: 20 },
  visibleTag: { fontSize: 10, color: '#64748B', marginTop: 8, fontStyle: 'italic' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 36,
  },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 14 },
  typeRow: { marginBottom: 12 },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
  },
  typeChipActive: { backgroundColor: '#EFF6FF' },
  typeChipText: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  typeChipTextActive: { color: '#2563EB' },
  input: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    minHeight: 120,
    fontSize: 14,
    color: '#0F172A',
  },
  actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelText: { fontWeight: '700', color: '#64748B' },
  saveBtn: {
    flex: 1,
    backgroundColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveText: { fontWeight: '700', color: '#fff' },
  privateRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  privateText: { fontSize: 12, color: '#64748B', fontWeight: '600' },
});
