import { useEffect, useState } from 'react';
import { View, Text, ScrollView, SafeAreaView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useChildStore } from '../../stores/childStore';
import { useTherapyProgressStore } from '../../stores/therapyProgressStore';
import { COLORS } from '@logora/shared/constants';
import { getAgeGroup } from '../../lib/kids/ageConfig';
import { ParentTherapyReport } from '../../components/kids/therapy/ParentTherapyReport';

function ScoreRing({ score, size = 100 }: { score: number; size?: number }) {
  const color = score >= 80 ? COLORS.success : score >= 60 ? COLORS.secondary : COLORS.error;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 6, borderColor: '#F3F4F6' }} />
      <Text style={{ fontWeight: '800', fontSize: 24, color }}>%{score}</Text>
    </View>
  );
}

function BarChart({ data, labels }: { data: number[]; labels: string[] }) {
  const maxVal = Math.max(...data, 1);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 128, paddingHorizontal: 8 }}>
      {labels.map((label, i) => {
        const heightPct = data[i] > 0 ? (data[i] / maxVal) * 100 : 0;
        return (
          <View key={label} style={{ alignItems: 'center', flex: 1, marginHorizontal: 4 }}>
            <Text style={{ color: '#6B7280', fontSize: 11, fontWeight: '500', marginBottom: 4 }}>
              {data[i] > 0 ? data[i] : ''}
            </Text>
            <View style={{ width: '100%', borderRadius: 8, height: Math.max(heightPct * 1.1, 4), backgroundColor: data[i] > 0 ? COLORS.primary : '#E5E7EB', opacity: data[i] > 0 ? 0.5 + (data[i] / maxVal) * 0.5 : 0.3 }} />
            <Text style={{ fontSize: 11, color: '#9CA3AF', marginTop: 8, fontWeight: '500' }}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

export default function ParentAnalytics() {
  const { activeChild } = useChildStore();
  const { loadForChild, getReport } = useTherapyProgressStore();
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');

  const childName = activeChild?.full_name || 'Çocuk';
  const ageGroup = getAgeGroup(activeChild?.age ?? 7);
  const weekDays = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

  useEffect(() => {
    if (activeChild?.id) loadForChild(activeChild.id);
  }, [activeChild?.id]);

  const report = activeChild ? getReport(ageGroup) : null;
  const weekScores = report?.weeklyScores ?? [0, 0, 0, 0, 0, 0, 0];
  const successfulSessions = report?.sessionsCompleted ?? 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <View style={{ backgroundColor: '#fff', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' }}>
        <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#111827' }}>{childName}'in İlerlemesi</Text>
        {report && (
          <Text style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
            {report.disorderLabel} · {report.pathwayStageLabel} · Seviye {report.currentLevel}
          </Text>
        )}
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', paddingHorizontal: 16, marginTop: 16, marginBottom: 16 }}>
          <View style={{ flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 16, marginHorizontal: 6, alignItems: 'center', borderWidth: 1, borderColor: '#F3F4F6' }}>
            <Ionicons name="checkmark-done" size={18} color={COLORS.success} />
            <Text style={{ fontWeight: 'bold', fontSize: 16, marginTop: 8 }}>{successfulSessions}</Text>
            <Text style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center' }}>Terapi Seansı</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 16, marginHorizontal: 6, alignItems: 'center', borderWidth: 1, borderColor: '#F3F4F6' }}>
            <Ionicons name="star" size={18} color={COLORS.secondary} />
            <Text style={{ fontWeight: 'bold', fontSize: 16, marginTop: 8 }}>%{report?.advancementRate ?? 0}</Text>
            <Text style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center' }}>İlerleme Oranı</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 16, marginHorizontal: 6, alignItems: 'center', borderWidth: 1, borderColor: '#F3F4F6' }}>
            <Ionicons name="time" size={18} color={COLORS.primary} />
            <Text style={{ fontWeight: 'bold', fontSize: 16, marginTop: 8 }}>{report?.retryPattern.toFixed(1) ?? '0'}</Text>
            <Text style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center' }}>Ort. Tekrar</Text>
          </View>
        </View>

        <View style={{ marginHorizontal: 24, backgroundColor: '#fff', borderRadius: 16, padding: 24, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 16, alignItems: 'center' }}>
          <Text style={{ color: '#6B7280', fontSize: 13, marginBottom: 16 }}>Genel Terapi Skoru</Text>
          <ScoreRing score={report?.overallScore ?? 0} size={120} />
        </View>

        <View style={{ marginHorizontal: 24, marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: 12, padding: 4 }}>
            <Pressable onPress={() => setPeriod('weekly')} style={{ flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center', backgroundColor: period === 'weekly' ? '#fff' : 'transparent' }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: period === 'weekly' ? COLORS.primary : '#9CA3AF' }}>Haftalık</Text>
            </Pressable>
            <Pressable onPress={() => setPeriod('monthly')} style={{ flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center', backgroundColor: period === 'monthly' ? '#fff' : 'transparent' }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: period === 'monthly' ? COLORS.primary : '#9CA3AF' }}>Aylık</Text>
            </Pressable>
          </View>
        </View>

        <View style={{ marginHorizontal: 24, backgroundColor: '#fff', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 16 }}>
          <Text style={{ fontWeight: 'bold', color: '#111827', marginBottom: 16 }}>Haftalık Skor Trendi</Text>
          <BarChart data={weekScores} labels={weekDays} />
        </View>

        {activeChild && (
          <View style={{ marginHorizontal: 24, backgroundColor: '#fff', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 24 }}>
            <Text style={{ fontWeight: 'bold', color: '#111827', marginBottom: 12 }}>Klinik Terapi Raporu</Text>
            <ParentTherapyReport childId={activeChild.id} childAge={activeChild.age} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
