import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { ChildAnalytics } from '@logora/shared/analytics';
import { getInitials, getWorldByOrder } from './therapistChildDashboardUtils';

interface TherapistPatientOverviewCardProps {
  analytics: ChildAnalytics;
}

export function TherapistPatientOverviewCard({ analytics }: TherapistPatientOverviewCardProps) {
  const world = getWorldByOrder(analytics.currentWorld);
  const scoreColor =
    analytics.speechPerformance.currentPronunciation >= 80 ? '#059669' :
    analytics.speechPerformance.currentPronunciation >= 60 ? '#D97706' : '#DC2626';

  return (
    <LinearGradient colors={['#FFFFFF', '#F8FAFC']} style={styles.card}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.initials}>{getInitials(analytics.childName)}</Text>
        </View>
        <View style={styles.meta}>
          <Text style={styles.name}>{analytics.childName}</Text>
          <Text style={styles.sub}>
            {analytics.age} yaş · {analytics.disorderLabel}
          </Text>
        </View>
        <View style={[styles.scoreBadge, { backgroundColor: scoreColor + '18' }]}>
          <Text style={[styles.scoreText, { color: scoreColor }]}>
            {analytics.speechPerformance.currentPronunciation}%
          </Text>
        </View>
      </View>

      <View style={styles.worldRow}>
        <View style={styles.worldBlock}>
          <Text style={styles.label}>Mevcut dünya</Text>
          <View style={styles.worldLine}>
            <Text style={styles.worldEmoji}>{world.emoji}</Text>
            <Text style={styles.worldName}>{world.title}</Text>
          </View>
        </View>
        <View style={styles.levelBlock}>
          <Text style={styles.label}>Mevcut seviye</Text>
          <Text style={styles.levelValue}>{analytics.currentLevel}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <MiniStat label="Seanslar" value={`${analytics.overallProgress.totalSessions}`} />
        <MiniStat label="Seri" value={`${analytics.streakDays}g`} />
        <MiniStat label="Katılım" value={`${analytics.engagementScore}%`} />
      </View>
    </LinearGradient>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  initials: { fontSize: 18, fontWeight: '800', color: '#2563EB' },
  meta: { flex: 1 },
  name: { fontSize: 20, fontWeight: '900', color: '#0F172A' },
  sub: { fontSize: 12, fontWeight: '600', color: '#64748B', marginTop: 2 },
  scoreBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  scoreText: { fontSize: 16, fontWeight: '900' },
  worldRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  worldBlock: { flex: 1 },
  levelBlock: { alignItems: 'flex-end' },
  label: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  worldLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  worldEmoji: { fontSize: 20 },
  worldName: { fontSize: 15, fontWeight: '800', color: '#1E293B' },
  levelValue: { fontSize: 28, fontWeight: '900', color: '#2563EB', marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 8 },
  stat: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  statValue: { fontSize: 16, fontWeight: '900', color: '#0F172A' },
  statLabel: { fontSize: 10, fontWeight: '700', color: '#94A3B8', marginTop: 2 },
});
