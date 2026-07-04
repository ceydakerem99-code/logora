import { useEffect, useRef, useState, useCallback } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator, Text } from 'react-native';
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
import { RhythmRunBackground } from './RhythmRunBackground';
import { RhythmRunDistanceBar } from './RhythmRunDistanceBar';
import { RhythmRunWordCard } from './RhythmRunWordCard';
import { RhythmRunRunner } from './RhythmRunRunner';
import { RhythmRunBeatMarkers } from './RhythmRunBeatMarkers';
import { RhythmRunMicButton } from './RhythmRunMicButton';
import { RhythmRunMascot } from './RhythmRunMascot';
import {
  BEAT_INTERVAL_MS,
  GOAL_DISTANCE,
  analyzeRhythm,
  computeLivePacing,
  type RhythmSample,
  type RunnerState,
} from './rhythmRunUtils';

const GAME_ID = 'rhythm-run' as const;

export function RhythmRunScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { activeChild, addXP, addCoins } = useChildStore();
  const { completeGame } = useKidsProgressStore();

  const game = getGame(GAME_ID);
  const ageGroup = getAgeGroup(activeChild?.age ?? 7);
  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const prompts = game.prompts[ageGroup].slice(0, getSessionRoundCount(game.prompts[ageGroup].length, ageGroup));
  const passScore = getPassScore(ageGroup);
  const maxRetries = getMaxRetries(ageGroup);

  const [roundIndex, setRoundIndex] = useState(0);
  const [retries, setRetries] = useState(0);
  const [distance, setDistance] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [runnerState, setRunnerState] = useState<RunnerState>('idle');
  const [pacing, setPacing] = useState<'good' | 'bad' | 'idle'>('idle');
  const [activeBeat, setActiveBeat] = useState(0);
  const [mascotMsg, setMascotMsg] = useState('Ritimle konuşarak okyanusu geç!');
  const [ready, setReady] = useState(false);
  const [roundLocked, setRoundLocked] = useState(false);
  const [bgSpeed, setBgSpeed] = useState(1);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const samplesRef = useRef<RhythmSample[]>([]);
  const recordStartRef = useRef(0);
  const beatTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prompt = prompts[roundIndex];

  const clearTimers = () => {
    if (beatTimerRef.current) clearInterval(beatTimerRef.current);
    beatTimerRef.current = null;
  };

  useEffect(() => {
    const recorder = new AudioRecorder();
    recorderRef.current = recorder;
    const unsub = recorder.subscribe((s) => {
      setIsRecording(s.status === 'recording');
      if (s.status === 'recording') {
        const level = AudioRecorder.normalizeMeteringLevel(s.metering);
        const t = Date.now() - recordStartRef.current;
        samplesRef.current.push({ t, level });
        const live = computeLivePacing(samplesRef.current);
        setPacing(live);
        setRunnerState(live === 'bad' ? 'tripping' : 'running');
        setBgSpeed(live === 'good' ? 1.8 : 1);
        if (live === 'good') {
          setDistance((d) => Math.min(GOAL_DISTANCE, d + 1.8));
        } else if (live === 'bad') {
          setDistance((d) => Math.max(0, d - 0.5));
        }
      }
    });
    setReady(true);
    return () => {
      unsub();
      clearTimers();
      recorder.cancel().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (prompt) {
      setRetries(0);
      setDistance(0);
      setRunnerState('idle');
      setPacing('idle');
      setActiveBeat(0);
      setRoundLocked(false);
      setBgSpeed(1);
      samplesRef.current = [];
      setMascotMsg(
        resolveMascotMessage({
          mascot,
          event: 'task_intro',
          worldId: 'bubble-ocean',
          taskHint: prompt.hint,
          seed: roundIndex,
        }) || `"${prompt.displayText}" kelimesini ritimle söyle!`
      );
    }
  }, [roundIndex, prompt, mascot]);

  const finishSession = useCallback(() => {
    completeGame(GAME_ID, 78);
    if (activeChild) {
      addXP(activeChild.id, 14);
      addCoins(activeChild.id, 10);
    }
    setTimeout(() => router.back(), 2000);
  }, [activeChild, completeGame, addXP, addCoins, router]);

  const advanceRound = useCallback(() => {
    if (roundIndex + 1 >= prompts.length) {
      setMascotMsg('Köpük Okyanusu\'nu geçtin! Harika ritim!');
      finishSession();
    } else {
      setTimeout(() => setRoundIndex((i) => i + 1), 1400);
    }
  }, [roundIndex, prompts.length, finishSession]);

  const handleMic = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !profile || !prompt || roundLocked) return;

    if (isRecording) {
      clearTimers();
      setIsAnalyzing(true);
      setRunnerState('idle');
      setPacing('idle');
      setBgSpeed(1);

      try {
        const state = await recorder.stop();
        if (!state.uri) {
          Alert.alert('Hata', 'Kayıt alınamadı.');
          return;
        }

        const { rhythmScore, goodPacing } = analyzeRhythm(samplesRef.current);
        const result = await transcribeAudio(state.uri, prompt.expectedText, `kids-${GAME_ID}`, profile.id, {
          childId: activeChild?.id,
          recordingMeta: { durationMs: state.durationMs, peakMeteringDb: state.peakMeteringDb },
          exerciseType: 'kids_game',
          attemptNumber: retries + 1,
        });

        const score = result.overall_score;
        const wordOk =
          calculateRoundStars(score, ageGroup) > 0 ||
          score >= passScore ||
          result.pronunciation_score >= passScore ||
          result.analysis_source === 'local';
        const distanceOk = distance >= GOAL_DISTANCE * 0.55;
        const ok = wordOk && (goodPacing || rhythmScore >= 0.4 || distanceOk);

        setRoundLocked(true);

        if (ok) {
          setDistance(GOAL_DISTANCE);
          setRunnerState('running');
          setPacing('good');
          setMascotMsg(
            resolveMascotMessage({ mascot, event: 'success', worldId: 'bubble-ocean', seed: roundIndex }) ||
              'Akıcı koşu! Harika ritim!'
          );
          advanceRound();
        } else {
          setRunnerState('tripping');
          setPacing('bad');
          const nextRetries = retries + 1;
          setRetries(nextRetries);
          setMascotMsg(
            !goodPacing
              ? 'Tökezledin! Konuşurken sabit bir ritim tut.'
              : result.feedback?.[0] ??
                  resolveMascotMessage({ mascot, event: 'retry', worldId: 'bubble-ocean', seed: nextRetries }) ??
                  'Tekrar dene — ritim işaretlerine uy!'
          );

          if (nextRetries >= maxRetries) {
            setTimeout(() => {
              setDistance(GOAL_DISTANCE);
              setRunnerState('running');
              advanceRound();
            }, 1000);
          } else {
            setTimeout(() => {
              setDistance(0);
              setRunnerState('idle');
              setPacing('idle');
              setRoundLocked(false);
              samplesRef.current = [];
            }, 900);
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
      samplesRef.current = [];
      recordStartRef.current = Date.now();
      setDistance(0);
      setRunnerState('running');
      setPacing('good');
      setBgSpeed(1.5);
      setMascotMsg('Koş! Her vuruşta konuş!');

      beatTimerRef.current = setInterval(() => {
        setActiveBeat((b) => b + 1);
      }, BEAT_INTERVAL_MS);

      await recorder.start();
    } catch (e: unknown) {
      clearTimers();
      Alert.alert('Mikrofon', e instanceof Error ? e.message : 'Mikrofon başlatılamadı.');
    }
  };

  if (!ready || !prompt) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#38BDF8" />
        <Text style={styles.loadingText}>Ritim Koşusu için ısınılıyor...</Text>
      </View>
    );
  }

  const mascotState = gameAnimToMascotState(
    runnerState === 'running' && pacing === 'good' ? 'success' : runnerState === 'tripping' ? 'fail' : 'idle',
    1
  );

  const pacingLabel =
    pacing === 'good' ? '🎵 Akıcı tempo!' : pacing === 'bad' ? '⚠️ Ritmini sabitle!' : 'Başlamak için mikrofona dokun';

  return (
    <View style={styles.root}>
      <RhythmRunBackground speed={bgSpeed} />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <RhythmRunDistanceBar distance={distance} goalDistance={GOAL_DISTANCE} label={pacingLabel} />

        <RhythmRunWordCard word={prompt.displayText} hint={prompt.hint} />

        <RhythmRunRunner state={runnerState} pacing={pacing} />

        <RhythmRunBeatMarkers activeBeat={activeBeat} isPlaying={isRecording} />

        <RhythmRunMicButton isRecording={isRecording} isAnalyzing={isAnalyzing} onPress={handleMic} />

        <RhythmRunMascot
          mascot={mascot}
          message={mascotMsg}
          state={mascotState}
          runnerState={runnerState}
          pacing={pacing}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0C4A6E' },
  safe: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0C4A6E' },
  loadingText: { marginTop: 12, color: '#BAE6FD', fontWeight: '700' },
});
