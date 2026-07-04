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
import { getSessionRoundCount, calculateRoundStars, calculateSessionStars } from '../../../../lib/kids/miniGameConfig';
import { resolveMascotMessage } from '../../../../lib/kids/mascot';
import { gameAnimToMascotState } from '../../../../hooks/useMascotBehavior';
import type { MascotType } from '@logora/shared/types/database';
import { RocketVoiceBackground } from './RocketVoiceBackground';
import { RocketVoiceTopBar } from './RocketVoiceTopBar';
import { RocketVoiceRocket, type RocketAnimState } from './RocketVoiceRocket';
import { RocketVoiceSoundMeter } from './RocketVoiceSoundMeter';
import { RocketVoiceTargetCard } from './RocketVoiceTargetCard';
import { RocketVoiceMicButton } from './RocketVoiceMicButton';
import { RocketVoiceMascot } from './RocketVoiceMascot';

const GAME_ID = 'rocket-voice' as const;

export function RocketVoiceScreen() {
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
  const [sessionStars, setSessionStars] = useState(0);
  const [roundStars, setRoundStars] = useState<number[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [fuelLevel, setFuelLevel] = useState(0);
  const [animState, setAnimState] = useState<RocketAnimState>('idle');
  const [mascotMsg, setMascotMsg] = useState('Sesi tutarak roketi güçlendir!');
  const [launchMode, setLaunchMode] = useState(false);
  const [ready, setReady] = useState(false);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const peakFuelRef = useRef(0);
  const prompt = prompts[roundIndex];

  useEffect(() => {
    const recorder = new AudioRecorder();
    recorderRef.current = recorder;
    const unsub = recorder.subscribe((s) => {
      setIsRecording(s.status === 'recording');
      if (s.status === 'recording') {
        const level = AudioRecorder.normalizeMeteringLevel(s.metering);
        setFuelLevel(level);
        peakFuelRef.current = Math.max(peakFuelRef.current, level);
        setAnimState('recording');
      }
    });
    setReady(true);
    return () => {
      unsub();
      recorder.cancel().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (prompt) {
      setRetries(0);
      setFuelLevel(0);
      peakFuelRef.current = 0;
      setAnimState('idle');
      setLaunchMode(false);
      setMascotMsg(
        resolveMascotMessage({
          mascot,
          event: 'task_intro',
          worldId: 'space-echo',
          taskHint: prompt.hint,
          seed: roundIndex,
        }) || 'Sesi tutarak roketi güçlendir!'
      );
    }
  }, [roundIndex, prompt, mascot]);

  const handlePause = () => {
    Alert.alert('Duraklatıldı', 'Derin bir nefes al!', [
      { text: 'Devam', style: 'cancel' },
      {
        text: 'Çık',
        style: 'destructive',
        onPress: () => {
          recorderRef.current?.cancel().catch(() => {});
          router.back();
        },
      },
    ]);
  };

  const advanceRound = useCallback(
    (stars: number) => {
      const nextStars = [...roundStars, stars];
      setRoundStars(nextStars);
      setSessionStars(nextStars.reduce((a, b) => a + b, 0));

      if (roundIndex + 1 >= prompts.length) {
        const total = calculateSessionStars(nextStars);
        const avgScore = 75;
        completeGame(GAME_ID, avgScore);
        if (activeChild) {
          addXP(activeChild.id, 12 * total);
          addCoins(activeChild.id, 8 * total);
        }
        setTimeout(() => router.back(), 2200);
      } else {
        setTimeout(() => setRoundIndex((i) => i + 1), 1600);
      }
    },
    [roundIndex, roundStars, prompts.length, activeChild]
  );

  const handleMic = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !profile || !prompt) return;

    if (isRecording) {
      setIsAnalyzing(true);
      setAnimState('analyzing');
      try {
        const state = await recorder.stop();
        if (!state.uri) {
          Alert.alert('Hata', 'Kayıt alınamadı.');
          setAnimState('idle');
          return;
        }

        const result = await transcribeAudio(state.uri, prompt.expectedText, `kids-${GAME_ID}`, profile.id, {
          childId: activeChild?.id,
          recordingMeta: { durationMs: state.durationMs, peakMeteringDb: state.peakMeteringDb },
          exerciseType: 'kids_game',
          attemptNumber: retries + 1,
        });

        const score = result.overall_score;
        const rawStars = calculateRoundStars(score, ageGroup);
        const sustained = peakFuelRef.current >= 0.35 || state.durationMs >= 800;
        const ok =
          sustained &&
          (rawStars > 0 || score >= passScore || result.pronunciation_score >= passScore || result.analysis_source === 'local');

        if (ok) {
          setLaunchMode(true);
          setAnimState('success');
          setMascotMsg(
            resolveMascotMessage({ mascot, event: 'success', worldId: 'space-echo', seed: roundIndex }) ||
              'Fırlat! Harika ses!'
          );
          const stars = Math.max(rawStars, 1);
          setTimeout(() => advanceRound(stars), 1400);
        } else {
          setAnimState('fail');
          const nextRetries = retries + 1;
          setRetries(nextRetries);
          setFuelLevel(0);
          peakFuelRef.current = 0;
          setMascotMsg(
            !sustained
              ? 'Göstergeyi doldurmak için sesi daha uzun tut!'
              : result.feedback?.[0] ??
                  resolveMascotMessage({ mascot, event: 'retry', worldId: 'space-echo', seed: nextRetries }) ??
                  'Tekrar dene — sesi uzat!'
          );
          if (nextRetries >= maxRetries) {
            setTimeout(() => {
              setAnimState('success');
              setLaunchMode(true);
              advanceRound(1);
            }, 1200);
          } else {
            setTimeout(() => setAnimState('idle'), 900);
          }
        }
      } catch (e: unknown) {
        Alert.alert('Analiz', e instanceof Error ? e.message : 'Ses analizi yapılamadı.');
        setAnimState('idle');
      } finally {
        setIsAnalyzing(false);
      }
      return;
    }

    try {
      peakFuelRef.current = 0;
      setFuelLevel(0);
      setAnimState('recording');
      setMascotMsg('Devam et! Sesi sabit tut!');
      await recorder.start();
    } catch (e: unknown) {
      Alert.alert('Mikrofon', e instanceof Error ? e.message : 'Mikrofon başlatılamadı.');
    }
  };

  if (!ready || !prompt) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#818CF8" />
        <Text style={styles.loadingText}>Fırlatma rampası hazırlanıyor...</Text>
      </View>
    );
  }

  const sessionProgress = prompts.length > 0 ? (roundIndex + (animState === 'success' ? 1 : 0)) / prompts.length : 0;
  const mascotState = gameAnimToMascotState(animState === 'success' ? 'success' : animState === 'fail' ? 'fail' : 'idle', 1);

  return (
    <View style={styles.root}>
      <RocketVoiceBackground launchMode={launchMode} />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <RocketVoiceTopBar
          progress={sessionProgress}
          stars={sessionStars}
          roundLabel={`${roundIndex + 1}/${prompts.length}`}
          onPause={handlePause}
        />

        <View style={styles.center}>
          <View style={styles.rocketRow}>
            <RocketVoiceSoundMeter level={fuelLevel} isActive={isRecording || animState === 'recording'} />
            <RocketVoiceRocket animState={animState} fuelLevel={fuelLevel} />
            <View style={styles.meterSpacer} />
          </View>

          <RocketVoiceTargetCard
            targetSound={prompt.displayText}
            hint={prompt.hint}
            listening={isRecording}
          />
        </View>

        <RocketVoiceMicButton isRecording={isRecording} isAnalyzing={isAnalyzing} onPress={handleMic} />

        <RocketVoiceMascot mascot={mascot} message={mascotMsg} state={mascotState} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1E1B4B' },
  safe: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1E1B4B' },
  loadingText: { marginTop: 12, color: '#C7D2FE', fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center' },
  rocketRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 16,
    gap: 8,
  },
  meterSpacer: { width: 56 },
});
