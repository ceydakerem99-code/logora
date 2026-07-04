import { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { getWorld, type WorldId } from '../../../lib/kids/worlds';
import { getGamesForWorld } from '../../../lib/kids/games';
import { getChestsForWorld, getQuestsForWorld } from '../../../lib/kids/hiddenRewards';
import { getAgeGroup } from '../../../lib/kids/ageConfig';
import { useChildStore } from '../../../stores/childStore';
import { useKidsProgressStore } from '../../../stores/kidsProgressStore';
import { getStoryChapter } from '../../../lib/kids/story/chapters';
import { getCutscene } from '../../../lib/kids/story/cutscenes';
import { getLoreForWorld } from '../../../lib/kids/story/lore';
import { resolveStoryDialogue } from '../../../lib/kids/story/dialogue';
import { useStoryStore } from '../../../stores/storyStore';
import { useRewardStore } from '../../../stores/rewardStore';
import { useMascotStore } from '../../../stores/mascotStore';
import type { MascotType } from '@logora/shared/types/database';
import { StoryCutscenePlayer } from '../story/StoryCutscenePlayer';
import { StoryChapterCard } from '../story/StoryChapterCard';
import { StoryFinaleModal } from '../story/StoryFinaleModal';
import { WorldCompletionModal } from '../WorldCompletionModal';
import { BouncePressable } from '../home/BouncePressable';
import { HOME } from '../home/homeTheme';
import { WorldHubTopBar } from './WorldHubTopBar';
import { WorldHubHero } from './WorldHubHero';
import { WorldHubCrystalCard } from './WorldHubCrystalCard';
import { WorldHubGamesGrid } from './WorldHubGamesGrid';
import { WorldHubExploreCards } from './WorldHubExploreCards';
import { WorldHubBossCard } from './WorldHubBossCard';
import { WorldHubSectionTabs, type WorldHubSection } from './WorldHubSectionTabs';

export function WorldHubScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const worldId = (id ?? 'whisper-forest') as WorldId;
  const world = getWorld(worldId);

  const { activeChild, addXP, addCoins } = useChildStore();
  const {
    isWorldUnlocked,
    isWorldComplete,
    isGameUnlocked,
    getWorldProgress,
    foundChests,
    completedSideQuests,
    findChest,
    completeSideQuest,
    pendingCompletion,
    clearPendingCompletion,
    markCutsceneSeen,
    crystals,
    completedWorlds,
  } = useKidsProgressStore();

  const {
    loadForChild: loadStory,
    shouldShowIntro,
    markIntroShown,
    unlockLore,
    isLoreUnlocked,
    markStoryComplete,
    markFinaleSeen,
    storyComplete,
    finaleSeen,
    recordWorldReplay,
  } = useStoryStore();

  const { grantStoryFinale } = useRewardStore();
  const { equipAccessory } = useMascotStore();

  const [section, setSection] = useState<WorldHubSection>('play');
  const [introVisible, setIntroVisible] = useState(false);
  const [bossIntroVisible, setBossIntroVisible] = useState(false);
  const [finaleVisible, setFinaleVisible] = useState(false);
  const [replayBanner, setReplayBanner] = useState<string | null>(null);
  const replayGranted = useRef(false);

  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const chapter = getStoryChapter(worldId);
  const loreItems = getLoreForWorld(worldId);

  const level = activeChild?.level ?? 1;
  const ageGroup = getAgeGroup(activeChild?.age ?? 7);
  const progress = getWorldProgress(worldId);
  const games = getGamesForWorld(worldId);
  const chests = getChestsForWorld(worldId);
  const quests = getQuestsForWorld(worldId);
  const worldComplete = isWorldComplete(worldId);
  const unlocked = isWorldUnlocked(worldId, level);

  useEffect(() => {
    if (world.isRewardHub) {
      router.replace('/(child)/reward-island');
    }
  }, [world.isRewardHub]);

  useEffect(() => {
    if (activeChild?.id) {
      loadStory(activeChild.id);
    }
  }, [activeChild?.id]);

  useEffect(() => {
    if (chapter && shouldShowIntro(worldId) && unlocked) {
      setIntroVisible(true);
    }
  }, [worldId, chapter, level, unlocked]);

  useEffect(() => {
    if (storyComplete && !finaleSeen && completedWorlds.length >= 6) {
      setFinaleVisible(true);
    }
  }, [storyComplete, finaleSeen, completedWorlds.length]);

  useEffect(() => {
    replayGranted.current = false;
    setReplayBanner(null);
  }, [worldId]);

  useEffect(() => {
    if (!activeChild || !worldComplete || replayGranted.current) return;
    replayGranted.current = true;
    const reward = recordWorldReplay(activeChild.id, worldId);
    addCoins(activeChild.id, reward.coins);
    addXP(activeChild.id, reward.xp);
    setReplayBanner(`${reward.label}: +${reward.coins} 🪙 +${reward.xp} deneyim`);
  }, [worldId, activeChild?.id, worldComplete]);

  if (world.isRewardHub) {
    return null;
  }

  if (!unlocked) {
    return (
      <SafeAreaView style={styles.locked}>
        <Text style={styles.lockedEmoji}>💤</Text>
        <Text style={styles.lockedTitle}>Dünya uyuyor</Text>
        <Text style={styles.lockedSub}>{world.title} açmak için oynamaya devam et.</Text>
        <BouncePressable onPress={() => router.back()} style={styles.lockedBtn}>
          <LinearGradient colors={[HOME.lavender, HOME.lavenderDeep]} style={styles.lockedBtnGrad}>
            <Text style={styles.lockedBtnText}>Haritaya Dön</Text>
          </LinearGradient>
        </BouncePressable>
      </SafeAreaView>
    );
  }

  const dialogue = chapter
    ? resolveStoryDialogue({ mascot, worldId, event: worldComplete ? 'crystal' : 'explore' })
    : `${world.purpose}`;

  const handleGamePress = (gameRoute: string, gameId: string) => {
    if (!isGameUnlocked(gameId as any, level)) {
      Alert.alert('Kilitli', 'Bu oyun henüz açılmadı.');
      return;
    }
    router.push(gameRoute as any);
  };

  const handleChestPress = (chestId: string) => {
    const chest = chests.find((c) => c.id === chestId);
    if (!chest || foundChests.includes(chestId)) return;
    findChest(chestId);
    const lore = loreItems.find((l) => l.unlockHint.includes('sandık') || l.unlockHint.includes('Sandık'));
    if (lore && activeChild) unlockLore(activeChild.id, lore.id);
    Alert.alert('Hazine!', `+${chest.crystalReward} kristal kazandın!`);
  };

  const handleQuestPress = (questId: string) => {
    const quest = quests.find((q) => q.id === questId);
    if (!quest || completedSideQuests.includes(questId) || !activeChild) return;
    completeSideQuest(questId);
    addXP(activeChild.id, quest.xpReward);
    addCoins(activeChild.id, quest.coinReward);
    const questLore = loreItems.find((l) => l.unlockHint.includes('görev') || l.unlockHint.includes('Görev'));
    if (questLore) unlockLore(activeChild.id, questLore.id);
    Alert.alert('Görev tamamlandı!', `"${quest.speechWord}" — +${quest.xpReward} deneyim puanı`);
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#E0F2FE', '#EDE9FE', '#F5F3FF']} style={StyleSheet.absoluteFill} />

      <SafeAreaView style={styles.safe} edges={['top']}>
        <WorldHubTopBar
          world={world}
          crystals={crystals}
          progressPercent={progress.completionPercent}
          onBack={() => router.back()}
        />

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {replayBanner && (
            <View style={styles.replayBanner}>
              <Text style={styles.replayText}>🔄 Tekrar oyun · {replayBanner}</Text>
            </View>
          )}

          <WorldHubHero world={world} ageGroup={ageGroup} mascot={mascot} dialogue={dialogue} />

          <WorldHubCrystalCard world={world} progress={progress} />

          <WorldHubSectionTabs active={section} onChange={setSection} />

          {section === 'play' ? (
            <>
              {chapter && progress.completionPercent >= 50 && !worldComplete && (
                <WorldHubBossCard chapter={chapter} onPress={() => setBossIntroVisible(true)} />
              )}
              <WorldHubGamesGrid
                games={games}
                level={level}
                isGameUnlocked={(gameId, lvl) => isGameUnlocked(gameId as any, lvl)}
                onGamePress={handleGamePress}
              />
            </>
          ) : (
            <>
              {chapter && (
                <View style={styles.chapterWrap}>
                  <StoryChapterCard
                    chapter={chapter}
                    progressPercent={progress.completionPercent}
                    isComplete={worldComplete}
                    isCurrent={!worldComplete}
                  />
                </View>
              )}
              <View style={styles.purposeCard}>
                <Text style={styles.purposeLabel}>🎯 Macera Amacı</Text>
                <Text style={styles.purposeText}>{world.purpose}</Text>
              </View>
              <WorldHubExploreCards
                chests={chests}
                quests={quests}
                loreItems={loreItems}
                foundChests={foundChests}
                completedQuests={completedSideQuests}
                isLoreUnlocked={isLoreUnlocked}
                onChestPress={handleChestPress}
                onQuestPress={handleQuestPress}
              />
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      <WorldCompletionModal
        event={pendingCompletion?.worldId === worldId ? pendingCompletion : null}
        mascot={mascot}
        onContinue={async () => {
          if (pendingCompletion) {
            markCutsceneSeen(pendingCompletion.worldId);
            if (chapter && activeChild) {
              await useStoryStore.getState().markCutsceneSeen(activeChild.id, chapter.recoveryCutsceneId);
            }
            if (pendingCompletion.worldId === 'dream-mountain' && activeChild) {
              await markStoryComplete(activeChild.id);
            }
          }
          clearPendingCompletion();
          if (pendingCompletion?.nextWorldId) {
            router.push({
              pathname: '/(child)/world/portal',
              params: { from: worldId, to: pendingCompletion.nextWorldId },
            });
          }
        }}
      />

      {chapter && (
        <StoryCutscenePlayer
          visible={introVisible}
          cutscene={getCutscene(chapter.introCutsceneId) ?? null}
          mascot={mascot}
          onComplete={async () => {
            setIntroVisible(false);
            if (activeChild) await markIntroShown(activeChild.id, worldId);
          }}
          onSkip={async () => {
            setIntroVisible(false);
            if (activeChild) await markIntroShown(activeChild.id, worldId);
          }}
        />
      )}

      {chapter && (
        <StoryCutscenePlayer
          visible={bossIntroVisible}
          cutscene={getCutscene(chapter.bossIntroCutsceneId) ?? null}
          mascot={mascot}
          onComplete={() => {
            setBossIntroVisible(false);
            const bossGame = games.find((g) => g.id === 'puzzle-boss') ?? games[games.length - 1];
            if (bossGame) router.push(bossGame.route as any);
          }}
          onSkip={() => setBossIntroVisible(false)}
        />
      )}

      <StoryFinaleModal
        visible={finaleVisible}
        mascot={mascot}
        onClose={async () => {
          setFinaleVisible(false);
          if (activeChild) {
            await markFinaleSeen(activeChild.id);
            await grantStoryFinale(activeChild.id, addCoins, addXP);
            await equipAccessory(activeChild.id, 'crown', 'crown');
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F3FF' },
  safe: { flex: 1 },
  scroll: { paddingBottom: 32 },
  replayBanner: {
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: HOME.skySoft,
    borderRadius: 16,
    padding: 12,
  },
  replayText: { fontSize: 12, fontWeight: '700', color: HOME.ink },
  chapterWrap: { marginHorizontal: 20, marginBottom: 16 },
  purposeCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: HOME.white,
    borderRadius: 20,
    padding: 16,
    shadowColor: HOME.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  purposeLabel: { fontSize: 13, fontWeight: '900', color: HOME.ink, marginBottom: 6 },
  purposeText: { fontSize: 13, color: HOME.inkSoft, lineHeight: 20 },
  locked: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F3FF',
    padding: 24,
  },
  lockedEmoji: { fontSize: 56 },
  lockedTitle: { fontSize: 20, fontWeight: '900', color: HOME.ink, marginTop: 16 },
  lockedSub: { fontSize: 14, color: HOME.inkSoft, marginTop: 8, textAlign: 'center' },
  lockedBtn: { marginTop: 24, borderRadius: 20, overflow: 'hidden' },
  lockedBtnGrad: { paddingHorizontal: 28, paddingVertical: 14 },
  lockedBtnText: { color: HOME.white, fontWeight: '900', fontSize: 16 },
});
