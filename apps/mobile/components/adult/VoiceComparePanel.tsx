import { useEffect, useRef, useState } from 'react';
import { View, Pressable, ActivityIndicator } from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { WaveformVisualizer } from '../WaveformVisualizer';
import { useAdultTheme } from './AdultThemeProvider';
import { AdultText } from './AdultTypography';
import { SP, RADIUS } from '../../lib/adult/theme';

export interface CompareRecord {
  id: string;
  title: string;
  overallScore: number;
  pronunciationScore: number;
  fluencyScore: number;
  phonemeAnalysis?: Record<string, number>;
  transcript?: string;
  audioUri?: string | null;
  timestamp: string;
  durationSeconds?: number;
}

interface Props {
  records: [CompareRecord, CompareRecord];
}

function DeltaBadge({ label, value }: { label: string; value: number }) {
  const theme = useAdultTheme();
  const positive = value >= 0;
  return (
    <View style={{
      flex: 1, alignItems: 'center', padding: SP.sm,
      backgroundColor: theme.surface, borderRadius: RADIUS.md,
    }}>
      <AdultText variant="caption" color="muted">{label}</AdultText>
      <AdultText variant="h3" style={{ color: positive ? theme.accent : theme.error, marginTop: SP.xs }}>
        {positive ? '+' : ''}{value}%
      </AdultText>
    </View>
  );
}

export function VoiceComparePanel({ records }: Props) {
  const theme = useAdultTheme();
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);

  const [a, b] = records;
  const deltaOverall = b.overallScore - a.overallScore;
  const deltaPron = b.pronunciationScore - a.pronunciationScore;
  const deltaFlu = b.fluencyScore - a.fluencyScore;

  useEffect(() => () => { soundRef.current?.unloadAsync().catch(() => {}); }, []);

  const play = async (rec: CompareRecord) => {
    if (!rec.audioUri) return;
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
      if (playingId === rec.id) {
        setPlayingId(null);
        return;
      }
      setLoadingId(rec.id);
      const { sound } = await Audio.Sound.createAsync({ uri: rec.audioUri });
      soundRef.current = sound;
      setLoadingId(null);
      setPlayingId(rec.id);
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) setPlayingId(null);
      });
      await sound.playAsync();
    } catch {
      setLoadingId(null);
      setPlayingId(null);
    }
  };

  const renderCard = (rec: CompareRecord, label: string) => (
    <View style={{
      flex: 1, backgroundColor: theme.surface, borderRadius: RADIUS.lg,
      padding: SP.md, borderWidth: 1, borderColor: theme.border,
    }}>
      <AdultText variant="label" color="muted">{label}</AdultText>
      <AdultText variant="bodyMedium" numberOfLines={2} style={{ marginTop: SP.xs }}>{rec.title}</AdultText>
      <AdultText variant="h2" color="primary" style={{ marginVertical: SP.sm }}>%{rec.overallScore}</AdultText>
      <AdultText variant="caption" color="secondary">
        Telaffuz %{rec.pronunciationScore} · Akıcılık %{rec.fluencyScore}
      </AdultText>
      <View style={{ height: 32, marginVertical: SP.sm }}>
        <WaveformVisualizer metering={playingId === rec.id ? -20 : null} isActive={playingId === rec.id} />
      </View>
      {rec.audioUri ? (
        <Pressable
          onPress={() => play(rec)}
          style={{
            flexDirection: 'row', alignItems: 'center',
            backgroundColor: theme.primaryMuted, borderRadius: RADIUS.pill,
            paddingHorizontal: SP.sm + 4, paddingVertical: SP.sm, alignSelf: 'flex-start',
          }}
        >
          {loadingId === rec.id ? (
            <ActivityIndicator size="small" color={theme.primary} />
          ) : (
            <Ionicons name={playingId === rec.id ? 'pause' : 'play'} size={16} color={theme.primary} />
          )}
          <AdultText variant="caption" color="primary" style={{ marginLeft: SP.xs, fontWeight: '600' }}>Dinle</AdultText>
        </Pressable>
      ) : (
        <AdultText variant="caption" color="muted">Ses dosyası yok</AdultText>
      )}
    </View>
  );

  return (
    <View style={{
      marginBottom: SP.md,
      backgroundColor: theme.primaryMuted,
      borderRadius: RADIUS.lg,
      padding: SP.md,
      borderWidth: 1,
      borderColor: theme.primary + '33',
    }}>
      <AdultText variant="h3" color="primary" style={{ marginBottom: SP.md }}>Eski vs Yeni</AdultText>
      <View style={{ flexDirection: 'row', gap: SP.sm, marginBottom: SP.md }}>
        {renderCard(a, 'ESKİ')}
        {renderCard(b, 'YENİ')}
      </View>
      <View style={{ flexDirection: 'row', gap: SP.sm }}>
        <DeltaBadge label="Genel" value={deltaOverall} />
        <DeltaBadge label="Telaffuz" value={deltaPron} />
        <DeltaBadge label="Akıcılık" value={deltaFlu} />
      </View>
    </View>
  );
}
