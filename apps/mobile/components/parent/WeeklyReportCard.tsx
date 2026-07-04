import { View, Text, Pressable, StyleSheet, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { WeeklyReportData } from '../../lib/parent/types';
import { formatWeeklyReportText } from '../../lib/parent/weeklyReport';
import { COLORS } from '@logora/shared/constants';

interface WeeklyReportCardProps {
  report: WeeklyReportData;
  onExport?: () => void;
}

export function WeeklyReportCard({ report, onExport }: WeeklyReportCardProps) {
  const handleExport = async () => {
    const text = formatWeeklyReportText(report);
    try {
      await Share.share({ message: text, title: `Logora Haftalık Rapor — ${report.childName}` });
      onExport?.();
    } catch {
      /* cancelled */
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Haftalık Rapor</Text>
          <Text style={styles.period}>{report.weekLabel}</Text>
        </View>
        <View style={[styles.scoreCircle, { borderColor: report.overallScore >= 70 ? COLORS.success : COLORS.secondary }]}>
          <Text style={styles.scoreVal}>%{report.overallScore}</Text>
        </View>
      </View>

      <View style={styles.grid}>
        <View style={styles.gridItem}>
          <Text style={styles.gridVal}>{report.sessionsCompleted}</Text>
          <Text style={styles.gridLabel}>Seans</Text>
        </View>
        <View style={styles.gridItem}>
          <Text style={styles.gridVal}>%{report.speechConsistency}</Text>
          <Text style={styles.gridLabel}>Tutarlılık</Text>
        </View>
        <View style={styles.gridItem}>
          <Text style={styles.gridVal}>{report.streakDays}🔥</Text>
          <Text style={styles.gridLabel}>Seri</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Güçlü gelişim</Text>
      {report.strongestImprovements.slice(0, 2).map((s, i) => (
        <Text key={i} style={styles.bullet}>✓ {s}</Text>
      ))}

      <Text style={styles.sectionTitle}>Çalışılacak alanlar</Text>
      {report.problemAreas.slice(0, 2).map((s, i) => (
        <Text key={i} style={styles.bulletWarn}>→ {s}</Text>
      ))}

      <Pressable onPress={handleExport} style={styles.exportBtn}>
        <Ionicons name="share-outline" size={18} color="#fff" />
        <Text style={styles.exportText}>Raporu Paylaş</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  period: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  scoreCircle: { width: 56, height: 56, borderRadius: 28, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  scoreVal: { fontSize: 14, fontWeight: '800', color: '#374151' },
  grid: { flexDirection: 'row', marginBottom: 16 },
  gridItem: { flex: 1, alignItems: 'center', backgroundColor: '#F9FAFB', borderRadius: 12, padding: 10, marginHorizontal: 4 },
  gridVal: { fontSize: 16, fontWeight: '800', color: '#374151' },
  gridLabel: { fontSize: 10, color: '#9CA3AF', marginTop: 2 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: '#374151', marginTop: 8, marginBottom: 4 },
  bullet: { fontSize: 12, color: COLORS.success, marginBottom: 2 },
  bulletWarn: { fontSize: 12, color: COLORS.secondary, marginBottom: 2 },
  exportBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 12, marginTop: 16 },
  exportText: { color: '#fff', fontWeight: '700', fontSize: 14, marginLeft: 8 },
});
