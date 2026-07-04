import { useCallback, useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator, Text, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuthStore } from '../../../stores/authStore';
import { useTherapistStore } from '../../../stores/therapistStore';
import { useTherapistAnalyticsStore } from '../../../stores/therapistAnalyticsStore';
import { generateTherapistReport, formatReportAsText } from '@logora/shared/analytics';
import type { DisorderType } from '@logora/shared/types/database';
import type { PatientListItem, VoiceRecordItem } from '@logora/shared/analytics';
import { TherapistDashboardBackground } from './TherapistDashboardBackground';
import { TherapistDashboardHeader } from './TherapistDashboardHeader';
import { TherapistPatientOverviewCard } from './TherapistPatientOverviewCard';
import { TherapistAnalyticsSection } from './TherapistAnalyticsSection';
import { TherapistPhonemeSection } from './TherapistPhonemeSection';
import { TherapistVoiceSection } from './TherapistVoiceSection';
import { TherapistNotesSection } from './TherapistNotesSection';
import { TherapistAssignmentsSection } from './TherapistAssignmentsSection';
import { TherapistReportSection } from './TherapistReportSection';
import { TherapistPatientQuickActions } from './TherapistPatientQuickActions';
import type { ChartPeriod } from './therapistChildDashboardUtils';

export function TherapistChildDashboardScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const params = useLocalSearchParams<{
    linkId: string;
    childId: string;
    patientId: string;
    patientName: string;
    age: string;
    disorder: string;
  }>();

  const { notes, fetchNotes, addNote, assignments, fetchAssignments } = useTherapistStore();
  const {
    patients,
    childAnalytics,
    fetchAllPatients,
    fetchChildAnalytics,
    voiceRecords,
    fetchVoiceRecords,
  } = useTherapistAnalyticsStore();

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>('30d');
  const [reportLoading, setReportLoading] = useState(false);
  const [activePatient, setActivePatient] = useState<PatientListItem | null>(null);

  const childId = activePatient?.childId ?? params.childId ?? 'demo';
  const patientId = activePatient?.patientId ?? params.patientId ?? '';
  const analytics = childAnalytics[childId];
  const records = voiceRecords[childId] ?? [];

  const patientNotes = useMemo(
    () =>
      notes.filter(
        (n) => n.child_id === childId || n.patient_id === patientId,
      ),
    [notes, childId, patientId],
  );

  const filteredNotes = useMemo(() => {
    if (!search.trim()) return patientNotes;
    const q = search.toLowerCase();
    return patientNotes.filter((n) => n.content.toLowerCase().includes(q));
  }, [patientNotes, search]);

  const filteredRecords = useMemo(() => {
    if (!search.trim()) return records;
    const q = search.toLowerCase();
    return records.filter(
      (r) =>
        (r.expectedText ?? '').toLowerCase().includes(q) ||
        (r.transcript ?? '').toLowerCase().includes(q),
    );
  }, [records, search]);

  const loadPatientData = useCallback(
    async (patient: PatientListItem) => {
      if (!profile?.id) return;
      setLoading(true);
      await fetchChildAnalytics(
        profile.id,
        patient.childId ?? 'demo',
        patient.childName,
        patient.age,
        patient.disorder,
      );
      await fetchNotes(profile.id, patient.patientId);
      await fetchAssignments(profile.id, patient.childId ?? '');
      await fetchVoiceRecords(patient.childId ?? '');
      setLoading(false);
    },
    [profile?.id],
  );

  useEffect(() => {
    if (!profile?.id) return;
    fetchAllPatients(profile.id);
  }, [profile?.id]);

  useEffect(() => {
    if (patients.length === 0) {
      const fallback: PatientListItem = {
        linkId: params.linkId ?? '',
        childId: params.childId ?? 'demo',
        patientId: params.patientId ?? '',
        childName: params.patientName ?? 'Hasta',
        age: parseInt(params.age ?? '7', 10),
        disorder: (params.disorder as DisorderType) ?? 'articulation',
        disorderLabel: params.disorder ?? 'Artikülasyon',
        parentName: '',
        activeTherapyPath: 'articulation',
        overallScore: 0,
        engagementScore: 0,
        currentWorld: 1,
        currentLevel: 1,
        streakStatus: 'broken',
        lastSessionDate: null,
        sessionsThisWeek: 0,
      };
      setActivePatient(fallback);
      loadPatientData(fallback);
      return;
    }

    const match =
      patients.find((p) => p.childId === params.childId) ??
      patients.find((p) => p.patientId === params.patientId) ??
      patients[0];

    setActivePatient(match);
    loadPatientData(match);
  }, [patients.length, params.childId, params.patientId]);

  const handleSelectPatient = async (patient: PatientListItem) => {
    setActivePatient(patient);
    setSearch('');
    await loadPatientData(patient);
    router.setParams({
      linkId: patient.linkId,
      childId: patient.childId ?? '',
      patientId: patient.patientId,
      patientName: patient.childName,
      age: String(patient.age),
      disorder: patient.disorder,
    });
  };

  const handleAddNote = async (content: string, noteType: string, visibleToParent = true) => {
    if (!profile?.id) return;
    await addNote({
      therapist_id: profile.id,
      patient_id: patientId,
      child_id: childId,
      content,
      session_date: new Date().toISOString().slice(0, 10),
      voice_record_id: null,
      note_type: noteType,
      visible_to_parent: visibleToParent,
    });
    await fetchNotes(profile.id, patientId);
  };

  const handleExportReport = async (type: 'weekly' | 'monthly') => {
    if (!analytics) return;
    setReportLoading(true);
    try {
      const now = new Date();
      const start = new Date(now);
      start.setDate(now.getDate() - (type === 'weekly' ? 7 : 30));
      const report = generateTherapistReport(
        analytics,
        type,
        start.toISOString(),
        now.toISOString(),
        patientNotes.slice(0, 5).map((n) => n.content),
      );
      await Share.share({
        message: formatReportAsText(report),
        title: `Logora ${type === 'weekly' ? 'Haftalık' : 'Aylık'} Rapor`,
      });
    } finally {
      setReportLoading(false);
    }
  };

  const handleCompare = (a: VoiceRecordItem, b: VoiceRecordItem) => {
    router.push({
      pathname: '/(therapist)/voice-comparison',
      params: {
        currentId: a.id,
        previousId: b.id,
        currentScore: String(a.overallScore),
        previousScore: String(b.overallScore),
        currentText: a.expectedText ?? '',
        previousText: b.expectedText ?? '',
      },
    });
  };

  const navParams = {
    patientId,
    childId,
    patientName: activePatient?.childName ?? params.patientName ?? '',
  };

  return (
    <View style={styles.root}>
      <TherapistDashboardBackground />

      <SafeAreaView style={styles.safe} edges={['top']}>
        <TherapistDashboardHeader
          patients={patients}
          activePatient={activePatient}
          search={search}
          chartPeriod={chartPeriod}
          onSearchChange={setSearch}
          onPeriodChange={setChartPeriod}
          onSelectPatient={handleSelectPatient}
        />

        {loading || !analytics ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.loadingText}>Klinik veriler yükleniyor...</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <TherapistPatientQuickActions
              patientId={patientId}
              childId={childId}
              patientName={activePatient?.childName ?? params.patientName ?? ''}
            />
            <TherapistPatientOverviewCard analytics={analytics} />
            <TherapistAnalyticsSection analytics={analytics} chartPeriod={chartPeriod} />
            <TherapistPhonemeSection analytics={analytics} />
            <TherapistVoiceSection records={filteredRecords} onCompare={handleCompare} />
            <TherapistNotesSection notes={filteredNotes} onAddNote={handleAddNote} />
            <TherapistAssignmentsSection
              assignments={assignments}
              onAssignExercise={() =>
                router.push({ pathname: '/(therapist)/assign-task', params: navParams })
              }
              onCustomTask={() =>
                router.push({ pathname: '/(therapist)/custom-exercise', params: navParams })
              }
            />
            <TherapistReportSection
              loading={reportLoading}
              onGenerateWeekly={() => handleExportReport('weekly')}
              onGenerateMonthly={() => handleExportReport('monthly')}
            />
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  safe: { flex: 1 },
  scroll: { paddingBottom: 24 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, fontSize: 13, color: '#94A3B8' },
});
