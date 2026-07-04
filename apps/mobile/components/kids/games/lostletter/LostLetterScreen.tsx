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
import { getSessionRoundCount, calculateRoundStars, calculateSessionStars } from '../../../../lib/kids/miniGameConfig';
import { resolveMascotMessage } from '../../../../lib/kids/mascot';
import { gameAnimToMascotState } from '../../../../hooks/useMascotBehavior';
import type { MascotType } from '@logora/shared/types/database';
import { LostLetterBackground } from './LostLetterBackground';
import { LostLetterTopBar } from './LostLetterTopBar';
import { LostLetterForest } from './LostLetterForest';
import { LostLetterAlphabetTree } from './LostLetterAlphabetTree';
import { LostLetterMicButton } from './LostLetterMicButton';
import { LostLetterMascot } from './LostLetterMascot';
import {
  buildLostLetterRounds,
  extractLetterChar,
  type LetterForestState,
} from './lostLetterUtils';

const GAME_ID = 'lost-letter' as const;
const WORLD_ID = 'whisper-forest' as const;

export function LostLetterScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { activeChild, addXP, addCoins } = useChildStore();
  const { completeGame } = useKidsProgressStore();

  const game = getGame(GAME_ID);
  const ageGroup = getAgeGroup(activeChild?.age ?? 7);
  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const basePrompts = game.prompts[ageGroup];
  const sessionCount = getSessionRoundCount(basePrompts.length, ageGroup);
  const rounds = useMemo(() => buildLostLetterRounds(basePrompts, sessionCount), [basePrompts, sessionCount]);
  const passScore = getPassScore(ageGroup);
  const maxRetries = getMaxRetries(ageGroup);

  const [roundIndex, setRoundIndex] = useState(0);
  const [retries, setRetries] = useState(0);
  const [roundStars, setRoundStars] = useState<number[]>([]);
  const [rescuedLetters, setRescuedLetters] = useState<string[]>([]);
  const [incomingLetter, setIncomingLetter] = useState<string | null>(null);
  const [letterState, setLetterState] = useState<LetterForestState>('sparkling');
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [mascotMsg, setMascotMsg] = useState('Kayıp harfleri bulmak için gece ormanında ara!');
  const [roundLocked, setRoundLocked] = useState(false);
  const [ready, setReady] = useState(false);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const round = rounds[roundIndex];
  const letterChar = round ? extractLetterChar(round) : '';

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
      setLetterState('sparkling');
      setRoundLocked(false);
      setIncomingLetter(null);
      setMascotMsg(
        resolveMascotMessage({
          mascot,
          event: 'task_intro',
          worldId: WORLD_ID,
          taskHint: round.hint,
          seed: roundIndex,
        }) || 'Parlayan harfe dokun, sonra sesli söyle!'
      );
    }
  }, [roundIndex, round, ready, mascot]);

  const finishSession = useCallback(
    (earnedStars: number[]) => {
      const totalStars = calculateSessionStars(earnedStars);
      completeGame(GAME_ID, 78);
      if (activeChild) {
        addXP(activeChild.id, 10 * Math.max(1, totalStars));
        addCoins(activeChild.id, 6 * Math.max(1, totalStars));
      }
      setMascotMsg('Tüm harfler kurtarıldı! Alfabe ağacı parlıyor!');
      setTimeout(() => router.back(), 2000);
    },
    [activeChild, completeGame, addXP, addCoins, router]
  );

  const advanceRound = useCallback(
    (roundStar: number) => {
      const nextStars = [...roundStars, roundStar];
      setRoundStars(nextStars);

      if (roundIndex + 1 >= rounds.length) {
        finishSession(nextStars);
      } else {
        setTimeout(() => setRoundIndex((i) => i + 1), 1100);
      }
    },
    [roundIndex, roundStars, rounds.length, finishSession]
  );

  const handleTapLetter = () => {
    if (roundLocked || letterState !== 'sparkling') return;
    setLetterState('selected');
    setMascotMsg(`Bulduk! Şimdi mikrofona "${letterChar}" de!`);
  };

  const hideAndRetry = () => {
    setLetterState('hiding');
    setMascotMsg('Harf yine saklandı! Parlayanı bul...');
    setTimeout(() => {
      setLetterState('sparkling');
      setRoundLocked(false);
      setMascotMsg('İşte burada — harfe dokun ve tekrar dene!');
    }, 1400);
  };

  const handleMic = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !profile || !round || roundLocked || letterState !== 'selected') return;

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
        const letterOk =
          transcript.includes(letterChar.toLowerCase()) ||
          transcript.includes(round.expectedText.toLowerCase()) ||
          calculateRoundStars(score, ageGroup) > 0 ||
          score >= passScore ||
          result.pronunciation_score >= passScore ||
          result.analysis_source === 'local';

        setRoundLocked(true);

        if (letterOk) {
          setLetterState('rescued');
          setIncomingLetter(letterChar);
          setRescuedLetters((prev) => [...prev, letterChar]);
          setMascotMsg(
            resolveMascotMessage({ mascot, event: 'success', worldId: WORLD_ID, seed: roundIndex }) ||
              `${letterChar} joins the alphabet tree!`
          );
          advanceRound(Math.max(1, calculateRoundStars(score, ageGroup)));
        } else {
          const nextRetries = retries + 1;
          setRetries(nextRetries);
          setMascotMsg(
            result.feedback?.[0] ??
              resolveMascotMessage({ mascot, event: 'retry', worldId: WORLD_ID, seed: nextRetries }) ??
              `"${letterChar}" kelimesini net söylemeyi tekrar dene!`
          );

          if (nextRetries >= maxRetries) {
            setLetterState('rescued');
            setIncomingLetter(letterChar);
            setRescuedLetters((prev) => [...prev, letterChar]);
            setTimeout(() => advanceRound(1), 900);
          } else {
            hideAndRetry();
          }
        }
      } catch (e: unknown) {
        Alert.alert('Analiz', e instanceof Error ? e.message : 'Ses analizi yapılamadı.');
        setRoundLocked(false);
        setLetterState('selected');
      } finally {
        setIsAnalyzing(false);
      }
      return;
    }

    try {
      setMascotMsg(`"${letterChar}" de!`);
      await recorder.start();
    } catch (e: unknown) {
      Alert.alert('Mikrofon', e instanceof Error ? e.message : 'Mikrofon başlatılamadı.');
    }
  };

  if (!ready || !round) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#34D399" />
        <Text style={styles.loadingText}>Fısıltı Ormanı'na giriliyor...</Text>
      </View>
    );
  }

  const mascotState = gameAnimToMascotState(
    letterState === 'rescued' ? 'success' : letterState === 'hiding' ? 'retry' : isRecording ? 'recording' : 'idle',
    1
  );

  return (
    <View style={styles.root}>
      <LostLetterBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <LostLetterTopBar foundCount={rescuedLetters.length} totalCount={rounds.length} />

          <LostLetterForest
            letter={letterChar}
            forestX={round.forestX}
            forestY={round.forestY}
            state={letterState}
            onTapLetter={handleTapLetter}
            disabled={roundLocked}
          />

          <LostLetterAlphabetTree rescuedLetters={rescuedLetters} incomingLetter={incomingLetter} />
        </ScrollView>

        <LostLetterMicButton
          isRecording={isRecording}
          isAnalyzing={isAnalyzing}
          enabled={letterState === 'selected' && !roundLocked}
          letter={letterChar}
          onPress={handleMic}
        />

        <LostLetterMascot
          mascot={mascot}
          message={mascotMsg}
          state={mascotState}
          searchX={round.forestX}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#022C22' },
  safe: { flex: 1 },
  scroll: { paddingBottom: 130 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#022C22' },
  loadingText: { marginTop: 12, color: '#6EE7B7', fontWeight: '700' },
});
