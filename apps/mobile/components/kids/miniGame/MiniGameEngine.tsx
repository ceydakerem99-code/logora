import { useState, useEffect, useRef, useCallback, useMemo, type ComponentType } from 'react';
import { View, Text, SafeAreaView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { speak as speakText } from '../../../lib/safeSpeech';
import { useAuthStore } from '../../../stores/authStore';
import { useChildStore } from '../../../stores/childStore';
import { useKidsProgressStore } from '../../../stores/kidsProgressStore';
import { useTherapyProgressStore } from '../../../stores/therapyProgressStore';
import { useParentControlStore } from '../../../stores/parentControlStore';
import { useVoiceHistoryStore } from '../../../stores/voiceHistoryStore';
import { notifyParentIfEnabled } from '../../../stores/parentNotificationStore';
import { syncTherapySessionToCloud, syncAnalyticsSnapshot, syncVoiceRecordMetadata } from '../../../lib/therapist/sync';
import { useRewardStore } from '../../../stores/rewardStore';
import { AudioRecorder } from '../../../lib/audioRecorder';
import { transcribeAudio } from '../../../lib/voiceAnalysis';
import { StorybookScene } from '../StorybookScene';
import { MascotGuide } from '../MascotGuide';
import { getGame, type GameId, type SpeechPrompt } from '../../../lib/kids/games';
import { getWorld } from '../../../lib/kids/worlds';
import { getStoryChapter } from '../../../lib/kids/story/chapters';
import { getCutscene } from '../../../lib/kids/story/cutscenes';
import { getAgeGroup, getMaxRetries, getPassScore } from '../../../lib/kids/ageConfig';
import type { AdvancementOutcome, TherapyReport, TherapyTask } from '../../../lib/kids/therapy/types';
import { tasksToSpeechPrompts } from '../../../lib/kids/therapy/session';
import type { MascotType } from '@logora/shared/types/database';
import {
  getSessionRoundCount,
  calculateRoundStars,
  calculateSessionStars,
} from '../../../lib/kids/miniGameConfig';
import { resolveMascotMessage, getMascotSpeechRate, type MascotState } from '../../../lib/kids/mascot';
import { useMascotStore } from '../../../stores/mascotStore';
import { gameAnimToMascotState } from '../../../hooks/useMascotBehavior';
import { KIDS_THEME } from '../../../lib/kids/theme';
import { SessionSummaryScreen } from '../sessionsummary/SessionSummaryScreen';
import type { RewardGrant } from '../../../lib/kids/rewards/types';
import { ChildExerciseScreen } from '../ui/ChildExerciseScreen';
import { ChildRoundResult } from '../ui/ChildRoundResult';
import { StoryCutscenePlayer } from '../story/StoryCutscenePlayer';
import { TherapyWarmupPanel } from '../therapy/TherapyWarmupPanel';
import { TherapyVisualGuide } from '../therapy/TherapyVisualGuide';
import { TherapySessionSummary } from '../therapy/TherapySessionSummary';
import type { MiniGameSceneProps, MiniGameAnimationState, RoundResult } from './types';

interface MiniGameEngineProps {
  gameId: GameId;
  SceneComponent: ComponentType<MiniGameSceneProps>;
}

type EnginePhase = 'warmup' | 'play' | 'roundResult' | 'complete' | 'therapySummary' | 'bossVictory' | 'exit';

export function MiniGameEngine({ gameId, SceneComponent }: MiniGameEngineProps) {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { activeChild, addXP, addCoins } = useChildStore();
  const { completeGame } = useKidsProgressStore();
  const { loadForChild, getSessionPlan, recordRound, completeSession } = useTherapyProgressStore();
  const { loadForChild: loadParentControl, isGameAllowed, getSettings } = useParentControlStore();
  const { addEntry: addVoiceEntry } = useVoiceHistoryStore();
  const equipped = useMascotStore((s) => s.equipped);

  const game = getGame(gameId);
  const world = getWorld(game.worldId);
  const mascot = (activeChild?.mascot as MascotType) ?? 'panda';
  const ageGroup = getAgeGroup(activeChild?.age ?? 7);

  const [therapyReady, setTherapyReady] = useState(false);
  const [sessionPlan, setSessionPlan] = useState<ReturnType<typeof getSessionPlan> | null>(null);
  const [therapyTasks, setTherapyTasks] = useState<TherapyTask[]>([]);

  useEffect(() => {
    if (!activeChild) return;
    loadForChild(activeChild.id).then(() => {
      loadParentControl(activeChild.id).then(() => {
        if (!isGameAllowed(activeChild.id, gameId)) {
          Alert.alert('Kilitli', 'Bu oyun ebeveyn tarafından kilitlendi.', [{ text: 'Tamam', onPress: () => router.back() }]);
          return;
        }
        const plan = getSessionPlan(ageGroup, gameId);
        setSessionPlan(plan);
        setTherapyTasks(plan.tasks);
        setTherapyReady(true);
      });
    });
  }, [activeChild?.id, ageGroup, gameId]);

  const fallbackPrompts = game.prompts[ageGroup];
  const roundCount = sessionPlan
    ? sessionPlan.roundCount
    : getSessionRoundCount(fallbackPrompts.length, ageGroup);

  const prompts: SpeechPrompt[] = useMemo(() => {
    if (therapyTasks.length > 0) {
      return tasksToSpeechPrompts(therapyTasks.slice(0, roundCount));
    }
    return fallbackPrompts.slice(0, roundCount);
  }, [therapyTasks, roundCount, fallbackPrompts]);

  const maxRetries = sessionPlan?.maxRetries ?? getMaxRetries(ageGroup);
  const showVisualGuide = sessionPlan?.showMouthGuide ?? ageGroup === '3-5';
  const showAnimatedPhoneme = sessionPlan?.showAnimatedPhoneme ?? ageGroup === '3-5';
  const mascotBoost = sessionPlan?.mascotSupportBoost ?? false;

  const [roundIndex, setRoundIndex] = useState(0);
  const [retries, setRetries] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [starsThisRound, setStarsThisRound] = useState(0);
  const [passed, setPassed] = useState(false);
  const [metering, setMetering] = useState<number | null>(null);
  const [animState, setAnimState] = useState<MiniGameAnimationState>('idle');
  const [mascotMsg, setMascotMsg] = useState('');
  const [mascotState, setMascotState] = useState<MascotState>('guiding');
  const [phase, setPhase] = useState<EnginePhase>('warmup');
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [sessionRewards, setSessionRewards] = useState({ coins: 0, xp: 0, stars: 0 });
  const [sessionRewardGrants, setSessionRewardGrants] = useState<RewardGrant[]>([]);
  const [sessionSpeech, setSessionSpeech] = useState({ pronunciation: 0, fluency: 0 });
  const [therapyReport, setTherapyReport] = useState<TherapyReport | null>(null);
  const [advancement, setAdvancement] = useState<AdvancementOutcome>('continue_support');
  const [pendingRoundResult, setPendingRoundResult] = useState<RoundResult | null>(null);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const sessionStartRef = useRef(Date.now());
  const roundRetriesRef = useRef(0);
  const roundIndexRef = useRef(0);
  const roundResultsRef = useRef<RoundResult[]>([]);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prompt = prompts[roundIndex];
  const currentTask = therapyTasks[roundIndex];
  const passScore = getPassScore(ageGroup);
  const sessionProgress = prompts.length > 0 ? (roundIndex + (passed ? 1 : 0)) / prompts.length : 0;

  useEffect(() => {
    roundIndexRef.current = roundIndex;
  }, [roundIndex]);

  useEffect(() => {
    roundResultsRef.current = roundResults;
  }, [roundResults]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const recorder = new AudioRecorder();
    recorderRef.current = recorder;
    const unsub = recorder.subscribe((s) => {
      setIsRecording(s.status === 'recording');
      setMetering(s.metering);
      if (s.status === 'recording') setAnimState('recording');
    });
    return () => {
      unsub();
      recorder.cancel().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (prompt && phase === 'play') {
      setLastScore(null);
      setStarsThisRound(0);
      setPassed(false);
      setRetries(0);
      roundRetriesRef.current = 0;
      setAnimState('idle');
      setMascotState('guiding');
      setMascotMsg(
        resolveMascotMessage({
          mascot,
          event: 'task_intro',
          worldId: game.worldId,
          taskHint: prompt.hint,
          seed: roundIndex,
        }),
      );
    }
  }, [roundIndex, phase, prompt, mascot, game.worldId]);

  const speakExample = useCallback(() => {
    if (prompt?.examplePronunciation) {
      speakText(prompt.examplePronunciation, {
        language: 'tr-TR',
        rate: getMascotSpeechRate(mascot),
      });
    }
  }, [prompt, mascot]);

  const finishSession = useCallback(
    async (results: RoundResult[]) => {
      const stars = calculateSessionStars(results.map((r) => r.stars));
      const avgScore = Math.round(results.reduce((a, r) => a + r.score, 0) / results.length);

      setSessionRewards({ coins: 0, xp: 0, stars });
      setPhase('complete');

      if (activeChild) {
        const rewardStore = useRewardStore.getState();
        await rewardStore.loadForChild(activeChild.id);
        const { grants } = await rewardStore.grantMiniGameSession(
          activeChild.id,
          stars,
          activeChild.level ?? 1,
          gameId,
          addCoins,
          addXP,
        );
        const totalCoins = grants.reduce((a, g) => a + (g.coins ?? 0), 0);
        const totalXp = grants.reduce((a, g) => a + (g.xp ?? 0), 0);
        setSessionRewards({ coins: totalCoins, xp: totalXp, stars });
        setSessionRewardGrants(grants);

        const durationSeconds = Math.round((Date.now() - sessionStartRef.current) / 1000);
        const { advancement: adv, report } = await completeSession(
          activeChild.id,
          ageGroup,
          gameId,
          durationSeconds,
        );
        setAdvancement(adv);
        setTherapyReport(report);

        const therapyProfile = useTherapyProgressStore.getState().getProfile();
        const lastSession = therapyProfile.sessions[therapyProfile.sessions.length - 1];
        setSessionSpeech({
          pronunciation: lastSession?.avgPronunciation ?? avgScore,
          fluency: lastSession?.avgFluency ?? avgScore,
        });
        const kidsProgress = useKidsProgressStore.getState();
        const rewardStats = useRewardStore.getState();

        if (lastSession) {
          syncTherapySessionToCloud({
            childId: activeChild.id,
            parentId: activeChild.parent_id,
            session: lastSession,
          }).catch(() => {});
        }

        syncAnalyticsSnapshot({
          childId: activeChild.id,
          profile: therapyProfile,
          worldsCompleted: kidsProgress.completedWorlds.length,
          crystalsCollected: kidsProgress.crystals,
          streakDays: rewardStats.stats?.currentStreak ?? 0,
          currentWorld: game.worldId,
          engagementScore: report.advancementRate,
        }).catch(() => {});

        const parentSettings = getSettings(activeChild.id);
        await notifyParentIfEnabled(
          activeChild.parent_id,
          activeChild.id,
          parentSettings.notifications,
          'session',
          'Seans tamamlandı! 🎉',
          `${game.title} — ${stars} yıldız, ortalama %${avgScore}`,
        );
      }
      completeGame(gameId, avgScore);
    },
    [activeChild, addXP, addCoins, completeGame, gameId, ageGroup, completeSession],
  );

  const advanceRound = useCallback(
    (result: RoundResult) => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }

      const idx = roundIndexRef.current;
      const newResults = [...roundResultsRef.current, result];
      setRoundResults(newResults);
      roundResultsRef.current = newResults;
      setPendingRoundResult(null);

      if (idx + 1 >= prompts.length) {
        finishSession(newResults);
      } else {
        setRoundIndex(idx + 1);
        setPhase('play');
      }
    },
    [prompts.length, finishSession],
  );

  const showRoundResult = useCallback(
    (result: RoundResult) => {
      setPendingRoundResult(result);
      setPhase('roundResult');

      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = setTimeout(() => {
        autoAdvanceTimerRef.current = null;
        advanceRound(result);
      }, 1800);
    },
    [advanceRound],
  );

  const displayStarsFromScore = (score: number) => Math.min(5, Math.max(1, Math.ceil(score / 20)));

  const handleMic = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !profile || !prompt || phase !== 'play') return;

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

        const result = await transcribeAudio(
          state.uri,
          prompt.expectedText,
          `kids-${gameId}`,
          profile.id,
          {
            childId: activeChild?.id,
            recordingMeta: { durationMs: state.durationMs, peakMeteringDb: state.peakMeteringDb },
            exerciseType: 'kids_game',
            attemptNumber: retries + 1,
          },
        );

        const score = result.overall_score;
        const rawStars = calculateRoundStars(score, ageGroup);
        const ok =
          rawStars > 0 ||
          score >= passScore ||
          result.pronunciation_score >= passScore ||
          result.analysis_source === 'local';
        const stars = ok ? Math.max(rawStars, 1) : 0;

        setLastScore(score);
        setStarsThisRound(stars);
        setPassed(ok);

        if (ok) {
          recordRound({
            taskId: currentTask?.id ?? `game-${gameId}-${roundIndex}`,
            expectedText: prompt.expectedText,
            score,
            pronunciationScore: result.pronunciation_score,
            fluencyScore: result.fluency_score,
            speedScore: result.speed_score,
            retryCount: roundRetriesRef.current,
            stars,
            phonemeAnalysis: result.phoneme_analysis ?? {},
          });

          if (activeChild) {
            addVoiceEntry({
              childId: activeChild.id,
              gameId,
              expectedText: prompt.expectedText,
              transcript: result.transcript,
              overallScore: score,
              pronunciationScore: result.pronunciation_score,
              fluencyScore: result.fluency_score,
              audioUri: state.uri,
            });

            syncVoiceRecordMetadata({
              childId: activeChild.id,
              parentId: activeChild.parent_id,
              gameId,
              expectedText: prompt.expectedText,
              transcript: result.transcript,
              pronunciationScore: result.pronunciation_score,
              fluencyScore: result.fluency_score,
              overallScore: score,
              phonemeAnalysis: result.phoneme_analysis ?? {},
              audioUri: state.uri,
            }).catch(() => {});
          }

          setAnimState('success');
          setMascotState(gameAnimToMascotState('success', stars));
          setMascotMsg(
            resolveMascotMessage({ mascot, event: 'success', worldId: game.worldId, seed: roundIndex }),
          );
          showRoundResult({ score, stars });
        } else {
          setAnimState('fail');
          setMascotState('retry');
          const nextRetries = retries + 1;
          setRetries(nextRetries);
          roundRetriesRef.current = nextRetries;

          const msg =
            result.analysis_source === 'rejected' && result.feedback?.[0]?.includes('sunucusuna')
              ? resolveMascotMessage({ mascot, event: 'retry', worldId: game.worldId, seed: nextRetries })
              : result.feedback?.[0] ??
                resolveMascotMessage({ mascot, event: 'retry', worldId: game.worldId, seed: nextRetries });
          setMascotMsg(mascotBoost ? `${msg} Birlikte tekrar deneyelim!` : msg);

          if (nextRetries >= maxRetries) {
            setTimeout(() => {
              speakExample();
              setAnimState('retry');
              setMascotState('guiding');
              setMascotMsg('Sorun değil! Doğru örneği dinle — birlikte devam edelim!');
              setTimeout(() => {
                recordRound({
                  taskId: currentTask?.id ?? `game-${gameId}-${roundIndex}`,
                  expectedText: prompt.expectedText,
                  score: Math.max(score, 50),
                  pronunciationScore: result.pronunciation_score,
                  fluencyScore: result.fluency_score,
                  speedScore: result.speed_score,
                  retryCount: roundRetriesRef.current,
                  stars: 1,
                  phonemeAnalysis: result.phoneme_analysis ?? {},
                });
                setAnimState('success');
                setMascotState('happy');
                setStarsThisRound(1);
                setPassed(true);
                showRoundResult({ score: Math.max(score, 50), stars: 1 });
              }, 1200);
            }, 600);
          } else {
            setTimeout(() => {
              speakExample();
              setAnimState('retry');
              setMascotState('retry');
            }, 600);
          }
        }
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Ses analizi yapılamadı.';
        Alert.alert('Analiz', msg);
        setAnimState('idle');
      } finally {
        setIsAnalyzing(false);
      }
      return;
    }

    try {
      setLastScore(null);
      setStarsThisRound(0);
      setPassed(false);
      await recorder.start();
      setMascotState('thinking');
      setMascotMsg(resolveMascotMessage({ mascot, event: 'thinking', worldId: game.worldId }));
    } catch (e: unknown) {
      Alert.alert('Kayıt', e instanceof Error ? e.message : 'Mikrofon başlatılamadı.');
    }
  };

  const chapter = getStoryChapter(game.worldId);

  if (!therapyReady) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: KIDS_THEME.paper }}>
        <ActivityIndicator size="large" color={KIDS_THEME.magic} />
        <Text style={{ marginTop: 12, color: KIDS_THEME.inkSoft }}>Terapi seansı hazırlanıyor...</Text>
      </View>
    );
  }

  if (phase === 'warmup') {
    return (
      <StorybookScene skyColors={[world.skyColors[0], world.skyColors[1]]} groundColor={world.groundColor}>
        <SafeAreaView style={{ flex: 1 }}>
          <TherapyWarmupPanel
            mascot={mascot}
            onReady={() => {
              sessionStartRef.current = Date.now();
              setPhase('play');
            }}
          />
        </SafeAreaView>
      </StorybookScene>
    );
  }

  if (phase === 'bossVictory' && chapter) {
    return (
      <StoryCutscenePlayer
        visible
        cutscene={getCutscene(chapter.bossVictoryCutsceneId) ?? null}
        mascot={mascot}
        onComplete={() => setPhase('exit')}
        onSkip={() => setPhase('exit')}
      />
    );
  }

  if (phase === 'therapySummary') {
    const report = therapyReport ?? useTherapyProgressStore.getState().getReport(ageGroup);
    return (
      <StorybookScene skyColors={[world.skyColors[0], world.skyColors[1]]} groundColor={world.groundColor}>
        <SafeAreaView style={{ flex: 1 }}>
          <TherapySessionSummary
            mascot={mascot}
            report={report}
            advancement={advancement}
            sessionStars={sessionRewards.stars}
            coinsEarned={sessionRewards.coins}
            xpEarned={sessionRewards.xp}
            onContinue={() => {
              if (gameId === 'puzzle-boss' && sessionRewards.stars > 0) {
                setPhase('bossVictory');
              } else {
                setPhase('exit');
              }
            }}
          />
        </SafeAreaView>
      </StorybookScene>
    );
  }

  if (phase === 'complete') {
    return (
      <View style={{ flex: 1 }}>
        <SessionSummaryScreen
          gameTitle={game.title}
          sessionStars={sessionRewards.stars}
          pronunciationScore={sessionSpeech.pronunciation}
          fluencyScore={sessionSpeech.fluency}
          coinsEarned={sessionRewards.coins}
          xpEarned={sessionRewards.xp}
          rewards={sessionRewardGrants}
          mascot={mascot}
          accessories={equipped}
          onReplay={() => router.replace(game.route as any)}
          onContinue={() => {
            const report = therapyReport ?? useTherapyProgressStore.getState().getReport(ageGroup);
            if (report) setTherapyReport(report);
            setPhase('therapySummary');
          }}
          onGoHome={() => router.replace('/(child)/home')}
        />
      </View>
    );
  }

  if (phase === 'roundResult' && pendingRoundResult && prompt) {
    const word = prompt.expectedText.split(' ').pop() ?? prompt.expectedText;
    return (
      <ChildRoundResult
        score={pendingRoundResult.score}
        stars={displayStarsFromScore(pendingRoundResult.score)}
        word={word}
        onRetry={() => {
          setPendingRoundResult(null);
          setLastScore(null);
          setStarsThisRound(0);
          setPassed(false);
          setAnimState('idle');
          setMascotState('guiding');
          setPhase('play');
        }}
        onContinue={() => advanceRound(pendingRoundResult)}
      />
    );
  }

  if (phase === 'exit') {
    return (
      <StorybookScene skyColors={[world.skyColors[0], world.skyColors[1]]} groundColor={world.groundColor}>
        <SafeAreaView style={{ flex: 1 }}>
          <MascotGuide
            mascot={mascot}
            message={resolveMascotMessage({ mascot, event: 'goodbye', worldId: game.worldId })}
            state="sad"
            worldId={game.worldId}
            accessories={equipped}
            exiting
            onExitComplete={() => router.back()}
          />
        </SafeAreaView>
      </StorybookScene>
    );
  }

  if (prompt) {
    const highlightWord = prompt.expectedText.split(' ').pop() ?? prompt.expectedText;
    return (
      <>
        <ChildExerciseScreen
          roundIndex={roundIndex}
          totalRounds={prompts.length}
          displayText={prompt.displayText}
          highlightWord={highlightWord}
          illustrationEmoji={game.emoji}
          coins={activeChild?.coins}
          stars={roundResults.reduce((a, r) => a + r.stars, 0)}
          mascot={mascot}
          isRecording={isRecording}
          isAnalyzing={isAnalyzing}
          metering={metering}
          onMicPress={handleMic}
          onBack={() => router.back()}
        />
        {showVisualGuide && (
          <View style={{ position: 'absolute', top: 180, left: 24, right: 24, zIndex: 10 }}>
            <TherapyVisualGuide
              text={prompt.displayText}
              visible={animState !== 'success'}
              showMouthGuide={showVisualGuide}
              showAnimatedPhoneme={showAnimatedPhoneme}
              large={ageGroup === '3-5'}
            />
          </View>
        )}
        {(animState === 'fail' || animState === 'retry') && (
          <View style={{ position: 'absolute', bottom: 160, left: 16, right: 16, zIndex: 10 }}>
            <MascotGuide
              mascot={mascot}
              message={mascotMsg}
              state={mascotState}
              worldId={game.worldId}
              accessories={equipped}
              exampleText={prompt.examplePronunciation}
              onExamplePress={speakExample}
            />
          </View>
        )}
      </>
    );
  }

  return null;
}
