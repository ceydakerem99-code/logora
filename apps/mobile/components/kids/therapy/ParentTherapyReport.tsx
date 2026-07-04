import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '@logora/shared/constants';
import { useTherapyProgressStore } from '../../../stores/therapyProgressStore';
import { getAgeGroup } from '../../../lib/kids/ageConfig';
import { DISORDER_LABELS } from '../../../lib/kids/therapy/pathways';

interface ParentTherapyReportProps {
  childId: string;
  childAge: number;
}

function ProgressBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.barWrap}>
      <View style={styles.barHeader}>
        <Text style={styles.barLabel}>{label}</Text>
        <Text style={styles.barValue}>%{value}</Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${Math.min(value, 100)}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export function ParentTherapyReport({ childId, childAge }: ParentTherapyReportProps) {
  const { loadForChild, getReport, profile } = useTherapyProgressStore();
  const ageGroup = getAgeGroup(childAge);

  useEffect(() => {
    loadForChild(childId);
  }, [childId]);

  const report = getReport(ageGroup);
  const levelProgress = Math.round((report.currentLevel / report.maxLevel) * 100);

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.disorder}>{DISORDER_LABELS[profile.disorder]}</Text>
        <Text style={styles.stage}>{report.pathwayStageLabel} · Seviye {report.currentLevel}/{report.maxLevel}</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statVal}>%{report.overallScore || 0}</Text>
          <Text style={styles.statLabel}>Ort. Skor</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{report.sessionsCompleted}</Text>
          <Text style={styles.statLabel}>Seans</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{report.retryPattern.toFixed(1)}</Text>
          <Text style={styles.statLabel}>Ort. Tekrar</Text>
        </View>
      </View>

      <ProgressBar label="Terapi İlerlemesi" value={levelProgress} color={COLORS.primary} />

      {report.strongestPhonemes.map((p) => (
        <ProgressBar key={`s-${p.phoneme}`} label={`💪 ${p.phoneme.toUpperCase()} sesi`} value={p.accuracy} color={COLORS.success} />
      ))}

      {report.weakestPhonemes.map((p) => (
        <ProgressBar key={`w-${p.phoneme}`} label={`🎯 ${p.phoneme.toUpperCase()} sesi`} value={p.accuracy} color={COLORS.secondary} />
      ))}

      {report.fluencyTrend.length > 0 && (
        <View style={styles.trendBox}>
          <Text style={styles.trendTitle}>Akıcılık Trendi</Text>
          <View style={styles.trendRow}>
            {report.fluencyTrend.map((v, i) => (
              <View key={i} style={styles.trendBar}>
                <View style={[styles.trendFill, { height: Math.max(4, v * 0.6), backgroundColor: COLORS.primary }]} />
                <Text style={styles.trendVal}>{v}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <Text style={styles.hint}>
        Terapist görünümü: telaffuz, akıcılık, tekrar kalıpları ve fonem güçlü/zayıf alanları.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 8 },
  header: { marginBottom: 12 },
  disorder: { fontSize: 14, fontWeight: '700', color: '#374151' },
  stage: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  statsRow: { flexDirection: 'row', marginBottom: 12 },
  stat: { flex: 1, alignItems: 'center', backgroundColor: '#F0FDF4', borderRadius: 12, padding: 10, marginHorizontal: 4 },
  statVal: { fontSize: 18, fontWeight: '800', color: '#374151' },
  statLabel: { fontSize: 9, color: '#9CA3AF', marginTop: 2 },
  barWrap: { marginBottom: 10 },
  barHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  barLabel: { fontSize: 12, color: '#374151', fontWeight: '600' },
  barValue: { fontSize: 12, fontWeight: '700', color: '#374151' },
  barBg: { height: 8, backgroundColor: '#F3F4F6', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  trendBox: { backgroundColor: '#F5F3FF', borderRadius: 12, padding: 12, marginTop: 8 },
  trendTitle: { fontSize: 12, fontWeight: '700', color: '#374151', marginBottom: 8 },
  trendRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 60 },
  trendBar: { flex: 1, alignItems: 'center', marginHorizontal: 2 },
  trendFill: { width: '80%', borderRadius: 4, minHeight: 4 },
  trendVal: { fontSize: 9, color: '#9CA3AF', marginTop: 4 },
  hint: { fontSize: 10, color: '#9CA3AF', marginTop: 10, fontStyle: 'italic' },
});
