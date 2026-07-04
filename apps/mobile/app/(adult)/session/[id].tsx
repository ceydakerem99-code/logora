import { useState, useRef, useEffect } from 'react';
import { View, Text, Pressable, SafeAreaView, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../../stores/authStore';
import { useExerciseStore } from '../../../stores/exerciseStore';
import { useAdultStore } from '../../../stores/adultStore';
import { AdultCard, AdultPhonemeGrid, useAdultTheme } from '../../../components/adult';
import { CorrectiveLoopPanel } from '../../../components/adult/CorrectiveLoopPanel';
import { AudioRecorder, startRecordingWithFeedback } from '../../../lib/audioRecorder';
import { transcribeAudio } from '../../../lib/voiceAnalysis';
import { evaluateStrictSpeech } from '../../../lib/adult/speechAssessment';
import { WaveformVisualizer } from '../../../components/WaveformVisualizer';
import { getPublicSpeakingMode, getSimulation } from '../../../lib/adult/scenarios';
import { getExercisePromptText } from '../../../lib/adult/exerciseText';
import type { SimulationScenario } from '../../../lib/adult/types';

type Phase = 'warmup' | 'exercise' | 'voice_test' | 'summary';

const WARMUP_TEXT = 'Derin bir nefes alın. Omuzlarınızı gevşetin. Hazır olduğunuzda devam edin.';

export default function AdultSessionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id: string; planItemId?: string; mode?: string;
    scenarioId?: string; text?: string; promptIndex?: string; levelId?: string;
  }>();
  const theme = useAdultTheme();
  const { profile } = useAuthStore();
  const { exercises, setCurrentExercise, saveVoiceRecord, setLastAnalysisResult } = useExerciseStore();
  const { recordSession, markPlanItemComplete, completeLevel } = useAdultStore();

  const [phase, setPhase] = useState<Phase>('warmup');
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [metering, setMetering] = useState<number | null>(null);
  const [passed, setPassed] = useState<boolean | null>(null);
  const [needsCorrection, setNeedsCorrection] = useState(false);
  const [beforeScore, setBeforeScore] = useState<number | null>(null);
  const [afterScore, setAfterScore] = useState<number | null>(null);
  const [weakestPhoneme, setWeakestPhoneme] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<{
    overall: number; pronunciation: number; fluency: number; speed: number;
    phonemes: Record<string, number>; transcript: string;
  } | null>(null);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const sessionStart = useRef(Date.now());

  const exercise = exercises.find((e) => e.id === params.id);
  const speakingMode = params.mode ? getPublicSpeakingMode(params.mode as any) : null;
  const promptIndex = params.promptIndex ? parseInt(params.promptIndex, 10) : 0;
  const simulation = params.scenarioId
    ? getSimulation(params.scenarioId as SimulationScenario)
    : null;

  const expectedText = params.text
    ?? simulation?.prompts[promptIndex]
    ?? getExercisePromptText(exercise)
    ?? speakingMode?.prompts[promptIndex]
    ?? speakingMode?.prompts[0]
    ?? 'Merhaba, bugün konuşma pratiği yapıyorum.';

  const sessionTitle = exercise?.title
    ?? simulation?.title
    ?? speakingMode?.title
    ?? (params.levelId ? 'Seviye Egzersizi' : 'Ses Egzersizi');

  useEffect(() => {
    if (exercise) setCurrentExercise(exercise);
    const recorder = new AudioRecorder();
    recorderRef.current = recorder;
    const unsub = recorder.subscribe((s) => {
      setIsRecording(s.status === 'recording');
      setMetering(s.metering);
    });
    return () => { unsub(); recorder.cancel().catch(() => {}); };
  }, [exercise]);

  const handleRecord = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !profile) return;

    if (!isRecording) {
      await startRecordingWithFeedback(recorder);
      return;
    }

    setIsAnalyzing(true);
    try {
      const state = await recorder.stop();
      if (!state.uri) { Alert.alert('Hata', 'Kayıt alınamadı.'); return; }

      const result = await transcribeAudio(
        state.uri, expectedText, `adult-${params.id}`, profile.id,
        {
          recordingMeta: { durationMs: state.durationMs, peakMeteringDb: state.peakMeteringDb },
          exerciseType: 'adult_session',
          strictMode: true,
        },
      );

      const strict = evaluateStrictSpeech(result, expectedText);
      setLastAnalysisResult(result);
      setPassed(strict.passed);

      if (!result.voice_record_id) {
        void saveVoiceRecord({
          user_id: profile.id,
          child_id: null,
          exercise_id: exercise?.id ?? null,
          custom_exercise_id: null,
          audio_url: state.uri,
          duration_seconds: Math.round(state.durationMs / 1000),
          transcript: result.transcript,
          expected_text: expectedText,
          pronunciation_score: result.pronunciation_score,
          fluency_score: result.fluency_score,
          rhythm_score: result.rhythm_score,
          speed_score: result.speed_score,
          pause_score: result.pause_score,
          overall_score: result.overall_score,
          phoneme_analysis: result.phoneme_analysis,
          therapist_notes: null,
        });
      }

      if (!strict.passed) {
        setBeforeScore(strict.overall_score);
        setWeakestPhoneme(strict.weakest_phoneme);
        setNeedsCorrection(true);
        setLastResult({
          overall: strict.overall_score,
          pronunciation: result.pronunciation_score,
          fluency: result.fluency_score,
          speed: result.speed_score,
          phonemes: result.phoneme_analysis ?? {},
          transcript: result.transcript,
        });
        return;
      }

      setNeedsCorrection(false);
      setAfterScore(strict.overall_score);
      setLastResult({
        overall: strict.overall_score,
        pronunciation: result.pronunciation_score,
        fluency: result.fluency_score,
        speed: result.speed_score,
        phonemes: result.phoneme_analysis ?? {},
        transcript: result.transcript,
      });

      if (phase === 'exercise') setPhase('voice_test');
      else setPhase('summary');
    } catch {
      Alert.alert('Hata', 'Ses analizi tamamlanamadı.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const finishSession = async () => {
    if (lastResult && passed) {
      await recordSession({
        exerciseType: exercise?.type ?? params.id,
        title: sessionTitle,
        durationSeconds: Math.round((Date.now() - sessionStart.current) / 1000),
        overallScore: lastResult.overall,
        pronunciationScore: lastResult.pronunciation,
        fluencyScore: lastResult.fluency,
        speedScore: lastResult.speed,
        phonemeAnalysis: lastResult.phonemes,
        transcript: lastResult.transcript,
      });
      if (params.levelId) {
        await completeLevel(params.levelId, lastResult.overall, true);
      }
    } else if (params.levelId && passed === false) {
      await completeLevel(params.levelId, lastResult?.overall ?? 0, false);
    }
    if (params.planItemId) await markPlanItemComplete(params.planItemId);
    router.back();
  };

  const phonemeList = lastResult
    ? Object.entries(lastResult.phonemes).map(([phoneme, accuracy]) => ({ phoneme, accuracy }))
    : [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <Pressable onPress={() => router.back()} style={{ marginRight: 12 }}>
          <Ionicons name="close" size={24} color={theme.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>{sessionTitle}</Text>
          <Text style={{ color: theme.textMuted, fontSize: 12 }}>
            {phase === 'warmup' ? 'Isınma' : phase === 'exercise' ? 'Egzersiz' : phase === 'voice_test' ? 'Ses Testi' : 'Özet'}
          </Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1, padding: 20 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
        {phase === 'warmup' && (
          <View style={{ alignItems: 'center' }}>
            <Ionicons name="leaf" size={48} color={theme.accent} />
            <Text style={{ color: theme.text, fontSize: 18, fontWeight: '600', textAlign: 'center', marginTop: 20, lineHeight: 28 }}>
              {WARMUP_TEXT}
            </Text>
            <Pressable
              onPress={() => setPhase('exercise')}
              style={{ backgroundColor: theme.primary, borderRadius: 14, paddingHorizontal: 32, paddingVertical: 14, marginTop: 32 }}
            >
              <Text style={{ color: '#FFF', fontWeight: '700' }}>Egzersize Geç</Text>
            </Pressable>
          </View>
        )}

        {(phase === 'exercise' || phase === 'voice_test') && (
          <View style={{ alignItems: 'center' }}>
            <AdultCard style={{ width: '100%', marginBottom: 24 }}>
              <Text style={{ color: theme.textMuted, fontSize: 12, marginBottom: 8 }}>
                {phase === 'voice_test' ? 'SES TESTİ — Tekrar deneyin' : 'SÖYLEYİN'}
              </Text>
              <Text style={{ color: theme.text, fontSize: 22, fontWeight: '600', textAlign: 'center', lineHeight: 32 }}>
                {expectedText}
              </Text>
            </AdultCard>

            {needsCorrection && beforeScore != null && (
              <CorrectiveLoopPanel
                expectedText={expectedText}
                weakestPhoneme={weakestPhoneme}
                beforeScore={beforeScore}
                afterScore={afterScore}
                onRetry={() => { setNeedsCorrection(false); setAfterScore(null); }}
              />
            )}

            {!needsCorrection && (
              <>
                <WaveformVisualizer metering={metering} isActive={isRecording} />
                <Pressable
                  onPress={handleRecord}
                  disabled={isAnalyzing}
                  style={{
                    width: 80, height: 80, borderRadius: 40, marginTop: 32,
                    backgroundColor: isRecording ? theme.error : theme.primary,
                    alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  {isAnalyzing ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Ionicons name={isRecording ? 'stop' : 'mic'} size={32} color="#FFF" />
                  )}
                </Pressable>
                <Text style={{ color: theme.textMuted, marginTop: 12, fontSize: 13 }}>
                  {isAnalyzing ? 'Whisper + telaffuz analizi...' : isRecording ? 'Kaydı durdurmak için dokunun' : 'Kayda başlamak için dokunun'}
                </Text>
              </>
            )}
          </View>
        )}

        {phase === 'summary' && lastResult && (
          <View>
            <AdultCard style={{ alignItems: 'center', marginBottom: 16 }}>
              <Text style={{ color: theme.textMuted, fontSize: 12 }}>{passed ? 'BAŞARILI' : 'BAŞARISIZ'}</Text>
              <Text style={{ color: passed ? theme.success : theme.error, fontSize: 56, fontWeight: '800' }}>%{lastResult.overall}</Text>
              <View style={{ flexDirection: 'row', marginTop: 16, gap: 20 }}>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ color: theme.textMuted, fontSize: 11 }}>Telaffuz</Text>
                  <Text style={{ color: theme.text, fontWeight: '700' }}>%{lastResult.pronunciation}</Text>
                </View>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ color: theme.textMuted, fontSize: 11 }}>Akıcılık</Text>
                  <Text style={{ color: theme.text, fontWeight: '700' }}>%{lastResult.fluency}</Text>
                </View>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ color: theme.textMuted, fontSize: 11 }}>Hız</Text>
                  <Text style={{ color: theme.text, fontWeight: '700' }}>%{lastResult.speed}</Text>
                </View>
              </View>
            </AdultCard>

            {phonemeList.length > 0 && (
              <AdultCard style={{ marginBottom: 16 }}>
                <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 12 }}>Fonem Analizi</Text>
                <AdultPhonemeGrid phonemes={phonemeList} />
              </AdultCard>
            )}

            {lastResult.transcript && (
              <AdultCard style={{ marginBottom: 16 }}>
                <Text style={{ color: theme.textMuted, fontSize: 12, marginBottom: 4 }}>TRANSKRİPT</Text>
                <Text style={{ color: theme.textSecondary, fontSize: 14 }}>{lastResult.transcript}</Text>
              </AdultCard>
            )}

            <Pressable
              onPress={finishSession}
              style={{ backgroundColor: theme.primary, borderRadius: 14, padding: 16, alignItems: 'center' }}
            >
              <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 16 }}>Seansı Tamamla</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
