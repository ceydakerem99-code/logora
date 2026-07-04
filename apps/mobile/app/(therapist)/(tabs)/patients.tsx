import { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, SafeAreaView,
  ActivityIndicator, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../../stores/authStore';
import { useTherapistStore } from '../../../stores/therapistStore';
import { useTherapistAnalyticsStore } from '../../../stores/therapistAnalyticsStore';
import { supabase } from '../../../lib/supabase';
import {
  PatientFilters, ageRangeFromFilter, TherapistAlertsPanel,
  TherapistPatientCard, TherapistInvitationPanel, AddPatientModal,
} from '../../../components/therapist';
import { matchesRiskFilter, type RiskFilter } from '../../../lib/therapist/risk';
import { COLORS } from '@logora/shared/constants';
import type { DisorderType } from '@logora/shared/types/database';
import type { ActivityFilter, PerformanceFilter, PatientListItem } from '@logora/shared/analytics';

function PatientCard({ patient, onPress }: { patient: PatientListItem; onPress: () => void }) {
  return <TherapistPatientCard patient={patient} onPress={onPress} />;
}

export default function PatientsScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const {
    addPatient, pendingPatients = [], fetchPendingPatients,
    acceptPatientLink, rejectPatientLink, connectByParentInviteCode,
    assignments = [], fetchAssignments, messages = [], fetchMessages,
  } = useTherapistStore();
  const {
    patients, isLoading, fetchAllPatients, filterPatients,
    alerts, fetchAlerts, markAlertRead, addDemoPatient,
  } = useTherapistAnalyticsStore();

  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTherapistInvite, setShowTherapistInvite] = useState(false);
  const [ageFilter, setAgeFilter] = useState<'all' | '3-5' | '6-8' | '9-12'>('all');
  const [disorderFilter, setDisorderFilter] = useState<DisorderType | 'all'>('all');
  const [performanceFilter, setPerformanceFilter] = useState<PerformanceFilter>('all');
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>('all');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('all');

  useEffect(() => {
    if (profile?.id) {
      fetchAllPatients(profile.id);
      fetchPendingPatients(profile.id);
      fetchAlerts(profile.id);
      fetchAssignments(profile.id);
      fetchMessages(profile.id);
      (async () => {
        const { data } = await supabase.from('therapists').select('specialization, license_number').eq('id', profile.id).maybeSingle();
        if (!data?.specialization || !data?.license_number) {
          router.replace('/(therapist)/onboarding');
        }
      })();
    }
  }, [profile?.id]);

  const ageRange = ageRangeFromFilter(ageFilter);
  const filtered = filterPatients({
    search,
    ageMin: ageRange.min,
    ageMax: ageRange.max,
    disorder: disorderFilter,
    performance: performanceFilter,
    activity: activityFilter,
  })
    .filter((p) => matchesRiskFilter(p, riskFilter))
    .sort((a, b) => {
      const order = { red: 0, yellow: 1, green: 2 };
      const ra = matchesRiskFilter(a, 'red') ? 'red' : matchesRiskFilter(a, 'yellow') ? 'yellow' : 'green';
      const rb = matchesRiskFilter(b, 'red') ? 'red' : matchesRiskFilter(b, 'yellow') ? 'yellow' : 'green';
      return order[ra] - order[rb];
    });

  const highRiskCount = patients.filter((p) => matchesRiskFilter(p, 'red')).length;
  const unreadAlerts = alerts.filter((a) => !a.read).length;
  const pendingTasks = assignments.filter((a) => a.status !== 'completed').length;
  const weeklySessions = patients.reduce((sum, p) => sum + p.sessionsThisWeek, 0);
  const recentCompletions = assignments.filter((a) => a.status === 'completed').slice(0, 3);

  const handleAddPatient = async (email: string) => {
    if (!profile?.id) return;
    await addPatient(profile.id, email);
    await fetchAllPatients(profile.id);
    await fetchPendingPatients(profile.id);
    Alert.alert('İstek Gönderildi', 'Ebeveyn onayı bekleniyor.');
  };

  const handleInviteConnect = async (code: string) => {
    if (!profile?.id) return;
    await connectByParentInviteCode(profile.id, code);
    await fetchPendingPatients(profile.id);
    Alert.alert('İstek Gönderildi', 'Ebeveyn onayı bekleniyor.');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="bg-white px-6 pt-4 pb-5 border-b border-gray-100">
          <View className="flex-row items-center justify-between">
            <Text className="text-primary font-extrabold text-2xl tracking-widest">LOGORA</Text>
            <Pressable
              onPress={() => router.push('/(therapist)/(tabs)/analytics')}
              className="w-10 h-10 bg-gray-50 rounded-full items-center justify-center"
            >
              <Ionicons name="bar-chart" size={22} color={COLORS.primary} />
            </Pressable>
          </View>
          <Text className="text-gray-900 font-bold text-xl mt-3">Klinik Panel</Text>
          <Text className="text-gray-400 text-xs mt-1">{filtered.length} danışan · Bugünkü özet</Text>
        </View>

        <View className="px-6 mt-4">
          <View className="flex-row items-center bg-white rounded-xl border border-gray-200 px-4 py-3">
            <Ionicons name="search" size={20} color={COLORS.textTertiary} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="İsim, bozukluk, not veya ebeveyn ara..."
              placeholderTextColor={COLORS.textTertiary}
              className="flex-1 ml-3 text-gray-900 text-base"
            />
          </View>
        </View>

        <View className="px-6 mt-3 flex-row flex-wrap gap-2">
          {(['all', 'red', 'yellow', 'green'] as RiskFilter[]).map((level) => (
            <Pressable
              key={level}
              onPress={() => setRiskFilter(level)}
              className={`rounded-full px-3 py-1.5 border ${riskFilter === level ? 'bg-primary border-primary' : 'bg-white border-gray-200'}`}
            >
              <Text className={`text-xs font-semibold ${riskFilter === level ? 'text-white' : 'text-gray-600'}`}>
                {level === 'all' ? 'Tümü' : level === 'red' ? 'Acil' : level === 'yellow' ? 'Dikkat' : 'İyi'}
              </Text>
            </Pressable>
          ))}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-6 mt-4">
          <View className="bg-white rounded-xl border border-gray-100 p-3 mr-2 min-w-[110px]">
            <Text className="text-gray-400 text-[10px]">Acil takip</Text>
            <Text className="text-red-500 font-bold text-lg">{highRiskCount}</Text>
          </View>
          <View className="bg-white rounded-xl border border-gray-100 p-3 mr-2 min-w-[110px]">
            <Text className="text-gray-400 text-[10px]">Bekleyen davet</Text>
            <Text className="text-amber-600 font-bold text-lg">{pendingPatients.length}</Text>
          </View>
          <View className="bg-white rounded-xl border border-gray-100 p-3 mr-2 min-w-[110px]">
            <Text className="text-gray-400 text-[10px]">Okunmamış uyarı</Text>
            <Text className="text-primary font-bold text-lg">{unreadAlerts}</Text>
          </View>
          <View className="bg-white rounded-xl border border-gray-100 p-3 mr-2 min-w-[110px]">
            <Text className="text-gray-400 text-[10px]">Haftalık seans</Text>
            <Text className="text-emerald-600 font-bold text-lg">{weeklySessions}</Text>
          </View>
          <View className="bg-white rounded-xl border border-gray-100 p-3 mr-2 min-w-[110px]">
            <Text className="text-gray-400 text-[10px]">Açık görev</Text>
            <Text className="text-indigo-600 font-bold text-lg">{pendingTasks}</Text>
          </View>
          <Pressable
            onPress={() => router.push('/(therapist)/communicate')}
            className="bg-white rounded-xl border border-gray-100 p-3 mr-2 min-w-[110px]"
          >
            <Text className="text-gray-400 text-[10px]">Mesajlar</Text>
            <Text className="text-violet-600 font-bold text-lg">{messages.length}</Text>
          </Pressable>
        </ScrollView>

        {recentCompletions.length > 0 && (
          <View className="px-6 mt-4">
            <Text className="text-gray-700 font-bold text-sm mb-2">Son tamamlanan görevler</Text>
            {recentCompletions.map((task) => (
              <View key={task.id} className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 mb-2">
                <Text className="text-gray-800 text-sm font-medium">{task.assignment_note?.split('\n')[0] ?? 'Görev'}</Text>
                <Text className="text-emerald-700 text-xs mt-1">Tamamlandı</Text>
              </View>
            ))}
          </View>
        )}

        <View className="px-6 mt-3">
          <PatientFilters
            ageFilter={ageFilter}
            disorderFilter={disorderFilter}
            performanceFilter={performanceFilter}
            activityFilter={activityFilter}
            onAgeChange={setAgeFilter}
            onDisorderChange={setDisorderFilter}
            onPerformanceChange={setPerformanceFilter}
            onActivityChange={setActivityFilter}
          />
        </View>

        {alerts.filter((a) => !a.read).length > 0 && (
          <View className="px-6 mb-2 mt-2">
            <TherapistAlertsPanel alerts={alerts} onMarkRead={markAlertRead} compact />
          </View>
        )}

        <View className="px-6 pb-4 mt-2">
          {isLoading ? (
            <ActivityIndicator size="large" color={COLORS.primary} className="py-12" />
          ) : filtered.length === 0 ? (
            <View className="items-center py-12">
              <Ionicons name="people-outline" size={48} color={COLORS.textTertiary} />
              <Text className="text-gray-400 text-base mt-3">Danışan bulunamadı</Text>
            </View>
          ) : (
            filtered.map((patient) => (
              <PatientCard
                key={patient.linkId}
                patient={patient}
                onPress={() =>
                  router.push({
                    pathname: '/(therapist)/patient-detail',
                    params: {
                      linkId: patient.linkId,
                      childId: patient.childId ?? '',
                      patientId: patient.patientId,
                      patientName: patient.childName,
                      age: String(patient.age),
                      disorder: patient.disorder,
                    },
                  })
                }
              />
            ))
          )}
        </View>
      </ScrollView>

      <View className="px-6 pb-6 pt-3 bg-gray-50">
        <Pressable
          onPress={() => {
            const patient = addDemoPatient();
            Alert.alert('Demo danışan eklendi', `${patient.childName} listeye eklendi. Veriler simülasyon amaçlıdır.`);
          }}
          className="bg-violet-50 border border-violet-200 rounded-2xl py-3 flex-row items-center justify-center mb-3"
        >
          <Ionicons name="flask" size={20} color="#7C3AED" />
          <Text className="text-violet-700 font-bold text-base ml-2">Demo Danışan Ekle</Text>
        </Pressable>
        <Pressable
          onPress={() => setShowAddModal(true)}
          className="bg-primary rounded-2xl py-4 flex-row items-center justify-center active:opacity-90"
        >
          <Ionicons name="person-add" size={22} color="#fff" />
          <Text className="text-white font-bold text-base ml-2">Danışan Ekle</Text>
        </Pressable>
      </View>

      <AddPatientModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        pendingPatients={pendingPatients}
        onAddByEmail={handleAddPatient}
        onConnectByParentCode={handleInviteConnect}
        onOpenTherapistInvite={() => setShowTherapistInvite(true)}
        onAccept={async (linkId) => {
          if (!profile?.id) return;
          await acceptPatientLink(linkId, profile.id);
          await fetchAllPatients(profile.id);
        }}
        onReject={async (linkId) => {
          if (!profile?.id) return;
          await rejectPatientLink(linkId, profile.id);
        }}
      />

      {profile?.id ? (
        <TherapistInvitationPanel
          visible={showTherapistInvite}
          therapistId={profile.id}
          onClose={() => setShowTherapistInvite(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}
