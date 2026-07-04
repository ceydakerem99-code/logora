import { View, Text, StyleSheet } from 'react-native';
import type { ChildAnalytics } from '@logora/shared/analytics';
import { SimpleLineChart, SimpleBarChart, MetricCard } from '../ProgressCharts';
import { InsightsCard } from '../InsightsCard';
import { filterChartByPeriod, type ChartPeriod } from './therapistChildDashboardUtils';

interface TherapistAnalyticsSectionProps {
  analytics: ChildAnalytics;
  chartPeriod: ChartPeriod;
}

export function TherapistAnalyticsSection({ analytics, chartPeriod }: TherapistAnalyticsSectionProps) {
  const { speechPerformance, consistency } = analytics;
  const pronunciation = filterChartByPeriod(speechPerformance.pronunciationHistory, chartPeriod);
  const fluency = filterChartByPeriod(speechPerformance.fluencyHistory, chartPeriod);
  const retries = filterChartByPeriod(speechPerformance.retryPatterns, chartPeriod);

  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>Analitik</Text>

      <View style={styles.metricsRow}>
        <MetricCard
          label="Telaffuz"
          value={`${speechPerformance.currentPronunciation}%`}
          color="#2563EB"
        />
        <MetricCard
          label="Akıcılık"
          value={`${speechPerformance.currentFluency}%`}
          color="#0891B2"
        />
        <MetricCard
          label="Haftalık seans"
          value={consistency.sessionsThisWeek}
          color="#059669"
        />
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Telaffuz geçmişi</Text>
        <SimpleLineChart
          data={pronunciation}
          label=""
          color="#2563EB"
          height={130}
        />
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Akıcılık trendleri</Text>
        <SimpleLineChart
          data={fluency}
          label=""
          color="#0891B2"
          height={130}
        />
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Tekrar sayısı</Text>
        <SimpleBarChart
          data={retries}
          label=""
          color="#6366F1"
          height={110}
        />
      </View>

      <View style={styles.insightsWrap}>
        <InsightsCard insights={analytics.insights} locale="tr" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginBottom: 12 },
  metricsRow: { flexDirection: 'row', marginBottom: 4, marginHorizontal: -4 },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chartTitle: { fontSize: 13, fontWeight: '800', color: '#334155', marginBottom: 8 },
  insightsWrap: { marginTop: 10 },
});
