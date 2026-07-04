import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../../../stores/authStore';
import { useChildStore } from '../../../../stores/childStore';
import { useKidsProgressStore } from '../../../../stores/kidsProgressStore';
import { AudioRecorder } from '../../../../lib/audioRecorder';
import { transcribeAudio } from '../../../../lib/voiceAnalysis';
import { getGame } from '../../../../lib/kids/games';
import { getAgeGroup, getMaxRetries, getPassScore } from '../../../../lib/kids/ageConfig';
import { getSessionRoundCount, calculateRoundStars } from '../../../../lib/kids/miniGameConfig';
import { resolveMascotMessage } from '../../../../lib/kids/mascot';
import { gameAnimToMascotState } from '../../../../hooks/useMascotBehavior';
import type { MascotType } from '@logora/shared/types/database';
import { PaintWordsBackground } from './PaintWordsBackground';
import { PaintWordsTopBar } from './PaintWordsTopBar';
import { PaintWordsCanvas } from './PaintWordsCanvas';
import { PaintWordsWordCard } from './PaintWordsWordCard';
import { PaintWordsMicButton } from './PaintWordsMicButton';
import { PaintWordsMascot } from './PaintWordsMascot';
import { buildPaintSession } from './paintRoundUtils';

const GAME_ID = 'paint-words' as const;

export function PaintWordsScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { activeChild, addXP, addCoins } = useChildStore();
  const { completeGame } = useKidsProgressStore();

  const game = getGame(GAME_ID);
  const ageGroup = getAgeGroup(activeChild?.age ?? 7);
  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const basePrompts = game.prompts[ageGroup];
  const sessionCount = getSessionRoundCount(basePrompts.length, ageGroup);

  const { subject, rounds } = useMemo(
    () => buildPaintSession(ageGroup, basePrompts, sessionCount),
    [ageGroup, basePrompts, sessionCount]
  );

  const passScore = getPassScore(ageGroup);
  const maxRetries = getMaxRetries(ageGroup);

  const [roundIndex, setRoundIndex] = useState(0);
  const [retries, setRetries] = useState(0);
  const [paintedIds, setPaintedIds] = useState<string[]>([]);
  const [fillingId, setFillingId] = useState<string | undefined>();
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPainting, setIsPainting] = useState(false);
  const [mascotMsg, setMascotMsg] = useState('Tuvale rengi getirmek için kelimeyi söyle!');
  const [roundLocked, setRoundLocked] = useState(false);
  const [ready, setReady] = useState(false);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const round = rounds[roundIndex];
  const currentRegion = subject.regions.find((r) => r.id === round?.regionId);

  useEffect(() => {
    const recorder = new AudioRecorder();
    recorderRef.current = recorder;
    const unsub = recorder.subscribe((s) => setIsRecording(s.status === 'recording'));
    setReady(true);
    return () => {
      unsub();
      recorder.cancel().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (round) {
      setRetries(0);
      setFillingId(undefined);
      setRoundLocked(false);
      setIsPainting(false);
      setMascotMsg(
        resolveMascotMessage({
          mascot,
          event: 'task_intro',
          worldId: 'reward-island',
          taskHint: round.hint,
          seed: roundIndex,
        }) || `"${round.targetWord}" de ve ${currentRegion?.label ?? 'resmi'} boya!`
      );
    }
  }, [roundIndex, round, mascot, currentRegion?.label]);

  const finishSession = useCallback(() => {
    completeGame(GAME_ID, 80);
    if (activeChild) {
      addXP(activeChild.id, 12);
      addCoins(activeChild.id, 10);
    }
    setTimeout(() => router.back(), 2200);
  }, [activeChild, completeGame, addXP, addCoins, router]);

  const advanceRound = useCallback(() => {
    if (roundIndex + 1 >= rounds.length) {
      setMascotMsg('Başyapıt tamamlandı! Her parça renkli!');
      finishSession();
    } else {
      setTimeout(() => setRoundIndex((i) => i + 1), 1200);
    }
  }, [roundIndex, rounds.length, finishSession]);

  const handleMic = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !profile || !round || roundLocked) return;

    if (isRecording) {
      setIsAnalyzing(true);
      try {
        const state = await recorder.stop();
        if (!state.uri) {
          Alert.alert('Hata', 'Kayıt alınamadı.');
          return;
        }

        const result = await transcribeAudio(state.uri, round.expectedText, `kids-${GAME_ID}`, profile.id, {
          childId: activeChild?.id,
          recordingMeta: { durationMs: state.durationMs, peakMeteringDb: state.peakMeteringDb },
          exerciseType: 'kids_game',
          attemptNumber: retries + 1,
        });

        const score = result.overall_score;
        const ok =
          calculateRoundStars(score, ageGroup) > 0 ||
          score >= passScore ||
          result.pronunciation_score >= passScore ||
          result.analysis_source === 'local';

        setRoundLocked(true);

        if (ok) {
          setIsPainting(true);
          setFillingId(round.regionId);
          setMascotMsg(
            resolveMascotMessage({ mascot, event: 'success', worldId: 'reward-island', seed: roundIndex }) ||
              'Harika! Renk ortaya çıktı!'
          );
          setTimeout(() => {
            setPaintedIds((ids) => [...ids, round.regionId]);
            setFillingId(undefined);
            setIsPainting(false);
            advanceRound();
          }, 800);
        } else {
          setMascotMsg(
            result.feedback?.[0] ??
              resolveMascotMessage({ mascot, event: 'retry', worldId: 'reward-island', seed: retries }) ??
              'Hâlâ gri — kelimeyi tekrar söylemeyi dene!'
          );
          const nextRetries = retries + 1;
          setRetries(nextRetries);

          if (nextRetries >= maxRetries) {
            setIsPainting(true);
            setFillingId(round.regionId);
            setTimeout(() => {
              setPaintedIds((ids) => [...ids, round.regionId]);
              setFillingId(undefined);
              setIsPainting(false);
              advanceRound();
            }, 900);
          } else {
            setTimeout(() => {
              setRoundLocked(false);
            }, 800);
          }
        }
      } catch (e: unknown) {
        Alert.alert('Analiz', e instanceof Error ? e.message : 'Ses analizi yapılamadı.');
        setRoundLocked(false);
      } finally {
        setIsAnalyzing(false);
      }
      return;
    }

    try {
      setMascotMsg(`${currentRegion?.label ?? 'Alanı'} boya — "${round.targetWord}" de!`);
      await recorder.start();
    } catch (e: unknown) {
      Alert.alert('Mikrofon', e instanceof Error ? e.message : 'Mikrofon başlatılamadı.');
    }
  };

  if (!ready || !round) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#F97316" />
        <Text style={styles.loadingText}>Sanat stüdyosu hazırlanıyor...</Text>
      </View>
    );
  }

  const mascotState = gameAnimToMascotState(isPainting ? 'success' : 'idle', 1);

  return (
    <View style={styles.root}>
      <PaintWordsBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <PaintWordsTopBar paintedCount={paintedIds.length} totalParts={rounds.length} subjectTitle={subject.title} />

          <PaintWordsCanvas
            subject={subject}
            paintedRegionIds={paintedIds}
            currentRegionId={round.regionId}
            fillingRegionId={fillingId}
          />

          <PaintWordsWordCard
            targetWord={round.targetWord}
            regionLabel={currentRegion?.label}
            hint={round.hint}
          />
        </ScrollView>

        <PaintWordsMicButton isRecording={isRecording} isAnalyzing={isAnalyzing} onPress={handleMic} />

        <PaintWordsMascot mascot={mascot} message={mascotMsg} state={mascotState} isPainting={isPainting} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEF3C7' },
  safe: { flex: 1 },
  scroll: { paddingBottom: 120 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FEF3C7' },
  loadingText: { marginTop: 12, color: '#92400E', fontWeight: '700' },
});
