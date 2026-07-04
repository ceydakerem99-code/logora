import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../../../stores/authStore';
import { useChildStore } from '../../../../stores/childStore';
import { useKidsProgressStore } from '../../../../stores/kidsProgressStore';
import { AudioRecorder } from '../../../../lib/audioRecorder';
import { transcribeAudio } from '../../../../lib/voiceAnalysis';
import { getGame } from '../../../../lib/kids/games';
import { getWorld } from '../../../../lib/kids/worlds';
import { getAgeGroup, getMaxRetries, getPassScore } from '../../../../lib/kids/ageConfig';
import { getSessionRoundCount, calculateRoundStars } from '../../../../lib/kids/miniGameConfig';
import { resolveMascotMessage } from '../../../../lib/kids/mascot';
import { gameAnimToMascotState } from '../../../../hooks/useMascotBehavior';
import type { MascotType } from '@logora/shared/types/database';
import { HiddenChestBackground } from './HiddenChestBackground';
import { HiddenChestTopBar } from './HiddenChestTopBar';
import { HiddenChestMap, type SpotState } from './HiddenChestMap';
import { HiddenChestClueCard } from './HiddenChestClueCard';
import { HiddenChestOpening } from './HiddenChestOpening';
import { HiddenChestMicButton } from './HiddenChestMicButton';
import { HiddenChestMascot } from './HiddenChestMascot';
import { buildChestHuntSession, resolveWorldId } from './chestHuntUtils';

const GAME_ID = 'hidden-chest' as const;

export function HiddenChestScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ worldId?: string }>();
  const worldId = resolveWorldId(params.worldId);
  const world = getWorld(worldId);

  const { profile } = useAuthStore();
  const { activeChild, addXP, addCoins } = useChildStore();
  const { completeGame, findChest } = useKidsProgressStore();

  const game = getGame(GAME_ID);
  const ageGroup = getAgeGroup(activeChild?.age ?? 7);
  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const basePrompts = game.prompts[ageGroup];
  const sessionCount = getSessionRoundCount(basePrompts.length, ageGroup);
  const rounds = useMemo(
    () => buildChestHuntSession(worldId, basePrompts, sessionCount),
    [worldId, basePrompts, sessionCount]
  );
  const passScore = getPassScore(ageGroup);
  const maxRetries = getMaxRetries(ageGroup);

  const [roundIndex, setRoundIndex] = useState(0);
  const [retries, setRetries] = useState(0);
  const [spotStates, setSpotStates] = useState<Record<string, SpotState>>({});
  const [showHint, setShowHint] = useState(false);
  const [openingChest, setOpeningChest] = useState<(typeof rounds)[0]['chest'] | null>(null);
  const [showOpening, setShowOpening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [mascotMsg, setMascotMsg] = useState('Haritayı keşfet ve konuşma ipuçlarını çöz!');
  const [roundLocked, setRoundLocked] = useState(false);
  const [ready, setReady] = useState(false);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const round = rounds[roundIndex];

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
      setShowHint(false);
      setRoundLocked(false);
      setMascotMsg(
        resolveMascotMessage({
          mascot,
          event: 'task_intro',
          worldId,
          taskHint: round.mapHint,
          seed: roundIndex,
        }) || round.clueText
      );
    }
  }, [roundIndex, round, mascot, worldId]);

  const finishSession = useCallback(() => {
    completeGame(GAME_ID, 75);
    if (activeChild) {
      addXP(activeChild.id, 14);
      addCoins(activeChild.id, 10);
    }
    setTimeout(() => router.back(), 2000);
  }, [activeChild, completeGame, addXP, addCoins, router]);

  const advanceRound = useCallback(() => {
    if (roundIndex + 1 >= rounds.length) {
      setMascotMsg('Tüm hazineler bulundu! Ne harika bir kaşif!');
      finishSession();
    } else {
      setTimeout(() => setRoundIndex((i) => i + 1), 400);
    }
  }, [roundIndex, rounds.length, finishSession]);

  const handleOpeningComplete = () => {
    setShowOpening(false);
    setOpeningChest(null);
    setSpotStates((prev) => ({
      ...prev,
      [round.chest.id]: 'opened',
    }));
    advanceRound();
  };

  const mapSpots = rounds.map((r, i) => ({
    chest: r.chest,
    state: spotStates[r.chest.id] ?? (i < roundIndex ? 'opened' : 'hidden'),
    isCurrent: i === roundIndex,
  }));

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
        const transcript = (result.transcript ?? '').toLowerCase();
        const wordOk =
          transcript.includes(round.targetWord.toLowerCase()) ||
          calculateRoundStars(score, ageGroup) > 0 ||
          score >= passScore ||
          result.pronunciation_score >= passScore ||
          result.analysis_source === 'local';

        setRoundLocked(true);

        if (wordOk) {
          setShowHint(false);
          setSpotStates((prev) => ({ ...prev, [round.chest.id]: 'revealed' }));
          setMascotMsg('Hazine bulundu! Sandık açılıyor...');
          findChest(round.chest.id);
          setTimeout(() => {
            setOpeningChest(round.chest);
            setShowOpening(true);
          }, 600);
        } else {
          setShowHint(true);
          const nextRetries = retries + 1;
          setRetries(nextRetries);
          setMascotMsg(
            result.feedback?.[0] ??
              resolveMascotMessage({ mascot, event: 'retry', worldId, seed: nextRetries }) ??
              `İpucu: ${round.mapHint}`
          );

          if (nextRetries >= maxRetries) {
            setSpotStates((prev) => ({ ...prev, [round.chest.id]: 'revealed' }));
            setTimeout(() => {
              findChest(round.chest.id);
              setOpeningChest(round.chest);
              setShowOpening(true);
            }, 800);
          } else {
            setTimeout(() => setRoundLocked(false), 700);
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
      setMascotMsg(round.clueText);
      await recorder.start();
    } catch (e: unknown) {
      Alert.alert('Mikrofon', e instanceof Error ? e.message : 'Mikrofon başlatılamadı.');
    }
  };

  if (!ready || !round) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#EAB308" />
        <Text style={styles.loadingText}>Hazine avı hazırlanıyor...</Text>
      </View>
    );
  }

  const mascotState = gameAnimToMascotState(showOpening ? 'success' : showHint ? 'retry' : 'idle', 1);
  const mascotX = Math.max(0.08, round.chest.mapX - 0.12);
  const mascotY = Math.min(0.75, round.chest.mapY + 0.08);

  return (
    <View style={styles.root}>
      <HiddenChestBackground worldId={worldId} />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <HiddenChestTopBar clueIndex={roundIndex} totalClues={rounds.length} worldName={world.title} />

          <View style={styles.mapWrap}>
            <HiddenChestMap spots={mapSpots} accentColor={world.accentColor} />
            <HiddenChestMascot
              mascot={mascot}
              message={mascotMsg}
              state={mascotState}
              exploreX={mascotX}
              exploreY={mascotY}
            />
          </View>

          <HiddenChestClueCard clueText={round.clueText} hint={round.mapHint} showHint={showHint} />
        </ScrollView>

        <HiddenChestMicButton isRecording={isRecording} isAnalyzing={isAnalyzing} onPress={handleMic} />
      </SafeAreaView>

      <HiddenChestOpening visible={showOpening} chest={openingChest} onComplete={handleOpeningComplete} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1E1B4B' },
  safe: { flex: 1 },
  scroll: { paddingBottom: 120 },
  mapWrap: { position: 'relative', marginTop: 8, height: 260 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1E1B4B' },
  loadingText: { marginTop: 12, color: '#FDE68A', fontWeight: '700' },
});
