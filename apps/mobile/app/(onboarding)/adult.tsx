import { useState, useRef, useEffect } from 'react';
import {
  View, Text, Pressable, SafeAreaView, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { useAdultStore } from '../../stores/adultStore';
import { DISORDER_OPTIONS, GOAL_OPTIONS } from '../../lib/adult/goals';
import { ASSESSMENT_PHRASES, buildAssessmentResult, estimateConfidenceFromRecording, estimateRhythmScore } from '../../lib/adult/assessment';
import type { AdultDisorder, AdultGoal } from '../../lib/adult/types';
import { getHomeRoute } from '../../lib/navigation';
import { AudioRecorder } from '../../lib/audioRecorder';
import { transcribeAudio } from '../../lib/voiceAnalysis';
import { getAdultTheme } from '../../lib/adult/theme';

export default function AdultOnboardingScreen() {
  const router = useRouter();
  const { profile, setOnboarded } = useAuthStore();
  const { setDisorders, setGoals, setAssessment, completeOnboarding } = useAdultStore();
  const theme = getAdultTheme('light');

  const [step, setStep] = useState(1);
  const [selectedDisorders, setSelectedDisorders] = useState<AdultDisorder[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<AdultGoal[]>([]);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scores, setScores] = useState<Array<{
    pronunciation: number; fluency: number; speed: number;
    phonemes: Record<string, number>; transcript: string;
    durationMs: number; peakDb: number | null;
  }>>([]);
  const recorderRef = useRef<AudioRecorder | null>(null);

  useEffect(() => {
    const recorder = new AudioRecorder();
    recorderRef.current = recorder;
    const unsub = recorder.subscribe((s) => setIsRecording(s.status === 'recording'));
    return () => { unsub(); recorder.cancel().catch(() => {}); };
  }, []);

  const toggleDisorder = (id: AdultDisorder) => {
    setSelectedDisorders((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id],
    );
  };

  const toggleGoal = (id: AdultGoal) => {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id],
    );
  };

  const handleRecord = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !profile) return;

    if (!isRecording) {
      await recorder.start();
      return;
    }

    setIsAnalyzing(true);
    try {
      const state = await recorder.stop();
      const phrase = ASSESSMENT_PHRASES[phraseIndex];
      if (!state.uri) return;

      const result = await transcribeAudio(
        state.uri, phrase.text, 'adult-assessment', profile.id,
        { recordingMeta: { durationMs: state.durationMs, peakMeteringDb: state.peakMeteringDb }, exerciseType: 'assessment' },
      );

      setScores((prev) => [...prev, {
        pronunciation: result.pronunciation_score,
        fluency: result.fluency_score,
        speed: result.speed_score,
        phonemes: result.phoneme_analysis ?? {},
        transcript: result.transcript,
        durationMs: state.durationMs,
        peakDb: state.peakMeteringDb,
      }]);

      if (phraseIndex < ASSESSMENT_PHRASES.length - 1) {
        setPhraseIndex((i) => i + 1);
      } else {
        const all = [...scores, {
          pronunciation: result.pronunciation_score,
          fluency: result.fluency_score,
          speed: result.speed_score,
          phonemes: result.phoneme_analysis ?? {},
          transcript: result.transcript,
          durationMs: state.durationMs,
          peakDb: state.peakMeteringDb,
        }];
        const avg = (key: 'pronunciation' | 'fluency' | 'speed') =>
          Math.round(all.reduce((s, r) => s + r[key], 0) / all.length);
        const mergedPhonemes: Record<string, number> = {};
        for (const r of all) {
          for (const [p, v] of Object.entries(r.phonemes)) {
            mergedPhonemes[p] = mergedPhonemes[p] ? Math.round((mergedPhonemes[p] + v) / 2) : v;
          }
        }
        const last = all[all.length - 1];
        const confidence = estimateConfidenceFromRecording({ durationMs: last.durationMs, peakMeteringDb: last.peakDb });
        const rhythm = estimateRhythmScore(avg('fluency'), avg('speed'));

        const assessment = buildAssessmentResult({
          pronunciationScore: avg('pronunciation'),
          fluencyScore: avg('fluency'),
          speedScore: avg('speed'),
          rhythmScore: rhythm,
          confidenceScore: confidence,
          phonemeAnalysis: mergedPhonemes,
          transcript: all.map((r) => r.transcript).join(' | '),
        });

        await setDisorders(selectedDisorders.length ? selectedDisorders : ['articulation']);
        await setGoals(selectedGoals.length ? selectedGoals : ['pronunciation']);
        await setAssessment(assessment);
        await completeOnboarding();
        await setOnboarded();
        router.replace(getHomeRoute('adult', true));
      }
    } catch {
      Alert.alert('Hata', 'Değerlendirme kaydı analiz edilemedi.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const canContinue = step === 1 ? selectedDisorders.length > 0 : step === 2 ? selectedGoals.length > 0 : true;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ paddingHorizontal: 24, paddingTop: 16 }}>
        <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 1 }}>LOGORA ADULT</Text>
        <View style={{ height: 4, backgroundColor: theme.border, borderRadius: 2, marginTop: 12, overflow: 'hidden' }}>
          <View style={{ height: '100%', width: `${(step / 3) * 100}%`, backgroundColor: theme.primary }} />
        </View>
        <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 8 }}>Adım {step}/3</Text>
      </View>

      <ScrollView style={{ flex: 1, padding: 24 }} showsVerticalScrollIndicator={false}>
        {step === 1 && (
          <View>
            <Text style={{ color: theme.text, fontSize: 26, fontWeight: '700', marginBottom: 8 }}>Bozukluk Alanı</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 15, marginBottom: 24 }}>Hangi alanda destek almak istiyorsunuz?</Text>
            {DISORDER_OPTIONS.map((d) => {
              const selected = selectedDisorders.includes(d.id);
              return (
                <Pressable
                  key={d.id}
                  onPress={() => toggleDisorder(d.id)}
                  style={{
                    padding: 16, borderRadius: 14, marginBottom: 10,
                    borderWidth: 2, borderColor: selected ? theme.primary : theme.border,
                    backgroundColor: selected ? theme.primaryMuted : theme.surface,
                  }}
                >
                  <Text style={{ color: theme.text, fontWeight: '600' }}>{d.label}</Text>
                  <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 2 }}>{d.description}</Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {step === 2 && (
          <View>
            <Text style={{ color: theme.text, fontSize: 26, fontWeight: '700', marginBottom: 8 }}>Hedefleriniz</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 15, marginBottom: 24 }}>Ne geliştirmek istiyorsunuz?</Text>
            {GOAL_OPTIONS.map((g) => {
              const selected = selectedGoals.includes(g.id);
              return (
                <Pressable
                  key={g.id}
                  onPress={() => toggleGoal(g.id)}
                  style={{
                    flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, marginBottom: 10,
                    borderWidth: 2, borderColor: selected ? theme.primary : theme.border,
                    backgroundColor: selected ? theme.primaryMuted : theme.surface,
                  }}
                >
                  <View style={{
                    width: 22, height: 22, borderRadius: 6, marginRight: 12,
                    backgroundColor: selected ? theme.primary : 'transparent',
                    borderWidth: 2, borderColor: selected ? theme.primary : theme.border,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    {selected && <Ionicons name="checkmark" size={14} color="#FFF" />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.text, fontWeight: '600' }}>{g.label}</Text>
                    <Text style={{ color: theme.textMuted, fontSize: 12 }}>{g.description}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {step === 3 && (
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: theme.text, fontSize: 26, fontWeight: '700', marginBottom: 8, alignSelf: 'flex-start' }}>Kısa Değerlendirme</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 15, marginBottom: 32, alignSelf: 'flex-start' }}>
              {phraseIndex + 1}/{ASSESSMENT_PHRASES.length} — Aşağıdaki cümleyi doğal konuşun
            </Text>
            <View style={{
              backgroundColor: theme.surface, borderRadius: 16, padding: 24, width: '100%',
              borderWidth: 1, borderColor: theme.border, marginBottom: 32,
            }}>
              <Text style={{ color: theme.text, fontSize: 20, fontWeight: '500', textAlign: 'center', lineHeight: 30 }}>
                "{ASSESSMENT_PHRASES[phraseIndex].text}"
              </Text>
            </View>
            <Pressable
              onPress={handleRecord}
              disabled={isAnalyzing}
              style={{
                width: 80, height: 80, borderRadius: 40,
                backgroundColor: isRecording ? theme.error : theme.primary,
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              {isAnalyzing ? <ActivityIndicator color="#FFF" /> : <Ionicons name={isRecording ? 'stop' : 'mic'} size={32} color="#FFF" />}
            </Pressable>
            <Text style={{ color: theme.textMuted, marginTop: 16, fontSize: 13 }}>
              {isAnalyzing ? 'Analiz ediliyor...' : isRecording ? 'Durdurmak için dokunun' : 'Kayda başlayın'}
            </Text>
          </View>
        )}
      </ScrollView>

      {step < 3 && (
        <View style={{ padding: 24, flexDirection: 'row', gap: 12 }}>
          {step > 1 && (
            <Pressable onPress={() => setStep((s) => s - 1)} style={{ padding: 16, borderRadius: 14, borderWidth: 1, borderColor: theme.border }}>
              <Text style={{ color: theme.textSecondary, fontWeight: '600' }}>Geri</Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => setStep((s) => s + 1)}
            disabled={!canContinue}
            style={{
              flex: 1, padding: 16, borderRadius: 14, alignItems: 'center',
              backgroundColor: canContinue ? theme.primary : theme.border,
            }}
          >
            <Text style={{ color: canContinue ? '#FFF' : theme.textMuted, fontWeight: '700' }}>Devam</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}
