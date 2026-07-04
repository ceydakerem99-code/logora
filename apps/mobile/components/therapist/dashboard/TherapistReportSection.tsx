import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TherapistReportSectionProps {
  onGenerateWeekly: () => void;
  onGenerateMonthly: () => void;
  loading?: boolean;
}

export function TherapistReportSection({
  onGenerateWeekly,
  onGenerateMonthly,
  loading,
}: TherapistReportSectionProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>Klinik rapor</Text>
      <Text style={styles.sectionSub}>PDF'e hazır özet oluştur ve paylaş</Text>

      <Pressable
        onPress={onGenerateWeekly}
        disabled={loading}
        style={[styles.reportBtn, loading && styles.reportBtnDisabled]}
      >
        <View style={styles.iconCircle}>
          <Ionicons name="document-text" size={22} color="#2563EB" />
        </View>
        <View style={styles.reportMeta}>
          <Text style={styles.reportTitle}>Haftalık rapor oluştur</Text>
          <Text style={styles.reportSub}>Son 7 gün · telaffuz, akıcılık, notlar</Text>
        </View>
        <Ionicons name="share-outline" size={20} color="#64748B" />
      </Pressable>

      <Pressable
        onPress={onGenerateMonthly}
        disabled={loading}
        style={[styles.reportBtnSecondary, loading && styles.reportBtnDisabled]}
      >
        <Ionicons name="calendar-outline" size={18} color="#334155" />
        <Text style={styles.reportSecondaryText}>Aylık rapor oluştur</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 24, marginBottom: 32 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  sectionSub: { fontSize: 12, color: '#64748B', marginTop: 2, marginBottom: 12 },
  reportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    gap: 12,
  },
  reportBtnSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    paddingVertical: 14,
  },
  reportBtnDisabled: { opacity: 0.6 },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportMeta: { flex: 1 },
  reportTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  reportSub: { fontSize: 11, color: '#64748B', marginTop: 2 },
  reportSecondaryText: { fontSize: 14, fontWeight: '700', color: '#334155' },
});
