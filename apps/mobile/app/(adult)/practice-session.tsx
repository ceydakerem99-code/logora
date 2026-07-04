import { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, Pressable, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { useAdultStore } from '../../stores/adultStore';
import { useExerciseStore } from '../../stores/exerciseStore';
import { AdultCard, useAdultTheme } from '../../components/adult';
import { CorrectiveLoopPanel } from '../../components/adult/CorrectiveLoopPanel';
import { AudioRecorder, startRecordingWithFeedback } from '../../lib/audioRecorder';
import { transcribeAudio } from '../../lib/voiceAnalysis';
import { evaluateStrictSpeech } from '../../lib/adult/speechAssessment';
import {
  createPracticeSession, advancePracticeSession, getSessionProgress, getCurrentExercise,
  type PracticeSessionState,
} from '../../lib/adult/practiceEngine';
import { categoryLabel } from '../../lib/adult/content/types';
import { WaveformVisualizer } from '../../components/WaveformVisualizer';

export default function PracticeSessionScreen() {
  const router = useRouter();
  const theme = useAdultTheme();
  const { profile: authProfile } = useAuthStore();
  const { profile, sessions, recordSession, load, exerciseHistory, recordExerciseAttempt } = useAdultStore();
  const { saveVoiceRecord } = useExerciseStore();

  const [sessionState, setSessionState] = useState<PracticeSessionState | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [metering, setMetering] = useState<number | null>(null);
  const [beforeScore, setBeforeScore] = useState<number | null>(null);
  const [afterScore, setAfterScore] = useState<number | null>(null);
  const [needsCorrection, setNeedsCorrection] = useState(false);
  const [weakestPhoneme, setWeakestPhoneme] = useState<string | null>(null);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const sessionStart = useRef(Date.now());

  useEffect(() => {
    load().then(() => {
      const state = useAdultStore.getState();
      setSessionState(createPracticeSession({
        goals: state.profile.goals,
        recentSessions: state.sessions,
        durationMinutes: 15,
        exerciseHistory: state.exerciseHistory,
      }));
    });
    const recorder = new AudioRecorder();
    recorderRef.current = recorder;
    const unsub = recorder.subscribe((s) => {
      setIsRecording(s.status === 'recording');
      setMetering(s.metering);
    });
    return () => { unsub(); recorder.cancel().catch(() => {}); };
  }, []);

  const current = sessionState ? getCurrentExercise(sessionState) : null;
  const progress = sessionState ? getSessionProgress(sessionState) : null;

  const finishAndExit = useCallback(async (state: PracticeSessionState) => {
    const elapsed = Math.round((Date.now() - sessionStart.current) / 1000);
    await recordSession({
      exerciseType: 'practice_marathon',
      title: `15 dk Pratik (${state.completedIds.length} egzersiz)`,
      durationSeconds: elapsed,
      overallScore: state.completedIds.length > 0 ? 75 : 0,
      pronunciationScore: 75,
      fluencyScore: 75,
      speedScore: 70,
      phonemeAnalysis: {},
      transcript: `${state.completedIds.length} egzersiz tamamlandı`,
    });
    router.back();
  }, [recordSession, router]);

  useEffect(() => {
    if (sessionState && progress?.isComplete) {
      Alert.alert('Seans Tamamlandı', `${sessionState.completedIds.length} egzersiz tamamladınız.`, [
        { text: 'Tamam', onPress: () => finishAndExit(sessionState) },
      ]);
    }
  }, [progress?.isComplete]);

  const handleRecord = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !authProfile || !sessionState || !current) return;

    if (!isRecording) {
      await startRecordingWithFeedback(recorder);
      return;
    }

    setIsAnalyzing(true);
    try {
      const state = await recorder.stop();
      if (!state.uri) { Alert.alert('Hata', 'Kayıt alınamadı.'); return; }

      const result = await transcribeAudio(
        state.uri, current.text, `practice-${current.id}`, authProfile.id,
        { recordingMeta: { durationMs: state.durationMs, peakMeteringDb: state.peakMeteringDb }, exerciseType: 'adult_session', strictMode: true },
      );

      const strict = evaluateStrictSpeech(result, current.text);

      void saveVoiceRecord({
        user_id: authProfile.id,
        child_id: null,
        exercise_id: null,
        custom_exercise_id: null,
        audio_url: state.uri,
        duration_seconds: Math.round(state.durationMs / 1000),
        transcript: result.transcript,
        expected_text: current.text,
        pronunciation_score: result.pronunciation_score,
        fluency_score: result.fluency_score,
        rhythm_score: result.rhythm_score,
        speed_score: result.speed_score,
        pause_score: result.pause_score,
        overall_score: result.overall_score,
        phoneme_analysis: result.phoneme_analysis,
        therapist_notes: null,
      });

      if (!strict.passed) {
        setBeforeScore(strict.overall_score);
        setWeakestPhoneme(strict.weakest_phoneme);
        setNeedsCorrection(true);
        await recordExerciseAttempt(current.id, false);
        return;
      }

      setNeedsCorrection(false);
      setAfterScore(strict.overall_score);
      await recordExerciseAttempt(current.id, true);
      setSessionState((prev) => prev ? advancePracticeSession(prev, true) : prev);
    } catch {
      Alert.alert('Hata', 'Ses analizi tamamlanamadı.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRetryAfterCorrection = () => {
    setNeedsCorrection(false);
    setAfterScore(null);
  };

  if (!sessionState || !current) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <Pressable onPress={() => router.back()} style={{ marginRight: 12 }}>
          <Ionicons name="close" size={24} color={theme.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.text, fontWeight: '700' }}>15 dk Pratik Seansı</Text>
          <Text style={{ color: theme.textMuted, fontSize: 12 }}>
            {progress?.completed}/{progress?.total} · {Math.floor((progress?.remainingSeconds ?? 0) / 60)} dk kaldı
          </Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1, padding: 20 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
        <AdultCard style={{ marginBottom: 16 }}>
          <Text style={{ color: theme.textMuted, fontSize: 11, textTransform: 'uppercase' }}>
            {categoryLabel(current.category)} · {current.tier} · {current.type}
          </Text>
          <Text style={{ color: theme.text, fontSize: 22, fontWeight: '600', textAlign: 'center', marginTop: 12, lineHeight: 32 }}>
            {current.text}
          </Text>
        </AdultCard>

        {needsCorrection && beforeScore != null && (
          <CorrectiveLoopPanel
            expectedText={current.text}
            weakestPhoneme={weakestPhoneme}
            beforeScore={beforeScore}
            afterScore={afterScore}
            onRetry={handleRetryAfterCorrection}
          />
        )}

        {!needsCorrection && (
          <>
            <WaveformVisualizer metering={metering} isActive={isRecording} />
            <Pressable
              onPress={handleRecord}
              disabled={isAnalyzing}
              style={{
                width: 80, height: 80, borderRadius: 40, alignSelf: 'center', marginTop: 24,
                backgroundColor: isRecording ? theme.error : theme.primary,
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              {isAnalyzing ? <ActivityIndicator color="#FFF" /> : <Ionicons name={isRecording ? 'stop' : 'mic'} size={32} color="#FFF" />}
            </Pressable>
            <Text style={{ color: theme.textMuted, textAlign: 'center', marginTop: 12, fontSize: 13 }}>
              {isAnalyzing ? 'Whisper + Azure analizi...' : isRecording ? 'Durdurmak için dokunun' : 'Kayda başlayın'}
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
