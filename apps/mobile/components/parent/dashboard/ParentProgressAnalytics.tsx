import { View, Text, StyleSheet } from 'react-native';
import type { TherapyReport } from '../../../lib/kids/therapy/types';

interface ParentProgressAnalyticsProps {
  report: TherapyReport;
}

function AnalyticsCard({
  title,
  value,
  subtitle,
  accent,
  emoji,
}: {
  title: string;
  value: string;
  subtitle?: string;
  accent: string;
  emoji: string;
}) {
  return (
    <View style={[styles.card, { borderLeftColor: accent }]}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={[styles.value, { color: accent }]}>{value}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

function SoundList({ title, items, type }: { title: string; items: { phoneme: string; accuracy: number }[]; type: 'weak' | 'strong' }) {
  const accent = type === 'strong' ? '#059669' : '#DC2626';
  return (
    <View style={[styles.soundCard, { borderColor: accent + '44' }]}>
      <Text style={styles.soundTitle}>{title}</Text>
      {items.length === 0 ? (
        <Text style={styles.soundEmpty}>Henüz yeterli veri yok</Text>
      ) : (
        items.slice(0, 4).map((item) => (
          <View key={item.phoneme} style={styles.soundRow}>
            <Text style={styles.phoneme}>{item.phoneme.toUpperCase()}</Text>
            <View style={styles.soundTrack}>
              <View style={[styles.soundFill, { width: `${item.accuracy}%`, backgroundColor: accent }]} />
            </View>
            <Text style={styles.soundPct}>{item.accuracy}%</Text>
          </View>
        ))
      )}
    </View>
  );
}

export function ParentProgressAnalytics({ report }: ParentProgressAnalyticsProps) {
  const fluency = report.fluencyTrend.at(-1) ?? 0;

  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>İlerleme analizi</Text>

      <View style={styles.grid}>
        <AnalyticsCard
          title="Telaffuz"
          value={`${report.overallScore}%`}
          subtitle="Genel doğruluk"
          accent="#EA580C"
          emoji="🎯"
        />
        <AnalyticsCard
          title="Akıcılık"
          value={`${fluency}%`}
          subtitle="Son trend"
          accent="#2563EB"
          emoji="💬"
        />
      </View>

      <SoundList title="Zayıf sesler" items={report.weakestPhonemes} type="weak" />
      <SoundList title="Güçlü sesler" items={report.strongestPhonemes} type="strong" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#44403C', marginBottom: 12 },
  grid: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F5F5F4',
    borderLeftWidth: 4,
  },
  emoji: { fontSize: 22, marginBottom: 6 },
  title: { fontSize: 12, fontWeight: '700', color: '#78716C' },
  value: { fontSize: 26, fontWeight: '900', marginTop: 4 },
  subtitle: { fontSize: 10, fontWeight: '600', color: '#A8A29E', marginTop: 4 },
  soundCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
  },
  soundTitle: { fontSize: 13, fontWeight: '800', color: '#44403C', marginBottom: 10 },
  soundEmpty: { fontSize: 12, color: '#A8A29E', fontStyle: 'italic' },
  soundRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  phoneme: { width: 28, fontSize: 14, fontWeight: '900', color: '#292524' },
  soundTrack: { flex: 1, height: 8, backgroundColor: '#F5F5F4', borderRadius: 4, overflow: 'hidden' },
  soundFill: { height: '100%', borderRadius: 4 },
  soundPct: { width: 36, fontSize: 11, fontWeight: '800', color: '#78716C', textAlign: 'right' },
});
