import { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, Share, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import { useTherapistStore } from '../../stores/therapistStore';
import { useTherapistAnalyticsStore } from '../../stores/therapistAnalyticsStore';
import { MetricCard, TherapistScreenHeader, DatePickerField, dateToIsoDate } from '../../components/therapist';
import { COLORS } from '@logora/shared/constants';
import { generateTherapistReport, formatReportAsText } from '@logora/shared/analytics';
import type { ReportType } from '@logora/shared/types/database';

export default function ReportsScreen() {
  const params = useLocalSearchParams<{ childId?: string; patientName?: string }>();
  const { profile } = useAuthStore();
  const { reports, fetchReports, createReport, patients, fetchPatients } = useTherapistStore();
  const { childAnalytics, fetchChildAnalytics } = useTherapistAnalyticsStore();
  const [generating, setGenerating] = useState(false);
  const [reportType, setReportType] = useState<ReportType>('weekly');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [periodStart, setPeriodStart] = useState<Date | null>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d;
  });
  const [periodEnd, setPeriodEnd] = useState<Date | null>(new Date());

  useEffect(() => {
    if (profile?.id) {
      fetchReports(profile.id);
      fetchPatients(profile.id);
    }
  }, [profile?.id]);

  useEffect(() => {
    if (!params.childId || patients.length === 0) return;
    const idx = patients.findIndex((p) => p.link.child_id === params.childId);
    if (idx >= 0) setSelectedIdx(idx);
  }, [params.childId, patients.length]);

  const linkedPatients = useMemo(
    () => patients.filter((p) => p.link.child_id),
    [patients],
  );

  const handleGenerate = async () => {
    if (!profile?.id) return;
    const linkedPatient = linkedPatients[selectedIdx];
    const childId = linkedPatient?.link.child_id;
    if (!childId) {
      Alert.alert('Bilgi', 'Rapor oluşturmak için çocuk profili bağlı bir danışan seçin.');
      return;
    }

    setGenerating(true);
    try {
      let analytics = childAnalytics[childId];
      if (!analytics) {
        analytics = await fetchChildAnalytics(
          profile.id,
          childId,
          linkedPatient?.child?.full_name ?? 'Danışan',
          linkedPatient?.child?.age ?? 7,
        );
      }

      const start = periodStart ?? new Date(Date.now() - 7 * 86400000);
      const end = periodEnd ?? new Date();

      const reportData = generateTherapistReport(analytics, reportType, start.toISOString(), end.toISOString());
      const text = formatReportAsText(reportData);

      await createReport({
        user_id: linkedPatient.link.patient_id,
        child_id: childId,
        therapist_id: profile.id,
        report_type: reportType,
        overall_score: reportData.overallScore,
        summary: reportData.summary,
        notes: reportData.notes,
        pdf_url: null,
        period_start: dateToIsoDate(start) ?? start.toISOString().slice(0, 10),
        period_end: dateToIsoDate(end) ?? end.toISOString().slice(0, 10),
      });

      await Share.share({ message: text, title: 'Logora Terapist Raporu' });
      await fetchReports(profile.id);
    } finally {
      setGenerating(false);
    }
  };

  const handleShareReport = async (reportId: string) => {
    const report = reports.find((r) => r.id === reportId);
    if (!report) return;
    await Share.share({
      message: `${report.summary}\n\nDönem: ${report.period_start} – ${report.period_end}\nSkor: %${report.overall_score ?? 0}`,
      title: 'Logora Raporu',
    });
  };

  const avgScore = reports.length
    ? Math.round(reports.reduce((s, r) => s + (r.overall_score ?? 0), 0) / reports.length)
    : 0;

  return (
    <View className="flex-1 bg-gray-50">
      <TherapistScreenHeader
        title="Raporlar"
        subtitle={params.patientName ?? 'PDF dışa aktarma ve paylaşım'}
        fallbackHref="/(therapist)/(tabs)/patients"
      />

      <View className="flex-row px-4 mt-4 mb-2">
        <MetricCard label="Kayıtlı Rapor" value={reports.length} />
        <MetricCard label="Ort. Skor" value={`%${avgScore}`} color={COLORS.primary} />
        <MetricCard label="Danışan" value={linkedPatients.length} color="#3B82F6" />
      </View>

      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        <Text className="text-gray-700 font-semibold text-sm mb-2">Danışan</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          {linkedPatients.map((p, i) => (
            <Pressable
              key={p.link.id}
              onPress={() => setSelectedIdx(i)}
              className={`mr-2 px-4 py-2 rounded-full border ${selectedIdx === i ? 'bg-primary border-primary' : 'bg-white border-gray-200'}`}
            >
              <Text className={`text-sm font-medium ${selectedIdx === i ? 'text-white' : 'text-gray-700'}`}>
                {p.child?.full_name ?? p.profile.full_name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text className="text-gray-700 font-semibold text-sm mb-2">Rapor Türü</Text>
        <View className="flex-row mb-4">
          {(['weekly', 'monthly', 'custom'] as ReportType[]).map((t) => (
            <Pressable
              key={t}
              onPress={() => setReportType(t)}
              className={`px-4 py-2 rounded-full mr-2 ${reportType === t ? 'bg-primary' : 'bg-white border border-gray-200'}`}
            >
              <Text className={`text-xs font-semibold ${reportType === t ? 'text-white' : 'text-gray-600'}`}>
                {t === 'weekly' ? 'Haftalık' : t === 'monthly' ? 'Aylık' : 'Özel'}
              </Text>
            </Pressable>
          ))}
        </View>

        <DatePickerField label="Dönem başlangıcı" value={periodStart} onChange={setPeriodStart} />
        <DatePickerField label="Dönem bitişi" value={periodEnd} onChange={setPeriodEnd} minimumDate={periodStart ?? undefined} />

        <Text className="text-gray-700 font-bold text-sm mb-3 mt-2">Geçmiş raporlar</Text>
        {reports.map((report) => (
          <View key={report.id} className="bg-white rounded-2xl p-4 mb-3 border border-gray-100">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-gray-900 font-semibold text-sm">
                {report.report_type === 'weekly' ? 'Haftalık' : report.report_type === 'monthly' ? 'Aylık' : 'Özel'} Rapor
              </Text>
              <Text className="text-primary font-bold text-sm">%{report.overall_score ?? 0}</Text>
            </View>
            <Text className="text-gray-500 text-xs mb-2">
              {report.period_start} – {report.period_end}
            </Text>
            <Text className="text-gray-600 text-sm" numberOfLines={3}>{report.summary}</Text>
            <Pressable onPress={() => handleShareReport(report.id)} className="mt-3 flex-row items-center">
              <Ionicons name="share-outline" size={16} color={COLORS.primary} />
              <Text className="text-primary text-xs font-semibold ml-1">Paylaş / Dışa Aktar</Text>
            </Pressable>
          </View>
        ))}
        {reports.length === 0 && (
          <Text className="text-gray-400 text-center py-8">Henüz rapor oluşturulmadı</Text>
        )}
      </ScrollView>

      <View className="px-6 pb-6 pt-3">
        <Pressable onPress={handleGenerate} disabled={generating} className="bg-primary rounded-2xl py-4 flex-row items-center justify-center">
          {generating ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="document-text" size={20} color="#fff" />
              <Text className="text-white font-bold text-base ml-2">Rapor Oluştur ve Paylaş</Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}
