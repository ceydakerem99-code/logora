import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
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
import { getSessionRoundCount, calculateRoundStars, calculateSessionStars } from '../../../../lib/kids/miniGameConfig';
import { resolveMascotMessage } from '../../../../lib/kids/mascot';
import { gameAnimToMascotState } from '../../../../hooks/useMascotBehavior';
import type { MascotType } from '@logora/shared/types/database';
import { BubbleCatchBackground } from './BubbleCatchBackground';
import { BubbleCatchTopBar } from './BubbleCatchTopBar';
import { BubbleCatchBubbleField } from './BubbleCatchBubbleField';
import { BubbleCatchMicButton } from './BubbleCatchMicButton';
import { BubbleCatchMascot } from './BubbleCatchMascot';
import { buildRoundBubbles } from './bubbleRoundUtils';
import type { BubbleLayout } from './BubbleCatchBubble';

const GAME_ID = 'bubble-catch' as const;
const ROUND_SECONDS = 20;
const SCORE_PER_POP = 100;

export function BubbleCatchScreen() {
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
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [roundStars, setRoundStars] = useState<number[]>([]);
  const [timerSeconds, setTimerSeconds] = useState(ROUND_SECONDS);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [poppedId, setPoppedId] = useState<string | null>(null);
  const [wiggleId, setWiggleId] = useState<string | null>(null);
  const [mascotMsg, setMascotMsg] = useState('Parlayan baloncuk kelimesini söyle!');
  const [ready, setReady] = useState(false);
  const [roundFrozen, setRoundFrozen] = useState(false);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const advanceRoundRef = useRef<(roundStar: number) => void>(() => {});
  const prompt = prompts[roundIndex];

  const bubbles: BubbleLayout[] = useMemo(() => {
    if (!prompt) return [];
    return buildRoundBubbles(prompt, prompts, roundIndex);
  }, [prompt, prompts, roundIndex]);

  const targetBubble = bubbles.find((b) => b.isTarget);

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

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startRoundTimer = useCallback(() => {
    clearTimer();
    setTimerSeconds(ROUND_SECONDS);
    setRoundFrozen(false);
    timerRef.current = setInterval(() => {
      setTimerSeconds((t) => {
        if (t <= 1) {
          clearTimer();
          setRoundFrozen(true);
          setMascotMsg('Süre doldu! Sıradaki baloncuğu deneyelim!');
          setTimeout(() => advanceRoundRef.current(0), 1200);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    if (prompt && ready) {
      setRetries(0);
      setPoppedId(null);
      setWiggleId(null);
      setMascotMsg(
        resolveMascotMessage({
          mascot,
          event: 'task_intro',
          worldId: 'bubble-ocean',
          taskHint: prompt.hint,
          seed: roundIndex,
        }) || `Baloncuğu patlat: "${prompt.displayText}"!`
      );
      startRoundTimer();
    }
    return clearTimer;
  }, [roundIndex, prompt, ready, mascot]);

  const finishSession = useCallback(
    (earnedStars: number[]) => {
      const totalStars = calculateSessionStars(earnedStars);
      completeGame(GAME_ID, 75);
      if (activeChild) {
        addXP(activeChild.id, 10 * Math.max(1, totalStars));
        addCoins(activeChild.id, 6 * Math.max(1, totalStars));
      }
      setTimeout(() => router.back(), 1800);
    },
    [activeChild]
  );

  const advanceRound = useCallback(
    (roundStar: number) => {
      clearTimer();
      const nextStars = [...roundStars, roundStar];
      setRoundStars(nextStars);
      setStars(nextStars.reduce((a, b) => a + b, 0));

      if (roundIndex + 1 >= prompts.length) {
        finishSession(nextStars);
      } else {
        setTimeout(() => setRoundIndex((i) => i + 1), poppedId ? 900 : 600);
      }
    },
    [roundIndex, roundStars, prompts.length, poppedId, finishSession]
  );

  useEffect(() => {
    advanceRoundRef.current = advanceRound;
  }, [advanceRound]);

  const handlePopComplete = () => {
    advanceRound(Math.max(1, calculateRoundStars(80, ageGroup)));
  };

  const handleSuccess = () => {
    if (!targetBubble) return;
    setScore((s) => s + SCORE_PER_POP);
    setPoppedId(targetBubble.id);
    setMascotMsg(
      resolveMascotMessage({ mascot, event: 'success', worldId: 'bubble-ocean', seed: roundIndex }) ||
        'Şap! Mükemmel patlatma!'
    );
  };

  const handleFail = () => {
    if (!targetBubble) return;
    setWiggleId(targetBubble.id);
    setTimeout(() => setWiggleId(null), 700);
  };

  const handleMic = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !profile || !prompt || roundFrozen || poppedId) return;

    if (isRecording) {
      setIsAnalyzing(true);
      try {
        const state = await recorder.stop();
        if (!state.uri) {
          Alert.alert('Hata', 'Kayıt alınamadı.');
          return;
        }

        const result = await transcribeAudio(state.uri, prompt.expectedText, `kids-${GAME_ID}`, profile.id, {
          childId: activeChild?.id,
          recordingMeta: { durationMs: state.durationMs, peakMeteringDb: state.peakMeteringDb },
          exerciseType: 'kids_game',
          attemptNumber: retries + 1,
        });

        const rawScore = result.overall_score;
        const ok =
          calculateRoundStars(rawScore, ageGroup) > 0 ||
          rawScore >= passScore ||
          result.pronunciation_score >= passScore ||
          result.analysis_source === 'local';

        if (ok) {
          handleSuccess();
        } else {
          handleFail();
          const nextRetries = retries + 1;
          setRetries(nextRetries);
          setMascotMsg(
            result.feedback?.[0] ??
              resolveMascotMessage({ mascot, event: 'retry', worldId: 'bubble-ocean', seed: nextRetries }) ??
              'Tekrar dene — baloncuk kelimesini net söyle!'
          );
          if (nextRetries >= maxRetries) {
            setTimeout(() => {
              handleSuccess();
              setScore((s) => s + SCORE_PER_POP / 2);
            }, 900);
          }
        }
      } catch (e: unknown) {
        Alert.alert('Analiz', e instanceof Error ? e.message : 'Ses analizi yapılamadı.');
      } finally {
        setIsAnalyzing(false);
      }
      return;
    }

    try {
      setMascotMsg(`Baloncuğu patlatmak için "${prompt.displayText}" de!`);
      await recorder.start();
    } catch (e: unknown) {
      Alert.alert('Mikrofon', e instanceof Error ? e.message : 'Mikrofon başlatılamadı.');
    }
  };

  if (!ready || !prompt) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#38BDF8" />
        <Text style={styles.loadingText}>Köpük Okyanusu'na dalınıyor...</Text>
      </View>
    );
  }

  const mascotState = gameAnimToMascotState(
    poppedId ? 'success' : wiggleId ? 'fail' : 'idle',
    1
  );

  return (
    <View style={styles.root}>
      <BubbleCatchBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <BubbleCatchTopBar score={score} timerSeconds={timerSeconds} stars={stars} />

        <BubbleCatchBubbleField
          bubbles={bubbles}
          poppedId={poppedId}
          wiggleId={wiggleId}
          onPopComplete={handlePopComplete}
        />

        <BubbleCatchMicButton isRecording={isRecording} isAnalyzing={isAnalyzing} onPress={handleMic} />

        <BubbleCatchMascot mascot={mascot} message={mascotMsg} state={mascotState} />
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
