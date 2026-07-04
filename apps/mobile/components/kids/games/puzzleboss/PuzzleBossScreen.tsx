import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { speak as speakText } from '../../../../lib/safeSpeech';
import { useAuthStore } from '../../../../stores/authStore';
import { useChildStore } from '../../../../stores/childStore';
import { useKidsProgressStore } from '../../../../stores/kidsProgressStore';
import { AudioRecorder } from '../../../../lib/audioRecorder';
import { transcribeAudio } from '../../../../lib/voiceAnalysis';
import { getGame } from '../../../../lib/kids/games';
import { getAgeGroup, getMaxRetries, getPassScore } from '../../../../lib/kids/ageConfig';
import { getSessionRoundCount, calculateRoundStars, calculateSessionStars } from '../../../../lib/kids/miniGameConfig';
import { resolveMascotMessage, getMascotSpeechRate } from '../../../../lib/kids/mascot';
import { gameAnimToMascotState } from '../../../../hooks/useMascotBehavior';
import type { MascotType } from '@logora/shared/types/database';
import { PuzzleBossBackground } from './PuzzleBossBackground';
import { PuzzleBossTopBar } from './PuzzleBossTopBar';
import { PuzzleBossGuardian, type GuardianState } from './PuzzleBossGuardian';
import { PuzzleBossPuzzleCard } from './PuzzleBossPuzzleCard';
import { PuzzleBossCrystalEffects } from './PuzzleBossCrystalEffects';
import { PuzzleBossMicButton } from './PuzzleBossMicButton';
import { PuzzleBossMascot } from './PuzzleBossMascot';
import { buildBossPuzzleRounds, bossHpPercent, playerProgressPercent } from './puzzleBossUtils';

const GAME_ID = 'puzzle-boss' as const;
const WORLD_ID = 'dream-mountain' as const;

export function PuzzleBossScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { activeChild, addXP, addCoins } = useChildStore();
  const { completeGame } = useKidsProgressStore();

  const game = getGame(GAME_ID);
  const ageGroup = getAgeGroup(activeChild?.age ?? 7);
  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const basePrompts = game.prompts[ageGroup];
  const sessionCount = getSessionRoundCount(basePrompts.length, ageGroup);
  const rounds = useMemo(
    () => buildBossPuzzleRounds(ageGroup, basePrompts, sessionCount),
    [ageGroup, basePrompts, sessionCount]
  );
  const passScore = getPassScore(ageGroup);
  const maxRetries = getMaxRetries(ageGroup);

  const [roundIndex, setRoundIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(0);
  const [retries, setRetries] = useState(0);
  const [roundStars, setRoundStars] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [showCrystals, setShowCrystals] = useState(false);
  const [guardianState, setGuardianState] = useState<GuardianState>('speaking');
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [mascotMsg, setMascotMsg] = useState('Bulmaca Koruyucusu bekliyor! Hazır ol!');
  const [roundLocked, setRoundLocked] = useState(false);
  const [ready, setReady] = useState(false);
  const [defeated, setDefeated] = useState(false);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const round = rounds[roundIndex];

  const speakGuardianLine = useCallback(() => {
    if (!round) return;
    speakText(round.guardianLine.replace('Taş Koruyucu: ', ''), {
      language: 'tr-TR',
      rate: getMascotSpeechRate(mascot) * 0.82,
    });
  }, [round, mascot]);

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
    if (round && ready) {
      setRetries(0);
      setShowHint(false);
      setRoundLocked(false);
      setGuardianState('speaking');
      setMascotMsg(
        resolveMascotMessage({
          mascot,
          event: 'task_intro',
          worldId: WORLD_ID,
          taskHint: round.hint,
          seed: roundIndex,
        }) || round.puzzleText
      );
      const t = setTimeout(() => speakGuardianLine(), 450);
      return () => clearTimeout(t);
    }
  }, [roundIndex, round, ready, mascot]);

  const finishSession = useCallback(
    (earnedStars: number[]) => {
      const totalStars = calculateSessionStars(earnedStars);
      completeGame(GAME_ID, 85);
      if (activeChild) {
        addXP(activeChild.id, 18 * Math.max(1, totalStars));
        addCoins(activeChild.id, 12 * Math.max(1, totalStars));
      }
      setMascotMsg('Koruyucu yenildi! Rüya Dağı özgür!');
      setTimeout(() => router.back(), 2200);
    },
    [activeChild, completeGame, addXP, addCoins, router]
  );

  const advanceRound = useCallback(
    (roundStar: number) => {
      const nextCompleted = completedSteps + 1;
      setCompletedSteps(nextCompleted);
      const nextStars = [...roundStars, roundStar];
      setRoundStars(nextStars);

      if (roundIndex + 1 >= rounds.length) {
        setDefeated(true);
        setGuardianState('defeated');
        setShowCrystals(true);
        setTimeout(() => finishSession(nextStars), 1400);
      } else {
        setTimeout(() => {
          setRoundIndex((i) => i + 1);
          setGuardianState('idle');
        }, 1200);
      }
    },
    [completedSteps, roundStars, roundIndex, rounds.length, finishSession]
  );

  const handleCrystalComplete = () => {
    setShowCrystals(false);
  };

  const handleMic = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !profile || !round || roundLocked || defeated) return;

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
        const transcript = (result.transcript ?? '').toLowerCase();
        const wordOk =
          transcript.includes(round.expectedText.toLowerCase()) ||
          calculateRoundStars(score, ageGroup) > 0 ||
          score >= passScore ||
          result.pronunciation_score >= passScore ||
          result.analysis_source === 'local';

        setRoundLocked(true);

        if (wordOk) {
          setShowHint(false);
          setGuardianState('weaken');
          setShowCrystals(true);
          setMascotMsg(
            resolveMascotMessage({ mascot, event: 'success', worldId: WORLD_ID, seed: roundIndex }) ||
              'Koruyucu zayıflıyor! Kristal gücü!'
          );
          advanceRound(Math.max(1, calculateRoundStars(score, ageGroup)));
        } else {
          setShowHint(true);
          setGuardianState('shake');
          const nextRetries = retries + 1;
          setRetries(nextRetries);
          setMascotMsg(
            result.feedback?.[0] ??
              resolveMascotMessage({ mascot, event: 'retry', worldId: WORLD_ID, seed: nextRetries }) ??
              `Koruyucu ipucu: "${round.hint}" de`
          );

          if (nextRetries >= maxRetries) {
            setGuardianState('weaken');
            setShowCrystals(true);
            setTimeout(() => advanceRound(1), 1000);
          } else {
            setTimeout(() => {
              setRoundLocked(false);
              setGuardianState('speaking');
              speakGuardianLine();
            }, 900);
          }
        }
      } catch (e: unknown) {
        Alert.alert('Analiz', e instanceof Error ? e.message : 'Ses analizi yapılamadı.');
        setRoundLocked(false);
        setGuardianState('idle');
      } finally {
        setIsAnalyzing(false);
      }
      return;
    }

    try {
      setMascotMsg(`Koruyucuyu zayıflatmak için "${round.displayText}" de!`);
      setGuardianState('speaking');
      await recorder.start();
    } catch (e: unknown) {
      Alert.alert('Mikrofon', e instanceof Error ? e.message : 'Mikrofon başlatılamadı.');
    }
  };

  if (!ready || !round) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#FBBF24" />
        <Text style={styles.loadingText}>Bulmaca Koruyucusu çağrılıyor...</Text>
      </View>
    );
  }

  const bossHp = bossHpPercent(completedSteps, rounds.length);
  const playerProgress = playerProgressPercent(completedSteps, rounds.length);
  const mascotState = gameAnimToMascotState(
    defeated ? 'success' : showHint ? 'retry' : isRecording ? 'recording' : guardianState === 'weaken' ? 'success' : 'idle',
    1
  );

  return (
    <View style={styles.root}>
      <PuzzleBossBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <PuzzleBossTopBar
            bossHp={bossHp}
            playerProgress={playerProgress}
            stepIndex={roundIndex}
            totalSteps={rounds.length}
            defeated={defeated}
          />

          <PuzzleBossGuardian state={guardianState} weakenLevel={completedSteps} stepIndex={roundIndex} />

          <PuzzleBossPuzzleCard
            guardianLine={round.guardianLine}
            puzzleText={round.puzzleText}
            displayText={round.displayText}
            showHint={showHint}
            hint={round.hint}
            step={round.step}
          />
        </ScrollView>

        <PuzzleBossMicButton isRecording={isRecording} isAnalyzing={isAnalyzing} onPress={handleMic} />
        <PuzzleBossMascot mascot={mascot} message={mascotMsg} state={mascotState} />
      </SafeAreaView>

      <PuzzleBossCrystalEffects active={showCrystals} onComplete={handleCrystalComplete} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#451A03' },
  safe: { flex: 1 },
  scroll: { paddingBottom: 140 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#451A03' },
  loadingText: { marginTop: 12, color: '#FDE68A', fontWeight: '700' },
});
