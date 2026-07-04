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
import { getSessionRoundCount, calculateRoundStars } from '../../../../lib/kids/miniGameConfig';
import { resolveMascotMessage, getMascotSpeechRate } from '../../../../lib/kids/mascot';
import { gameAnimToMascotState } from '../../../../hooks/useMascotBehavior';
import type { MascotType } from '@logora/shared/types/database';
import { StoryKeeperBackground } from './StoryKeeperBackground';
import { StoryKeeperTopBar } from './StoryKeeperTopBar';
import { StoryKeeperMagicBook, type BookState } from './StoryKeeperMagicBook';
import { StoryKeeperMicButton } from './StoryKeeperMicButton';
import { StoryKeeperMascot } from './StoryKeeperMascot';
import { buildStoryRounds } from './storyRoundUtils';

const GAME_ID = 'story-keeper' as const;

export function StoryKeeperScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { activeChild, addXP, addCoins } = useChildStore();
  const { completeGame } = useKidsProgressStore();

  const game = getGame(GAME_ID);
  const ageGroup = getAgeGroup(activeChild?.age ?? 7);
  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const basePrompts = game.prompts[ageGroup];
  const sessionCount = getSessionRoundCount(basePrompts.length, ageGroup);
  const rounds = useMemo(() => buildStoryRounds(ageGroup, basePrompts, sessionCount), [ageGroup, basePrompts, sessionCount]);
  const passScore = getPassScore(ageGroup);
  const maxRetries = getMaxRetries(ageGroup);

  const [roundIndex, setRoundIndex] = useState(0);
  const [retries, setRetries] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [filledWord, setFilledWord] = useState<string | undefined>();
  const [bookState, setBookState] = useState<BookState>('idle');
  const [mascotMsg, setMascotMsg] = useState('Hikâyeyi dinle, sonra eksik kelimeyi söyle!');
  const [isReading, setIsReading] = useState(false);
  const [roundLocked, setRoundLocked] = useState(false);
  const [ready, setReady] = useState(false);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const round = rounds[roundIndex];

  const readStoryLine = useCallback(() => {
    if (!round) return;
    setIsReading(true);
    const fullLine = `${round.before}${round.correctWord}${round.after}`.replace(/\s+/g, ' ').trim();
    speakText(fullLine, { language: 'tr-TR', rate: getMascotSpeechRate(mascot) * 0.88 });
    setMascotMsg(`"...${round.line.replace('___', '...')}" — hangi kelime eksik?`);
    setTimeout(() => setIsReading(false), 2000);
  }, [round, mascot]);

  useEffect(() => {
    const recorder = new AudioRecorder();
    recorderRef.current = recorder;
    const unsub = recorder.subscribe((s) => {
      setIsRecording(s.status === 'recording');
      if (s.status === 'recording') setBookState('recording');
    });
    setReady(true);
    return () => {
      unsub();
      recorder.cancel().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (round && ready) {
      setRetries(0);
      setFilledWord(undefined);
      setBookState('idle');
      setRoundLocked(false);
      setMascotMsg(
        resolveMascotMessage({
          mascot,
          event: 'task_intro',
          worldId: 'magic-library',
          taskHint: round.hint,
          seed: roundIndex,
        }) || 'Bu hikâye sayfasını tamamlayabilir misin?'
      );
      const t = setTimeout(() => readStoryLine(), 500);
      return () => clearTimeout(t);
    }
  }, [roundIndex, round, ready, mascot]);

  const finishSession = useCallback(() => {
    completeGame(GAME_ID, 80);
    if (activeChild) {
      addXP(activeChild.id, 16);
      addCoins(activeChild.id, 12);
    }
    setTimeout(() => router.back(), 2000);
  }, [activeChild, completeGame, addXP, addCoins, router]);

  const advanceRound = useCallback(() => {
    if (roundIndex + 1 >= rounds.length) {
      setBookState('glow');
      setMascotMsg('Hikâye tamamlandı! Ne büyülü bir masal!');
      finishSession();
    } else {
      setTimeout(() => setRoundIndex((i) => i + 1), 1400);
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
          setBookState('idle');
          return;
        }

        const result = await transcribeAudio(state.uri, round.expectedText, `kids-${GAME_ID}`, profile.id, {
          childId: activeChild?.id,
          recordingMeta: { durationMs: state.durationMs, peakMeteringDb: state.peakMeteringDb },
          exerciseType: 'kids_game',
          attemptNumber: retries + 1,
        });

        const score = result.overall_score;
        const transcript = (result.transcript ?? '').trim().toLowerCase();
        const ok =
          transcript.includes(round.correctWord.toLowerCase()) ||
          calculateRoundStars(score, ageGroup) > 0 ||
          score >= passScore ||
          result.pronunciation_score >= passScore ||
          result.analysis_source === 'local';

        setRoundLocked(true);

        if (ok) {
          setFilledWord(round.correctWord);
          setBookState('glow');
          setMascotMsg(
            resolveMascotMessage({ mascot, event: 'success', worldId: 'magic-library', seed: roundIndex }) ||
              'Kitap parladı! Mükemmel kelime!'
          );
          advanceRound();
        } else {
          setFilledWord(transcript.split(' ')[0] || '?');
          setBookState('shake');
          const nextRetries = retries + 1;
          setRetries(nextRetries);
          setMascotMsg(
            result.feedback?.[0] ??
              resolveMascotMessage({ mascot, event: 'retry', worldId: 'magic-library', seed: nextRetries }) ??
              'Sayfa sallandı! Eksik kelimeyi tekrar dene.'
          );

          if (nextRetries >= maxRetries) {
            setTimeout(() => {
              setFilledWord(round.correctWord);
              setBookState('glow');
              advanceRound();
            }, 1100);
          } else {
            setTimeout(() => {
              setFilledWord(undefined);
              setBookState('idle');
              setRoundLocked(false);
              readStoryLine();
            }, 1000);
          }
        }
      } catch (e: unknown) {
        Alert.alert('Analiz', e instanceof Error ? e.message : 'Ses analizi yapılamadı.');
        setBookState('idle');
        setRoundLocked(false);
      } finally {
        setIsAnalyzing(false);
      }
      return;
    }

    try {
      setMascotMsg(`Hikâyeyi tamamlamak için "${round.correctWord}" de!`);
      await recorder.start();
    } catch (e: unknown) {
      Alert.alert('Mikrofon', e instanceof Error ? e.message : 'Mikrofon başlatılamadı.');
    }
  };

  if (!ready || !round) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#A78BFA" />
        <Text style={styles.loadingText}>Sihirli Kütüphane açılıyor...</Text>
      </View>
    );
  }

  const mascotState = gameAnimToMascotState(
    bookState === 'glow' ? 'success' : bookState === 'shake' ? 'fail' : 'idle',
    1
  );

  return (
    <View style={styles.root}>
      <StoryKeeperBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <StoryKeeperTopBar pageIndex={roundIndex} totalPages={rounds.length} />

        <StoryKeeperMagicBook
          before={round.before}
          after={round.after}
          filledWord={filledWord}
          bookState={bookState}
        />

        <StoryKeeperMicButton isRecording={isRecording} isAnalyzing={isAnalyzing} onPress={handleMic} />

        <StoryKeeperMascot mascot={mascot} message={mascotMsg} state={mascotState} reading={isReading} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#2E1065' },
  safe: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#2E1065' },
  loadingText: { marginTop: 12, color: '#DDD6FE', fontWeight: '700' },
});
