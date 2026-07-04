import { View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SP } from '../../../lib/adult/theme';
import { AdultCard, AdultSectionTitle, useAdultTheme, AdultText, AdultProgressBar } from '../index';
import type { SimulationSessionSummary } from '../../../lib/adult/simulation/types';

interface Props {
  summary: SimulationSessionSummary;
  onReplayUser?: () => void;
  onReplayAI?: () => void;
  onDone: () => void;
}

export function SimulationSummaryCard({ summary, onReplayUser, onReplayAI, onDone }: Props) {
  const theme = useAdultTheme();

  return (
    <View>
      <AdultCard elevated style={{ marginBottom: SP.md, alignItems: 'center' }}>
        <AdultText variant="caption" color="muted">GENEL SKOR</AdultText>
        <AdultText variant="h1" color="primary" style={{ marginVertical: SP.sm }}>%{summary.overallScore}</AdultText>
        <AdultText variant="caption" color="muted">{summary.turnsCompleted} tur tamamlandı</AdultText>
      </AdultCard>

      <AdultCard style={{ marginBottom: SP.md }}>
        <AdultSectionTitle title="Terapi Analizi" />
        <AdultProgressBar label="Telaffuz" value={summary.pronunciationScore} color={theme.primary} />
        <AdultProgressBar label="Akıcılık" value={summary.fluencyScore} color={theme.secondary} />
        <AdultProgressBar label="Özgüven" value={summary.confidenceScore} color={theme.accent} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SP.sm, marginTop: SP.sm }}>
          <AdultText variant="caption" color="secondary">Duraklama: {summary.pauseCount}</AdultText>
          <AdultText variant="caption" color="secondary">Tereddüt: {summary.hesitationCount}</AdultText>
          <AdultText variant="caption" color="secondary">Dolgu: {summary.fillerWordCount}</AdultText>
          <AdultText variant="caption" color="secondary">Hız: {summary.wordsPerMinute} k/dk</AdultText>
        </View>
      </AdultCard>

      <AdultCard style={{ marginBottom: SP.md }}>
        <AdultSectionTitle title="Anlar" />
        <AdultText variant="bodyMedium" color="accent" style={{ marginBottom: SP.sm }}>
          ✓ {summary.strongestMoment}
        </AdultText>
        <AdultText variant="body" color="secondary">
          △ {summary.weakestMoment}
        </AdultText>
      </AdultCard>

      {summary.highlights.length > 0 && (
        <AdultCard style={{ marginBottom: SP.md }}>
          <AdultSectionTitle title="Güçlü Yönler" />
          {summary.highlights.map((h) => (
            <AdultText key={h} variant="body" style={{ marginBottom: SP.xs }}>• {h}</AdultText>
          ))}
        </AdultCard>
      )}

      {summary.improvements.length > 0 && (
        <AdultCard style={{ marginBottom: SP.md }}>
          <AdultSectionTitle title="Gelişim Alanları" />
          {summary.improvements.map((h) => (
            <AdultText key={h} variant="body" color="secondary" style={{ marginBottom: SP.xs }}>• {h}</AdultText>
          ))}
        </AdultCard>
      )}

      <View style={{ flexDirection: 'row', gap: SP.sm, marginBottom: SP.md }}>
        {onReplayUser && (
          <Pressable onPress={onReplayUser} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: SP.sm + SP.xs, backgroundColor: theme.primaryMuted, borderRadius: SP.sm }}>
            <Ionicons name="play" size={16} color={theme.primary} />
            <AdultText variant="caption" color="primary" style={{ marginLeft: SP.xs }}>Sesiniz</AdultText>
          </Pressable>
        )}
        {onReplayAI && (
          <Pressable onPress={onReplayAI} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: SP.sm + SP.xs, backgroundColor: theme.secondaryMuted, borderRadius: SP.sm }}>
            <Ionicons name="volume-high" size={16} color={theme.secondary} />
            <AdultText variant="caption" color="secondary" style={{ marginLeft: SP.xs }}>AI Sesi</AdultText>
          </Pressable>
        )}
      </View>

      <Pressable onPress={onDone} style={{ backgroundColor: theme.primary, borderRadius: SP.sm + SP.xs, padding: SP.md, alignItems: 'center' }}>
        <AdultText variant="bodyMedium" style={{ color: '#FFF' }}>Tamamla</AdultText>
      </Pressable>
    </View>
  );
}
