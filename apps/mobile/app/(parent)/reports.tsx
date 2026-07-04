import { useEffect, useMemo } from 'react';
import { View, Text, ScrollView, SafeAreaView } from 'react-native';
import { useChildStore } from '../../stores/childStore';
import { useAuthStore } from '../../stores/authStore';
import { useTherapyProgressStore } from '../../stores/therapyProgressStore';
import { useRewardStore } from '../../stores/rewardStore';
import { useParentTherapistStore } from '../../stores/parentTherapistStore';
import { useKidsProgressStore } from '../../stores/kidsProgressStore';
import { getAgeGroup } from '../../lib/kids/ageConfig';
import { generateWeeklyReport } from '../../lib/parent/weeklyReport';
import { WeeklyReportCard } from '../../components/parent/WeeklyReportCard';
import { COLORS } from '@logora/shared/constants';

export default function ParentReports() {
  const { activeChild } = useChildStore();
  const { profile } = useAuthStore();
  const { loadForChild, getReport } = useTherapyProgressStore();
  const { loadForChild: loadRewards, getParentSummary } = useRewardStore();
  const { notes, fetchNotesForChild } = useParentTherapistStore();
  const { completedWorlds } = useKidsProgressStore();

  useEffect(() => {
    if (activeChild) {
      loadForChild(activeChild.id);
      loadRewards(activeChild.id);
      fetchNotesForChild(activeChild.id, profile?.id ?? activeChild.parent_id);
    }
  }, [activeChild?.id]);

  const childName = activeChild?.full_name || 'Çocuk';

  const weeklyReport = useMemo(() => {
    if (!activeChild) return null;
    const therapyReport = getReport(getAgeGroup(activeChild.age));
    const rewardSummary = getParentSummary();
    return generateWeeklyReport({
      childId: activeChild.id,
      childName: activeChild.full_name,
      therapyReport,
      sessionsThisWeek: therapyReport.sessionsCompleted,
      streakDays: rewardSummary.streak,
      worldsCompleted: completedWorlds.length,
      rewardsEarned: rewardSummary.badges,
      therapistNotes: notes.slice(0, 3).map((n) => n.content),
    });
  }, [activeChild, notes, completedWorlds.length]);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white px-6 pt-4 pb-4 border-b border-gray-100">
        <Text className="text-2xl font-bold text-gray-900">Raporlar</Text>
        <Text className="text-gray-400 text-sm">{childName} için haftalık terapi raporu</Text>
      </View>

      <ScrollView className="flex-1 px-6 pt-4" showsVerticalScrollIndicator={false}>
        {weeklyReport ? (
          <>
            <View className="bg-white rounded-2xl p-5 border border-gray-100 mb-4">
              <Text className="font-bold text-gray-900 mb-3">Genel Özet</Text>
              <View className="flex-row">
                <View className="flex-1 items-center">
                  <Text className="font-extrabold text-2xl" style={{ color: COLORS.primary }}>%{weeklyReport.overallScore}</Text>
                  <Text className="text-gray-400 text-xs mt-1">Genel Skor</Text>
                </View>
                <View className="w-px bg-gray-100" />
                <View className="flex-1 items-center">
                  <Text className="text-green-500 font-extrabold text-2xl">{weeklyReport.sessionsCompleted}</Text>
                  <Text className="text-gray-400 text-xs mt-1">Seans</Text>
                </View>
                <View className="w-px bg-gray-100" />
                <View className="flex-1 items-center">
                  <Text className="font-extrabold text-2xl" style={{ color: weeklyReport.scoreChange >= 0 ? COLORS.success : COLORS.error }}>
                    {weeklyReport.scoreChange >= 0 ? '+' : ''}{weeklyReport.scoreChange}%
                  </Text>
                  <Text className="text-gray-400 text-xs mt-1">Değişim</Text>
                </View>
              </View>
            </View>

            <WeeklyReportCard report={weeklyReport} />
          </>
        ) : (
          <View className="items-center py-16">
            <Text className="text-gray-400">Rapor oluşturmak için çocuk profili seçin</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
