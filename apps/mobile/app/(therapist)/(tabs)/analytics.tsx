import { useEffect } from 'react';
import { View, Text, ScrollView, SafeAreaView, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../../../stores/authStore';
import { useTherapistAnalyticsStore } from '../../../stores/therapistAnalyticsStore';
import { SimpleLineChart, SimpleBarChart, MetricCard, TherapistAlertsPanel } from '../../../components/therapist';
import { COLORS } from '@logora/shared/constants';

export default function AnalyticsDashboardScreen() {
  const { profile } = useAuthStore();
  const { patients, alerts, fetchAllPatients, fetchAlerts, markAlertRead, isLoading } = useTherapistAnalyticsStore();

  useEffect(() => {
    if (profile?.id) {
      fetchAllPatients(profile.id);
      fetchAlerts(profile.id);
    }
  }, [profile?.id]);

  const avgScore = patients.length
    ? Math.round(patients.reduce((s, p) => s + p.overallScore, 0) / patients.length)
    : 0;
  const activeCount = patients.filter((p) => p.streakStatus === 'active').length;
  const totalSessions = patients.reduce((s, p) => s + p.sessionsThisWeek, 0);

  const scoreTrend = patients.slice(0, 7).map((p, i) => ({
    label: p.childName.slice(0, 3),
    value: p.overallScore,
  }));

  const sessionTrend = patients.slice(0, 7).map((p) => ({
    label: p.childName.slice(0, 3),
    value: p.sessionsThisWeek,
  }));

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="bg-white px-6 pt-4 pb-5 border-b border-gray-100">
          <Text className="text-primary font-extrabold text-2xl tracking-widest">LOGORA</Text>
          <Text className="text-gray-900 font-bold text-xl mt-1">Klinik Analitik</Text>
          <Text className="text-gray-400 text-xs mt-1">Tüm danışanlar · Veri odaklı panel</Text>
        </View>

        <View className="flex-row px-4 mt-4">
          <MetricCard label="Ort. Skor" value={`%${avgScore}`} />
          <MetricCard label="Aktif Danışan" value={activeCount} color={COLORS.success} />
          <MetricCard label="Haftalık Seans" value={totalSessions} color="#3B82F6" />
        </View>

        <View className="px-6 mt-4">
          <View className="bg-white rounded-2xl p-5 border border-gray-100 mb-4">
            <SimpleLineChart data={scoreTrend.length > 0 ? scoreTrend : [{ label: '-', value: 0 }]} label="Danışan Performans Dağılımı" />
          </View>
          <View className="bg-white rounded-2xl p-5 border border-gray-100 mb-4">
            <SimpleBarChart data={sessionTrend.length > 0 ? sessionTrend : [{ label: '-', value: 0 }]} label="Haftalık Seans Dağılımı" color="#10B981" />
          </View>
          <TherapistAlertsPanel alerts={alerts} onMarkRead={markAlertRead} />
        </View>
        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
