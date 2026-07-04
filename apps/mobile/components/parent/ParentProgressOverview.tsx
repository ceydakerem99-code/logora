import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '@logora/shared/constants';
import type { TherapyReport } from '../../lib/kids/therapy/types';

interface ParentProgressOverviewProps {
  therapyReport: TherapyReport;
  sessionsToday: number;
  streak: number;
  worldsCompleted: number;
  coinsEarned: number;
}

function MiniBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.barWrap}>
      <View style={styles.barHeader}>
        <Text style={styles.barLabel}>{label}</Text>
        <Text style={styles.barVal}>{value}%</Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${Math.min(value, 100)}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export function ParentProgressOverview({
  therapyReport,
  sessionsToday,
  streak,
  worldsCompleted,
  coinsEarned,
}: ParentProgressOverviewProps) {
  const weekData = therapyReport.weeklyScores;
  const maxWeek = Math.max(...weekData, 1);

  return (
    <View style={styles.wrap}>
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{sessionsToday}</Text>
          <Text style={styles.statLabel}>Bugünkü seans</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{streak}🔥</Text>
          <Text style={styles.statLabel}>Seri</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{worldsCompleted}</Text>
          <Text style={styles.statLabel}>Dünya</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{coinsEarned}</Text>
          <Text style={styles.statLabel}>Jeton</Text>
        </View>
      </View>

      <MiniBar label="Telaffuz" value={therapyReport.overallScore} color={COLORS.primary} />
      <MiniBar label="Akıcılık trendi" value={therapyReport.fluencyTrend.at(-1) ?? 0} color={COLORS.secondary} />

      <Text style={styles.chartTitle}>Haftalık skor</Text>
      <View style={styles.chart}>
        {weekData.map((v, i) => (
          <View key={i} style={styles.chartCol}>
            <View style={[styles.chartBar, { height: Math.max(4, (v / maxWeek) * 48), opacity: v > 0 ? 1 : 0.3 }]} />
            <Text style={styles.chartLabel}>{['P', 'S', 'Ç', 'P', 'C', 'C', 'P'][i]}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 4 },
  statsRow: { flexDirection: 'row', marginBottom: 12 },
  stat: { flex: 1, alignItems: 'center', backgroundColor: '#F9FAFB', borderRadius: 12, padding: 10, marginHorizontal: 3 },
  statVal: { fontSize: 16, fontWeight: '800', color: '#374151' },
  statLabel: { fontSize: 9, color: '#9CA3AF', marginTop: 2, textAlign: 'center' },
  barWrap: { marginBottom: 10 },
  barHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  barLabel: { fontSize: 12, color: '#374151', fontWeight: '600' },
  barVal: { fontSize: 12, fontWeight: '700', color: '#374151' },
  barBg: { height: 8, backgroundColor: '#F3F4F6', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  chartTitle: { fontSize: 12, fontWeight: '700', color: '#374151', marginTop: 8, marginBottom: 8 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 56, justifyContent: 'space-between' },
  chartCol: { flex: 1, alignItems: 'center' },
  chartBar: { width: '70%', backgroundColor: COLORS.primary, borderRadius: 4 },
  chartLabel: { fontSize: 9, color: '#9CA3AF', marginTop: 4 },
});
