import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator, Text } from 'react-native';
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
import { CrystalMatchBackground } from './CrystalMatchBackground';
import { CrystalMatchTopBar } from './CrystalMatchTopBar';
import { CrystalMatchCrystalGrid } from './CrystalMatchCrystalGrid';
import { CrystalMatchSoundPlayer } from './CrystalMatchSoundPlayer';
import { CrystalMatchMicButton } from './CrystalMatchMicButton';
import { CrystalMatchMascot } from './CrystalMatchMascot';
import { buildRoundCrystals, findMatchedCrystal } from './crystalRoundUtils';
import type { CrystalVisualState } from './CrystalMatchCrystal';

const GAME_ID = 'crystal-match' as const;

function buildIdleStates(crystals: ReturnType<typeof buildRoundCrystals>): Record<string, CrystalVisualState> {
  return Object.fromEntries(crystals.map((c) => [c.id, 'idle' as CrystalVisualState]));
}

export function CrystalMatchScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { activeChild, addXP, addCoins } = useChildStore();
  const { completeGame } = useKidsProgressStore();

  const game = getGame(GAME_ID);
  const ageGroup = getAgeGroup(activeChild?.age ?? 7);
  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const level = activeChild?.level ?? 1;
  const prompts = game.prompts[ageGroup].slice(0, getSessionRoundCount(game.prompts[ageGroup].length, ageGroup));
  const passScore = getPassScore(ageGroup);
  const maxRetries = getMaxRetries(ageGroup);

  const [roundIndex, setRoundIndex] = useState(0);
  const [retries, setRetries] = useState(0);
  const [stars, setStars] = useState(0);
  const [roundStars, setRoundStars] = useState<number[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPlayingSound, setIsPlayingSound] = useState(false);
  const [crystalStates, setCrystalStates] = useState<Record<string, CrystalVisualState>>({});
  const [mascotMsg, setMascotMsg] = useState('Orman sesini dinle!');
  const [ready, setReady] = useState(false);
  const [roundLocked, setRoundLocked] = useState(false);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const prompt = prompts[roundIndex];

  const crystals = useMemo(() => {
    if (!prompt) return [];
    return buildRoundCrystals(prompt, prompts, roundIndex);
  }, [prompt, prompts, roundIndex]);

  const targetCrystal = crystals.find((c) => c.isTarget);

  const playTargetSound = useCallback(() => {
    if (!prompt || !targetCrystal) return;
    setIsPlayingSound(true);
    setCrystalStates((prev) => {
      const next = { ...prev };
      crystals.forEach((c) => {
        next[c.id] = c.isTarget ? 'playing' : 'idle';
      });
      return next;
    });
    speakText(prompt.examplePronunciation ?? prompt.expectedText, {
      language: 'tr-TR',
      rate: getMascotSpeechRate(mascot) * 0.9,
    });
    setTimeout(() => {
      setIsPlayingSound(false);
      setCrystalStates(buildIdleStates(crystals));
    }, 1800);
  }, [prompt, targetCrystal, crystals, mascot]);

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
    if (prompt && ready && crystals.length > 0) {
      setRetries(0);
      setRoundLocked(false);
      setCrystalStates(buildIdleStates(crystals));
      setMascotMsg(
        resolveMascotMessage({
          mascot,
          event: 'task_intro',
          worldId: 'whisper-forest',
          taskHint: prompt.hint,
          seed: roundIndex,
        }) || 'Dinle, sonra kristali eşleştirmek için tekrarla!'
      );
      const t = setTimeout(() => playTargetSound(), 400);
      return () => clearTimeout(t);
    }
  }, [roundIndex, prompt, ready, crystals.length]);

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
    [activeChild, completeGame, addXP, addCoins, router]
  );

  const advanceRound = useCallback(
    (roundStar: number) => {
      const nextStars = [...roundStars, roundStar];
      setRoundStars(nextStars);
      setStars(nextStars.reduce((a, b) => a + b, 0));

      if (roundIndex + 1 >= prompts.length) {
        finishSession(nextStars);
      } else {
        setTimeout(() => setRoundIndex((i) => i + 1), 1400);
      }
    },
    [roundIndex, roundStars, prompts.length, finishSession]
  );

  const applyResultStates = (success: boolean, transcript?: string) => {
    if (!targetCrystal) return;
    const next: Record<string, CrystalVisualState> = {};

    if (success) {
      crystals.forEach((c) => {
        next[c.id] = c.isTarget ? 'correct' : 'dim';
      });
      return next;
    }

    const spoken = findMatchedCrystal(crystals, transcript ?? '');
    crystals.forEach((c) => {
      if (spoken && c.id === spoken.id && !c.isTarget) {
        next[c.id] = 'wrong';
      } else if (c.isTarget) {
        next[c.id] = 'idle';
      } else {
        next[c.id] = 'dim';
      }
    });
    if (!spoken) {
      crystals.forEach((c) => {
        next[c.id] = 'dim';
      });
    }
    return next;
  };

  const handleMic = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !profile || !prompt || !targetCrystal || roundLocked) return;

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

        const score = result.overall_score;
        const ok =
          calculateRoundStars(score, ageGroup) > 0 ||
          score >= passScore ||
          result.pronunciation_score >= passScore ||
          result.analysis_source === 'local';

        setCrystalStates(applyResultStates(ok, result.transcript) ?? buildIdleStates(crystals));
        setRoundLocked(true);

        if (ok) {
          setMascotMsg(
            resolveMascotMessage({ mascot, event: 'success', worldId: 'whisper-forest', seed: roundIndex }) ||
              'Kristal parladı! Mükemmel eşleşme!'
          );
          advanceRound(Math.max(1, calculateRoundStars(score, ageGroup)));
        } else {
          const nextRetries = retries + 1;
          setRetries(nextRetries);
          setMascotMsg(
            result.feedback?.[0] ??
              resolveMascotMessage({ mascot, event: 'retry', worldId: 'whisper-forest', seed: nextRetries }) ??
              'Kristal söndü — sesi tekrar dene!'
          );
          if (nextRetries >= maxRetries) {
            setCrystalStates(applyResultStates(true) ?? {});
            setTimeout(() => advanceRound(1), 1200);
          } else {
            setTimeout(() => {
              setRoundLocked(false);
              setCrystalStates(buildIdleStates(crystals));
              playTargetSound();
            }, 1200);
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
      setMascotMsg(`Kristali yakmak için "${prompt.displayText}" tekrarla!`);
      await recorder.start();
    } catch (e: unknown) {
      Alert.alert('Mikrofon', e instanceof Error ? e.message : 'Mikrofon başlatılamadı.');
    }
  };

  if (!ready || !prompt || crystals.length === 0) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#34D399" />
        <Text style={styles.loadingText}>Fısıltı Ormanı'na giriliyor...</Text>
      </View>
    );
  }

  const mascotState = gameAnimToMascotState(
    roundLocked && crystalStates[targetCrystal?.id ?? ''] === 'correct'
      ? 'success'
      : Object.values(crystalStates).includes('wrong')
        ? 'fail'
        : 'idle',
    1
  );

  return (
    <View style={styles.root}>
      <CrystalMatchBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <CrystalMatchTopBar
          level={level}
          roundIndex={roundIndex}
          totalRounds={prompts.length}
          stars={stars}
        />

        <CrystalMatchSoundPlayer
          isPlaying={isPlayingSound}
          soundLabel={prompt.displayText}
          onReplay={playTargetSound}
        />

        <CrystalMatchCrystalGrid crystals={crystals} crystalStates={crystalStates} />

        <CrystalMatchMicButton isRecording={isRecording} isAnalyzing={isAnalyzing} onPress={handleMic} />

        <CrystalMatchMascot mascot={mascot} message={mascotMsg} state={mascotState} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#064E3B' },
  safe: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#064E3B' },
  loadingText: { marginTop: 12, color: '#A7F3D0', fontWeight: '700' },
});
