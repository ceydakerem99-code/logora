import { useState, useEffect, useRef, useCallback, type ReactNode } from 'react';
import {
  View,
  Text,
  Pressable,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { speak as speakText } from '../../../lib/safeSpeech';
import { useAuthStore } from '../../stores/authStore';
import { useChildStore } from '../../stores/childStore';
import { useKidsProgressStore } from '../../stores/kidsProgressStore';
import { AudioRecorder } from '../../lib/audioRecorder';
import { transcribeAudio, getScoreLabel } from '../../lib/voiceAnalysis';
import { WaveformVisualizer } from '../WaveformVisualizer';
import { StorybookScene } from './StorybookScene';
import { MascotGuide } from './MascotGuide';
import {
  getGame,
  type GameId,
  type SpeechPrompt,
} from '../../lib/kids/games';
import { getWorld } from '../../lib/kids/worlds';
import { getAgeGroup, getPassScore, getMaxRetries, scalePromptCount } from '../../lib/kids/ageConfig';
import { KIDS_STORY } from '../../lib/kids/story';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../lib/kids/theme';

type MascotType = 'panda' | 'fox' | 'owl' | 'rabbit';

interface KidsGameShellProps {
  gameId: GameId;
  /** Custom 2.5D scene visuals — receives progress 0..1 */
  renderScene: (props: {
    prompt: SpeechPrompt;
    progress: number;
    score: number | null;
    passed: boolean;
    isRecording: boolean;
  }) => ReactNode;
}

export function KidsGameShell({ gameId, renderScene }: KidsGameShellProps) {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { activeChild, addXP, addCoins } = useChildStore();
  const { completeGame } = useKidsProgressStore();

  const game = getGame(gameId);
  const world = getWorld(game.worldId);
  const mascot = (activeChild?.mascot as MascotType) ?? 'panda';
  const age = activeChild?.age ?? 7;
  const ageGroup = getAgeGroup(age);
  const passScore = getPassScore(ageGroup);
  const maxRetries = getMaxRetries(ageGroup);

  const allPrompts = game.prompts[ageGroup];
  const promptCount = scalePromptCount(allPrompts.length, ageGroup);
  const prompts = allPrompts.slice(0, promptCount);

  const [promptIndex, setPromptIndex] = useState(0);
  const [retries, setRetries] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [passed, setPassed] = useState(false);
  const [metering, setMetering] = useState<number | null>(null);
  const [phase, setPhase] = useState<'play' | 'win' | 'exit'>('play');
  const [mascotMsg, setMascotMsg] = useState(KIDS_STORY.mascotEntry);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const prompt = prompts[promptIndex];
  const progress = prompts.length > 0 ? promptIndex / prompts.length : 0;

  useEffect(() => {
    const recorder = new AudioRecorder();
    recorderRef.current = recorder;
    const unsub = recorder.subscribe((s) => {
      setIsRecording(s.status === 'recording');
      setMetering(s.metering);
    });
    return () => {
      unsub();
      recorder.cancel().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (prompt) {
      setMascotMsg(prompt.hint);
      setLastScore(null);
      setPassed(false);
      setRetries(0);
    }
  }, [promptIndex]);

  const speakExample = useCallback(() => {
    if (prompt?.examplePronunciation) {
      speakText(prompt.examplePronunciation, { language: 'tr-TR', rate: 0.85 });
    }
  }, [prompt]);

  const handleMic = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !profile || !prompt) return;

    if (isRecording) {
      setIsAnalyzing(true);
      try {
        const state = await recorder.stop();
        if (!state.uri) {
          Alert.alert('Hata', 'Kayıt alınamadı.');
          return;
        }

        const result = await transcribeAudio(
          state.uri,
          prompt.expectedText,
          `kids-${gameId}`,
          profile.id,
          {
            childId: activeChild?.id,
            recordingMeta: { durationMs: state.durationMs, peakMeteringDb: state.peakMeteringDb },
            exerciseType: 'kids_game',
          },
        );

        setLastScore(result.overall_score);
        const ok = result.overall_score >= passScore;

        if (ok) {
          setPassed(true);
          setMascotMsg('Harika telaffuz! Devam edelim!');
          if (activeChild) {
            await addXP(activeChild.id, 12);
            await addCoins(activeChild.id, 8);
          }
          setTimeout(() => {
            if (promptIndex + 1 >= prompts.length) {
              completeGame(gameId, result.overall_score);
              setPhase('win');
              setMascotMsg('Macera tamamlandı! Kristal kazandın!');
            } else {
              setPromptIndex((i) => i + 1);
            }
          }, 900);
        } else {
          const nextRetries = retries + 1;
          setRetries(nextRetries);
          setMascotMsg(
            result.feedback?.[0] ??
              (nextRetries >= maxRetries
                ? 'Birlikte tekrar deneyelim. Doğru örneği dinle!'
                : 'Tekrar dene! Doğru örneği dinleyebilirsin.'),
          );
        }
      } catch (e: any) {
        Alert.alert('Analiz', e.message ?? 'Ses analizi yapılamadı.');
      } finally {
        setIsAnalyzing(false);
      }
      return;
    }

    try {
      await recorder.start();
      setMascotMsg('Dinliyorum...');
    } catch (e: any) {
      Alert.alert('Kayıt', e.message ?? 'Mikrofon başlatılamadı.');
    }
  };

  if (phase === 'win') {
    return (
      <StorybookScene skyColors={world.skyColors} groundColor={world.groundColor}>
        <SafeAreaView className="flex-1 items-center justify-center px-8">
          <Text className="text-6xl mb-4">💎</Text>
          <Text className="text-2xl font-bold text-center mb-2" style={{ color: KIDS_THEME.paper }}>
            {game.title} Tamamlandı!
          </Text>
          <Text className="text-center mb-8 text-white/90">{KIDS_STORY.mascotExit}</Text>
          <MascotGuide mascot={mascot} message={KIDS_STORY.mascotExit} entering={false} />
          <Pressable
            onPress={() => setPhase('exit')}
            className="mt-6 rounded-2xl px-10 py-4 active:opacity-90"
            style={{ backgroundColor: KIDS_THEME.paper, ...STORYBOOK_SHADOW.card }}
          >
            <Text className="font-bold text-base" style={{ color: KIDS_THEME.magic }}>
              Maceraya Dön
            </Text>
          </Pressable>
        </SafeAreaView>
      </StorybookScene>
    );
  }

  if (phase === 'exit') {
    return (
      <StorybookScene skyColors={world.skyColors} groundColor={world.groundColor}>
        <SafeAreaView className="flex-1">
          <MascotGuide
            mascot={mascot}
            message={KIDS_STORY.mascotExit}
            exiting
            onExitComplete={() => router.back()}
          />
        </SafeAreaView>
      </StorybookScene>
    );
  }

  return (
    <StorybookScene
      skyColors={world.skyColors}
      groundColor={world.groundColor}
      farLayer={
        <View className="flex-row justify-around px-8">
          <Text className="text-4xl opacity-80">{world.emoji}</Text>
          <Text className="text-3xl opacity-60">☁️</Text>
          <Text className="text-4xl opacity-80">✨</Text>
        </View>
      }
    >
      <SafeAreaView className="flex-1">
        <View className="px-4 pt-2 flex-row items-center justify-between">
          <Pressable onPress={() => router.back()} className="w-10 h-10 rounded-full items-center justify-center bg-white/80">
            <Ionicons name="arrow-back" size={22} color={KIDS_THEME.ink} />
          </Pressable>
          <Text className="font-bold text-white text-sm">{game.title}</Text>
          <Text className="text-white/80 text-xs font-bold">
            {promptIndex + 1}/{prompts.length}
          </Text>
        </View>

        <View className="mx-4 mt-2 h-2 rounded-full bg-white/30 overflow-hidden">
          <View className="h-full rounded-full bg-white" style={{ width: `${(progress + 1 / prompts.length) * 100}%` }} />
        </View>

        <View className="flex-1 justify-end pb-6">
          {prompt && renderScene({ prompt, progress, score: lastScore, passed, isRecording })}

          <MascotGuide
            mascot={mascot}
            message={mascotMsg}
            exampleText={prompt?.examplePronunciation}
            onExamplePress={speakExample}
            entering={promptIndex === 0}
          />

          {lastScore != null && (
            <View className="mx-4 mb-3 rounded-2xl px-4 py-2" style={{ backgroundColor: passed ? '#D1FAE5' : '#FEE2E2' }}>
              <Text className="text-center font-bold" style={{ color: passed ? KIDS_THEME.success : KIDS_THEME.error }}>
                {getScoreLabel(lastScore)} — {lastScore} puan {passed ? '✓' : `(Deneme ${retries}/${maxRetries})`}
              </Text>
            </View>
          )}

          <View className="items-center mx-4">
            <Pressable
              onPress={handleMic}
              disabled={isAnalyzing}
              className="w-20 h-20 rounded-full items-center justify-center active:scale-95"
              style={{
                backgroundColor: isAnalyzing ? '#9CA3AF' : isRecording ? KIDS_THEME.error : KIDS_THEME.magic,
                ...STORYBOOK_SHADOW.float,
              }}
            >
              {isAnalyzing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Ionicons name={isRecording ? 'stop' : 'mic'} size={36} color="#fff" />
              )}
            </Pressable>
            <View className="w-full mt-3 px-6">
              <WaveformVisualizer metering={metering} isActive={isRecording} color="#fff" />
            </View>
            <Text className="text-white/90 text-xs mt-2 font-medium">
              {isAnalyzing ? 'Analiz ediliyor...' : isRecording ? 'Konuş...' : 'Mikrofona bas ve söyle'}
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </StorybookScene>
  );
}
