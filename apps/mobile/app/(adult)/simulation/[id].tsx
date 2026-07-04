import { useState, useRef, useEffect, useCallback } from 'react';
import { View, ScrollView, SafeAreaView, Pressable, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import {
  createSimulationSession,
  appendUserTurnAndRespond,
  buildPersonalization,
  finalizeSession,
  getCurrentAIPrompt,
  getUserTurnCount,
  isSessionComplete,
  buildTurnMetrics,
  buildSessionSummary,
  getSimulationConfig,
  SIMULATION_DIFFICULTY_CONFIG,
  type SimulationDifficulty,
  type SimulationScenario,
  type SimulationSession,
  type SimulationTurnMetrics,
} from '../../../lib/adult/simulation';
import { AdultCard, useAdultTheme, AdultText } from '../../../components/adult';
import { CorrectiveLoopPanel } from '../../../components/adult/CorrectiveLoopPanel';
import {
  SimulationAvatar,
  SimulationTurnBubble,
  SimulationLiveMetrics,
  SimulationSummaryCard,
} from '../../../components/adult/simulation';
import { AudioRecorder, startRecordingWithFeedback } from '../../../lib/audioRecorder';
import { transcribeAudio } from '../../../lib/voiceAnalysis';
import { speak, stop as stopSpeech } from '../../../lib/safeSpeech';
import { useAuthStore } from '../../../stores/authStore';
import { useAdultStore } from '../../../stores/adultStore';
import { WaveformVisualizer } from '../../../components/WaveformVisualizer';
import { SP } from '../../../lib/adult/theme';

const PRONUNCIATION_RETRY_THRESHOLD = 70;

export default function SimulationDetailScreen() {
  const router = useRouter();
  const { id, difficulty: difficultyParam } = useLocalSearchParams<{ id: string; difficulty?: string }>();
  const theme = useAdultTheme();
  const { profile: authProfile } = useAuthStore();
  const { sessions, recordSession, recordSimulationSession, profile: adultProfile, load, isLoaded } = useAdultStore();

  useEffect(() => {
    if (!isLoaded) load();
  }, [isLoaded, load]);

  const scenarioId = id as SimulationScenario;
  const config = getSimulationConfig(scenarioId);
  const difficulty = (difficultyParam as SimulationDifficulty) ?? 'medium';
  const diffConfig = SIMULATION_DIFFICULTY_CONFIG[difficulty] ?? SIMULATION_DIFFICULTY_CONFIG.medium;

  const [session, setSession] = useState<SimulationSession | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [metering, setMetering] = useState<number | null>(null);
  const [liveMetrics, setLiveMetrics] = useState<SimulationTurnMetrics | null>(null);
  const [turnMetricsHistory, setTurnMetricsHistory] = useState<SimulationTurnMetrics[]>([]);
  const [correction, setCorrection] = useState<{ word: string; beforeScore: number } | null>(null);
  const [pendingTurn, setPendingTurn] = useState<{ transcript: string; audioUri: string; metrics: SimulationTurnMetrics } | null>(null);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const sessionStartRef = useRef(Date.now());
  const personalizationRef = useRef(buildPersonalization(adultProfile?.goals ?? [], sessions));

  const speakAI = useCallback(async (text: string) => {
    stopSpeech();
    setIsAiSpeaking(true);
    await speak(text, { language: 'tr-TR', rate: diffConfig.ttsRate });
    setIsAiSpeaking(false);
  }, [diffConfig.ttsRate]);

  useEffect(() => {
    if (!config) return;
    const newSession = createSimulationSession(scenarioId, difficulty);
    setSession(newSession);
    sessionStartRef.current = Date.now();
    personalizationRef.current = buildPersonalization(adultProfile?.goals ?? [], sessions);
    speakAI(newSession.turns[0]?.text ?? config.opener);

    const recorder = new AudioRecorder();
    recorderRef.current = recorder;
    const unsub = recorder.subscribe((s) => {
      setIsRecording(s.status === 'recording');
      setMetering(s.metering);
    });

    return () => {
      unsub();
      recorder.cancel().catch(() => {});
      stopSpeech();
      soundRef.current?.unloadAsync().catch(() => {});
    };
  }, [scenarioId, difficulty, config?.id]);

  const playAudioUri = async (uri: string | null | undefined) => {
    if (!uri) return;
    try {
      await soundRef.current?.unloadAsync();
      const { sound } = await Audio.Sound.createAsync({ uri });
      soundRef.current = sound;
      await sound.playAsync();
    } catch {
      Alert.alert('Oynatma', 'Ses kaydı oynatılamadı.');
    }
  };

  const completeTurn = async (
    transcript: string,
    audioUri: string,
    metrics: SimulationTurnMetrics,
    currentSession: SimulationSession,
    priorMetrics: SimulationTurnMetrics[],
  ) => {
    const updated = await appendUserTurnAndRespond({
      session: currentSession,
      userTranscript: transcript,
      audioUri,
      metrics,
      personalization: personalizationRef.current,
    });

    const allMetrics = [...priorMetrics, metrics];
    setSession(updated);
    setTurnMetricsHistory(allMetrics);
    setLiveMetrics(metrics);
    setCorrection(null);
    setPendingTurn(null);

    const aiTurn = updated.turns[updated.turns.length - 1];
    if (aiTurn?.role === 'ai') speakAI(aiTurn.text);

    if (isSessionComplete(updated)) {
      await finishSession(updated, allMetrics);
    }
  };

  const finishSession = async (finalSession: SimulationSession, metrics: SimulationTurnMetrics[]) => {
    const summary = buildSessionSummary(metrics, getUserTurnCount(finalSession));
    const completed = finalizeSession(finalSession, summary);
    setSession(completed);

    const durationSeconds = Math.round((Date.now() - sessionStartRef.current) / 1000);
    await recordSession({
      exerciseType: 'simulation',
      title: config?.title ?? 'Simülasyon',
      durationSeconds,
      overallScore: summary.overallScore,
      pronunciationScore: summary.pronunciationScore,
      fluencyScore: summary.fluencyScore,
      speedScore: summary.speedScore,
      phonemeAnalysis: {},
      transcript: finalSession.turns.filter((t) => t.role === 'user').map((t) => t.text).join(' '),
    });

    await recordSimulationSession({
      id: finalSession.id,
      scenarioId: finalSession.scenarioId,
      difficulty: finalSession.difficulty,
      title: config?.title ?? 'Simülasyon',
      summary,
      timestamp: new Date().toISOString(),
    });
  };

  const handleRecord = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !authProfile || !session || session.phase === 'summary') return;

    if (!isRecording) {
      stopSpeech();
      await startRecordingWithFeedback(recorder);
      return;
    }

    setIsAnalyzing(true);
    try {
      const state = await recorder.stop();
      if (!state.uri) {
        Alert.alert('Hata', 'Kayıt alınamadı.');
        return;
      }

      const expectedForScoring = correction?.word ?? '';
      const result = await transcribeAudio(
        state.uri,
        expectedForScoring,
        `sim-${session.id}-${getUserTurnCount(session)}`,
        authProfile.id,
        {
          recordingMeta: { durationMs: state.durationMs, peakMeteringDb: state.peakMeteringDb },
          exerciseType: 'adult_session',
          strictMode: false,
        },
      );

      const transcript = result.transcript?.trim() || '';
      if (!transcript || transcript.length < 3) {
        Alert.alert('Ses algılanamadı', 'Lütfen daha net konuşun.');
        return;
      }

      const metrics = buildTurnMetrics(result, transcript);
      setLiveMetrics(metrics);

    if (correction && pendingTurn) {
        if (metrics.pronunciationScore >= PRONUNCIATION_RETRY_THRESHOLD) {
          await completeTurn(
            pendingTurn.transcript,
            pendingTurn.audioUri,
            {
              ...pendingTurn.metrics,
              pronunciationScore: Math.round((pendingTurn.metrics.pronunciationScore + metrics.pronunciationScore) / 2),
            },
            session,
            turnMetricsHistory,
          );
        } else {
          Alert.alert('Tekrar deneyin', `"${correction.word}" kelimesini daha net söyleyin.`);
        }
        return;
      }

      const weakWord = metrics.weakestWord;
      if (weakWord && metrics.pronunciationScore < PRONUNCIATION_RETRY_THRESHOLD) {
        setCorrection({ word: weakWord, beforeScore: metrics.pronunciationScore });
        setPendingTurn({ transcript, audioUri: state.uri, metrics });
        return;
      }

      await completeTurn(transcript, state.uri, metrics, session, turnMetricsHistory);
    } catch {
      Alert.alert('Hata', 'Ses analizi tamamlanamadı.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const skipCorrection = async () => {
    if (!pendingTurn || !session) return;
    setIsAnalyzing(true);
    try {
      await completeTurn(pendingTurn.transcript, pendingTurn.audioUri, pendingTurn.metrics, session, turnMetricsHistory);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!config || !session) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center' }}>
        <AdultText color="muted">Senaryo bulunamadı</AdultText>
      </SafeAreaView>
    );
  }

  const userTurnCount = getUserTurnCount(session);
  const maxTurns = session.maxTurns;
  const currentPrompt = getCurrentAIPrompt(session);
  const lastUserTurn = [...session.turns].reverse().find((t) => t.role === 'user');
  const lastAiTurn = [...session.turns].reverse().find((t) => t.role === 'ai');

  if (session.phase === 'summary' && session.summary) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
        <View style={{
          flexDirection: 'row', alignItems: 'center', padding: SP.lg,
          borderBottomWidth: 1, borderBottomColor: theme.border,
        }}>
          <AdultText variant="h2">{config.title}</AdultText>
        </View>
        <ScrollView style={{ padding: SP.lg }} contentContainerStyle={{ paddingBottom: SP.xl }}>
          <SimulationSummaryCard
            summary={session.summary}
            onReplayUser={() => playAudioUri(lastUserTurn?.audioUri)}
            onReplayAI={() => speakAI(lastAiTurn?.text ?? '')}
            onDone={() => router.back()}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      {/* Top: scenario + difficulty */}
      <View style={{
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: SP.md, paddingVertical: SP.sm,
        borderBottomWidth: 1, borderBottomColor: theme.border,
      }}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ marginRight: SP.sm, padding: SP.xs }}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <AdultText variant="h3">{config.title}</AdultText>
          <AdultText variant="caption" color="muted">{diffConfig.label} · Tur {userTurnCount}/{maxTurns}</AdultText>
        </View>
        <SimulationAvatar speaking={isAiSpeaking} size={48} />
      </View>

      {/* Progress */}
      <View style={{ flexDirection: 'row', paddingHorizontal: SP.md, paddingTop: SP.sm, gap: 4 }}>
        {Array.from({ length: maxTurns }).map((_, i) => (
          <View
            key={i}
            style={{
              flex: 1, height: 3, borderRadius: 2,
              backgroundColor: i < userTurnCount ? theme.primary : theme.border,
            }}
          />
        ))}
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: SP.md, paddingBottom: SP.xl }}
        showsVerticalScrollIndicator={false}
      >
        {/* Center: avatar focus + conversation */}
        <View style={{ alignItems: 'center', marginBottom: SP.md }}>
          <SimulationAvatar speaking={isAiSpeaking} size={72} />
          <AdultText variant="caption" color="muted" style={{ marginTop: SP.sm }}>
            {isAiSpeaking ? 'AI konuşuyor...' : isRecording ? 'Dinleniyor...' : 'Sıra sizde'}
          </AdultText>
        </View>

        {/* Side metrics row */}
        {liveMetrics && (
          <SimulationLiveMetrics
            live
            pronunciation={liveMetrics.pronunciationScore}
            fluency={liveMetrics.fluencyScore}
            paceWpm={liveMetrics.wordsPerMinute}
            confidence={liveMetrics.confidenceScore}
          />
        )}

        {/* Live transcript / bubbles */}
        {session.turns.map((turn) => (
          <SimulationTurnBubble key={turn.id} turn={turn} showMetrics={turn.role === 'user'} />
        ))}

        {correction && pendingTurn && (
          <CorrectiveLoopPanel
            expectedText={correction.word}
            weakestPhoneme={null}
            beforeScore={correction.beforeScore}
            onRetry={() => handleRecord()}
          />
        )}

        {correction && (
          <Pressable onPress={skipCorrection} style={{ alignItems: 'center', marginBottom: SP.md }}>
            <AdultText variant="caption" color="muted">Düzeltmeyi atla</AdultText>
          </Pressable>
        )}
      </ScrollView>

      {/* Bottom: mic + prompt — fixed */}
      <View style={{
        padding: SP.md,
        borderTopWidth: 1,
        borderTopColor: theme.border,
        backgroundColor: theme.surface,
      }}>
        <AdultText variant="caption" color="muted" style={{ textAlign: 'center', marginBottom: SP.xs }}>
          {currentPrompt}
        </AdultText>
        <WaveformVisualizer metering={metering} isActive={isRecording} />
        <View style={{ alignItems: 'center', marginTop: SP.sm }}>
          <Pressable
            onPress={handleRecord}
            disabled={isAnalyzing}
            style={{
              width: 80, height: 80, borderRadius: 40,
              backgroundColor: isRecording ? theme.error : theme.primary,
              alignItems: 'center', justifyContent: 'center',
              opacity: isAnalyzing ? 0.6 : 1,
              shadowColor: theme.glow,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 12,
              elevation: 6,
            }}
          >
            {isAnalyzing
              ? <ActivityIndicator color="#FFF" />
              : <Ionicons name={isRecording ? 'stop' : 'mic'} size={32} color="#FFF" />}
          </Pressable>
          <AdultText variant="caption" color="muted" style={{ marginTop: SP.sm }}>
            {isRecording ? 'Durdurmak için dokunun' : 'Konuşmak için basılı tutun veya dokunun'}
          </AdultText>
        </View>
      </View>
    </SafeAreaView>
  );
}
