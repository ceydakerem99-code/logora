import { useState } from 'react';
import { View, Text, Modal, Pressable, StyleSheet, ScrollView } from 'react-native';
import { REPORT_REASON_LABELS, type CommunityReportReason } from '@logora/shared/community';
import { COMMUNITY_THEME } from './theme';

interface ReportModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (reason: CommunityReportReason, details?: string) => void;
}

const REASONS = Object.keys(REPORT_REASON_LABELS) as CommunityReportReason[];

export function ReportModal({ visible, onClose, onSubmit }: ReportModalProps) {
  const [selected, setSelected] = useState<CommunityReportReason | null>(null);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>İçeriği Bildir</Text>
          <Text style={styles.subtitle}>Güvenli topluluk için teşekkürler</Text>

          <ScrollView style={styles.list}>
            {REASONS.map((r) => (
              <Pressable
                key={r}
                onPress={() => setSelected(r)}
                style={[styles.reason, selected === r && styles.reasonActive]}
              >
                <Text style={[styles.reasonText, selected === r && styles.reasonTextActive]}>
                  {REPORT_REASON_LABELS[r]}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.actions}>
            <Pressable onPress={onClose} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>İptal</Text>
            </Pressable>
            <Pressable
              onPress={() => selected && onSubmit(selected)}
              disabled={!selected}
              style={[styles.submitBtn, !selected && styles.submitDisabled]}
            >
              <Text style={styles.submitText}>Gönder</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '70%' },
  title: { fontSize: 20, fontWeight: '800', color: COMMUNITY_THEME.text },
  subtitle: { fontSize: 13, color: COMMUNITY_THEME.textMuted, marginTop: 4, marginBottom: 16 },
  list: { maxHeight: 280 },
  reason: { padding: 14, borderRadius: 12, borderWidth: 1, borderColor: COMMUNITY_THEME.border, marginBottom: 8 },
  reasonActive: { borderColor: COMMUNITY_THEME.primary, backgroundColor: COMMUNITY_THEME.primaryLight },
  reasonText: { fontWeight: '600', color: COMMUNITY_THEME.textSecondary },
  reasonTextActive: { color: COMMUNITY_THEME.primary },
  actions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  cancelBtn: { flex: 1, padding: 14, alignItems: 'center' },
  cancelText: { fontWeight: '700', color: COMMUNITY_THEME.textMuted },
  submitBtn: { flex: 1, padding: 14, backgroundColor: COMMUNITY_THEME.primary, borderRadius: 14, alignItems: 'center' },
  submitDisabled: { opacity: 0.5 },
  submitText: { fontWeight: '700', color: '#fff' },
});
