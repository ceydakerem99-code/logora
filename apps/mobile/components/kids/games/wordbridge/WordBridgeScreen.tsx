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
import { WordBridgeBackground } from './WordBridgeBackground';
import { WordBridgeTopBar } from './WordBridgeTopBar';
import { WordBridgeSentenceCard } from './WordBridgeSentenceCard';
import { WordBridgeOptions } from './WordBridgeOptions';
import { WordBridgeBridge, type BridgePieceState } from './WordBridgeBridge';
import { WordBridgeMicButton } from './WordBridgeMicButton';
import { WordBridgeMascot } from './WordBridgeMascot';
import { buildBridgeRounds, findSpokenOption } from './bridgeRoundUtils';

const GAME_ID = 'word-bridge' as const;

function buildInitialPieces(total: number): Array<{ id: string; state: BridgePieceState }> {
  return Array.from({ length: total }, (_, i) => ({ id: `piece-${i}`, state: 'missing' as BridgePieceState }));
}

export function WordBridgeScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { activeChild, addXP, addCoins } = useChildStore();
  const { completeGame } = useKidsProgressStore();

  const game = getGame(GAME_ID);
  const ageGroup = getAgeGroup(activeChild?.age ?? 7);
  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const basePrompts = game.prompts[ageGroup];
  const sessionCount = getSessionRoundCount(basePrompts.length, ageGroup);
  const rounds = useMemo(() => buildBridgeRounds(ageGroup, basePrompts, sessionCount), [ageGroup, basePrompts, sessionCount]);
  const passScore = getPassScore(ageGroup);
  const maxRetries = getMaxRetries(ageGroup);

  const [roundIndex, setRoundIndex] = useState(0);
  const [retries, setRetries] = useState(0);
  const [bridgePieces, setBridgePieces] = useState(0);
  const [pieceStates, setPieceStates] = useState(() => buildInitialPieces(sessionCount));
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | undefined>();
  const [mascotMsg, setMascotMsg] = useState('Cümleyi tamamla ve köprüyü inşa et!');
  const [mascotJump, setMascotJump] = useState(false);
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
      setSelectedWord(undefined);
      setRoundLocked(false);
      setMascotJump(false);
      setMascotMsg(
        resolveMascotMessage({
          mascot,
          event: 'task_intro',
          worldId: 'candy-kingdom',
          taskHint: round.hint,
          seed: roundIndex,
        }) || `Kelimeyi söyle: "${round.correctWord}"`
      );
    }
  }, [roundIndex, round, mascot]);

  const finishSession = useCallback(() => {
    completeGame(GAME_ID, 75);
    if (activeChild) {
      addXP(activeChild.id, 14);
      addCoins(activeChild.id, 10);
    }
    setTimeout(() => router.back(), 2200);
  }, [activeChild, completeGame, addXP, addCoins, router]);

  const advanceRound = useCallback(() => {
    if (roundIndex + 1 >= rounds.length) {
      setMascotJump(true);
      finishSession();
    } else {
      setTimeout(() => setRoundIndex((i) => i + 1), 1200);
    }
  }, [roundIndex, rounds.length, finishSession]);

  const setPieceState = (index: number, state: BridgePieceState) => {
    setPieceStates((prev) => prev.map((p, i) => (i === index ? { ...p, state } : p)));
  };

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
        const spoken = findSpokenOption(round.options, result.transcript ?? '');
        const ok =
          spoken?.toLowerCase() === round.correctWord.toLowerCase() ||
          calculateRoundStars(score, ageGroup) > 0 ||
          score >= passScore ||
          result.pronunciation_score >= passScore ||
          result.analysis_source === 'local';

        setRoundLocked(true);

        if (ok) {
          setSelectedWord(round.correctWord);
          setPieceState(roundIndex, 'forming');
          setTimeout(() => {
            setPieceState(roundIndex, 'solid');
            setBridgePieces((b) => b + 1);
            setMascotJump(true);
            setMascotMsg(
              resolveMascotMessage({ mascot, event: 'success', worldId: 'candy-kingdom', seed: roundIndex }) ||
                'Tatlı! Yeni bir köprü parçası!'
            );
            advanceRound();
          }, 700);
        } else {
          const wrongWord = spoken && spoken.toLowerCase() !== round.correctWord.toLowerCase() ? spoken : round.correctWord;
          setSelectedWord(wrongWord);
          setPieceState(roundIndex, 'melting');
          setMascotMsg(
            result.feedback?.[0] ??
              resolveMascotMessage({ mascot, event: 'retry', worldId: 'candy-kingdom', seed: retries }) ??
              'Parça eridi! Tekrar dene!'
          );
          const nextRetries = retries + 1;
          setRetries(nextRetries);

          if (nextRetries >= maxRetries) {
            setTimeout(() => {
              setSelectedWord(round.correctWord);
              setPieceState(roundIndex, 'solid');
              setBridgePieces((b) => b + 1);
              setMascotJump(true);
              advanceRound();
            }, 1000);
          } else {
            setTimeout(() => {
              setPieceState(roundIndex, 'missing');
              setSelectedWord(undefined);
              setRoundLocked(false);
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
      setMascotMsg(`Köprüyü inşa etmek için "${round.correctWord}" de!`);
      await recorder.start();
    } catch (e: unknown) {
      Alert.alert('Mikrofon', e instanceof Error ? e.message : 'Mikrofon başlatılamadı.');
    }
  };

  if (!ready || !round) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#F472B6" />
        <Text style={styles.loadingText}>Şeker Krallığı'na giriliyor...</Text>
      </View>
    );
  }

  const bridgeComplete = bridgePieces >= rounds.length;
  const mascotState = gameAnimToMascotState(
    bridgeComplete ? 'success' : pieceStates[roundIndex]?.state === 'melting' ? 'fail' : 'idle',
    1
  );

  return (
    <View style={styles.root}>
      <WordBridgeBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <WordBridgeTopBar
            missionIndex={roundIndex}
            totalMissions={rounds.length}
            bridgePieces={bridgePieces}
          />

          <WordBridgeBridge pieces={pieceStates} totalPieces={rounds.length} />

          <WordBridgeSentenceCard
            before={round.before}
            after={round.after}
            selectedWord={selectedWord}
            blankPulse={isRecording}
          />

          <WordBridgeOptions
            options={round.options}
            highlighted={selectedWord}
            disabled={roundLocked}
            onSelect={(word) => setSelectedWord(word)}
          />
        </ScrollView>

        <WordBridgeMicButton isRecording={isRecording} isAnalyzing={isAnalyzing} onPress={handleMic} />

        <WordBridgeMascot
          mascot={mascot}
          message={mascotMsg}
          state={mascotState}
          jumping={mascotJump}
          bridgeComplete={bridgeComplete}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#DB2777' },
  safe: { flex: 1 },
  scroll: { paddingBottom: 120 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#DB2777' },
  loadingText: { marginTop: 12, color: '#FCE7F3', fontWeight: '700' },
});
