import { useEffect, useState, useMemo } from 'react';
import { View, ScrollView, SafeAreaView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { useExerciseStore } from '../../stores/exerciseStore';
import { useAdultStore } from '../../stores/adultStore';
import {
  AdultCard, VoiceComparePanel, useAdultTheme, AdultBackHeader, AdultText, AdultButton,
} from '../../components/adult';
import { WaveformVisualizer } from '../../components/WaveformVisualizer';
import type { CompareRecord } from '../../components/adult/VoiceComparePanel';
import { SP, RADIUS, MIN_TOUCH } from '../../lib/adult/theme';

function formatDuration(seconds?: number | null): string {
  if (!seconds) return '—';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}dk ${s}sn` : `${s}sn`;
}

export default function VoiceHistoryScreen() {
  const theme = useAdultTheme();
  const { profile } = useAuthStore();
  const { voiceRecords, fetchVoiceRecords } = useExerciseStore();
  const { sessions, syncFromVoiceRecords } = useAdultStore();
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    if (profile?.id) {
      fetchVoiceRecords(profile.id);
      syncFromVoiceRecords();
    }
  }, [profile?.id]);

  const allRecords: CompareRecord[] = useMemo(() => {
    if (voiceRecords.length > 0) {
      return voiceRecords.map((r) => ({
        id: r.id,
        title: r.expected_text ?? 'Kayıt',
        overallScore: r.overall_score ?? 0,
        pronunciationScore: r.pronunciation_score ?? 0,
        fluencyScore: r.fluency_score ?? 0,
        phonemeAnalysis: r.phoneme_analysis ?? {},
        transcript: r.transcript ?? '',
        audioUri: r.audio_url,
        timestamp: r.created_at,
        durationSeconds: r.duration_seconds ?? undefined,
      }));
    }
    return sessions.map((s) => ({
      id: s.id,
      title: s.title,
      overallScore: s.overallScore,
      pronunciationScore: s.pronunciationScore,
      fluencyScore: s.fluencyScore,
      phonemeAnalysis: s.phonemeAnalysis,
      transcript: s.transcript,
      audioUri: null,
      timestamp: s.timestamp,
      durationSeconds: s.durationSeconds,
    }));
  }, [voiceRecords, sessions]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparePair = compareIds.length === 2
    ? [allRecords.find((r) => r.id === compareIds[0]), allRecords.find((r) => r.id === compareIds[1])].filter(Boolean) as [CompareRecord, CompareRecord]
    : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <AdultBackHeader title="Ses Geçmişi" subtitle={`${allRecords.length} kayıt`} />

      <ScrollView contentContainerStyle={{ padding: SP.md, paddingBottom: SP.xxl }} showsVerticalScrollIndicator={false}>
        {compareIds.length > 0 && compareIds.length < 2 && (
          <AdultCard style={{ marginBottom: SP.md, backgroundColor: theme.primaryMuted, borderColor: theme.primary + '33' }}>
            <AdultText variant="caption" color="primary">Karşılaştırma için bir kayıt daha seçin</AdultText>
          </AdultCard>
        )}

        {comparePair && <VoiceComparePanel records={comparePair} />}

        {compareIds.length === 2 && (
          <AdultButton
            label="Karşılaştırmayı Temizle"
            variant="ghost"
            onPress={() => setCompareIds([])}
            fullWidth
            style={{ marginBottom: SP.md }}
          />
        )}

        {allRecords.map((record) => {
          const selected = compareIds.includes(record.id);
          return (
            <AdultCard key={record.id} elevated={selected} style={{ marginBottom: SP.sm }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SP.sm }}>
                <View style={{ flex: 1, paddingRight: SP.sm }}>
                  <AdultText variant="bodyMedium" numberOfLines={2}>{record.title}</AdultText>
                  <AdultText variant="caption" color="muted" style={{ marginTop: SP.xs }}>
                    {new Date(record.timestamp).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                  </AdultText>
                </View>
                <View style={{
                  backgroundColor: theme.primaryMuted,
                  borderRadius: RADIUS.md,
                  paddingHorizontal: SP.sm + 4,
                  paddingVertical: SP.xs,
                }}>
                  <AdultText variant="h3" color="primary">%{record.overallScore}</AdultText>
                </View>
              </View>

              <View style={{ height: 36, marginBottom: SP.sm, justifyContent: 'center' }}>
                <WaveformVisualizer metering={null} isActive={false} />
              </View>

              <View style={{ flexDirection: 'row', gap: SP.md, marginBottom: SP.sm }}>
                <AdultText variant="caption" color="secondary">Telaffuz %{record.pronunciationScore}</AdultText>
                <AdultText variant="caption" color="secondary">Akıcılık %{record.fluencyScore}</AdultText>
                {'durationSeconds' in record && record.durationSeconds != null && (
                  <AdultText variant="caption" color="muted">{formatDuration(record.durationSeconds)}</AdultText>
                )}
              </View>

              {record.transcript ? (
                <AdultText variant="caption" color="muted" numberOfLines={2} style={{ marginBottom: SP.sm }}>
                  {record.transcript}
                </AdultText>
              ) : null}

              <Pressable
                onPress={() => toggleCompare(record.id)}
                style={{
                  minHeight: 36,
                  paddingHorizontal: SP.md,
                  paddingVertical: SP.sm,
                  borderRadius: RADIUS.pill,
                  alignSelf: 'flex-start',
                  backgroundColor: selected ? theme.primary : theme.surface,
                  borderWidth: 1,
                  borderColor: selected ? theme.primary : theme.border,
                }}
              >
                <AdultText variant="caption" style={{ color: selected ? '#FFF' : theme.textSecondary, fontWeight: '600' }}>
                  {selected ? 'Seçildi' : 'Karşılaştır'}
                </AdultText>
              </Pressable>
            </AdultCard>
          );
        })}

        {allRecords.length === 0 && (
          <View style={{ alignItems: 'center', padding: SP.xxl }}>
            <Ionicons name="mic-off-outline" size={48} color={theme.textMuted} />
            <AdultText variant="body" color="muted" style={{ marginTop: SP.md, textAlign: 'center' }}>
              Henüz kayıt yok. Pratik yaparak ses geçmişinizi oluşturun.
            </AdultText>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
