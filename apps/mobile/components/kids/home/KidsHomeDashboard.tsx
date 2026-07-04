import { useEffect, useMemo } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LEVEL_XP_THRESHOLDS } from '@logora/shared/constants';
import type { MascotType } from '@logora/shared/types/database';
import { useChildStore } from '../../../stores/childStore';
import { useStoryStore } from '../../../stores/storyStore';
import { useRewardStore } from '../../../stores/rewardStore';
import { useKidsProgressStore } from '../../../stores/kidsProgressStore';
import { useMascotStore } from '../../../stores/mascotStore';
import { KIDS_WORLDS, getWorld } from '../../../lib/kids/worlds';
import { generateDailyQuests } from '../../../lib/kids/rewards';
import { KidsHomeBackground } from './KidsHomeBackground';
import { KidsHomeTopBar } from './KidsHomeTopBar';
import { KidsHomeHeroScene } from './KidsHomeHeroScene';
import { KidsHomeProgressCard } from './KidsHomeProgressCard';
import { KidsHomeMainCta } from './KidsHomeMainCta';
import { KidsHomeTodayQuest } from './KidsHomeTodayQuest';
import { KidsHomeQuickNav } from './KidsHomeQuickNav';
import { MASCOT_GREETINGS } from './homeTheme';

function computeXpProgress(level: number, xp: number): { ratio: number; label: string } {
  const idx = Math.max(0, level - 1);
  const floor = LEVEL_XP_THRESHOLDS[idx] ?? 0;
  const ceiling = LEVEL_XP_THRESHOLDS[idx + 1] ?? floor + 100;
  const span = Math.max(1, ceiling - floor);
  const current = Math.max(0, xp - floor);
  return {
    ratio: current / span,
    label: `${current} / ${span}`,
  };
}

function resolveActiveWorld(completedWorlds: string[]) {
  const storyWorld = KIDS_WORLDS.find((w) => !w.isRewardHub && !completedWorlds.includes(w.id));
  return storyWorld ?? KIDS_WORLDS[0];
}

export function KidsHomeDashboard() {
  const router = useRouter();
  const { activeChild, fetchDailyTasks, fetchUserDailyTasks, addCoins, addXP } = useChildStore();
  const { loadForChild: loadStory } = useStoryStore();
  const {
    processDailyLogin,
    loadForChild,
    dailyQuests,
    dailyQuestProgress,
    stats,
  } = useRewardStore();
  const { crystals, completedWorlds } = useKidsProgressStore();
  const { equipped, loadForChild: loadMascot } = useMascotStore();

  useEffect(() => {
    fetchDailyTasks();
    if (activeChild) {
      fetchUserDailyTasks(activeChild.id);
      loadForChild(activeChild.id).then(() =>
        processDailyLogin(activeChild.id, addCoins, addXP),
      );
      loadStory(activeChild.id);
      loadMascot(activeChild.id, activeChild.level ?? 1, (activeChild.mascot as MascotType) ?? 'lion');
    }
  }, [activeChild?.id]);

  const childName = activeChild?.full_name?.split(' ')[0] ?? 'Kahraman';
  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const streak = stats?.currentStreak ?? 0;
  const coins = activeChild?.coins ?? 0;
  const level = activeChild?.level ?? 1;
  const xp = activeChild?.xp ?? 0;

  const activeWorld = resolveActiveWorld(completedWorlds);
  const world = getWorld(activeWorld.id);
  const { ratio: xpProgress, label: xpLabel } = computeXpProgress(level, xp);

  const quests =
    dailyQuests.length >= 1
      ? dailyQuests
      : generateDailyQuests(activeChild?.id ?? 'guest', new Date().toISOString().slice(0, 10));

  const greeting = useMemo(
    () => MASCOT_GREETINGS[new Date().getDate() % MASCOT_GREETINGS.length],
    [],
  );

  const handleContinue = () => {
    router.push(`/(child)/world/hub/${activeWorld.id}` as any);
  };

  return (
    <View style={styles.root}>
      <KidsHomeBackground />

      <SafeAreaView style={styles.safe} edges={['top']}>
        <KidsHomeTopBar
          childName={childName}
          mascot={mascot}
          equipped={equipped}
          streak={streak}
          coins={coins}
          crystals={crystals}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          <KidsHomeHeroScene
            mascot={mascot}
            accessories={equipped}
            greeting={greeting}
          />

          <KidsHomeProgressCard
            worldName={world.title}
            worldEmoji={world.emoji}
            skyColors={world.skyColors}
            level={level}
            xpProgress={xpProgress}
            xpLabel={xpLabel}
          />

          <KidsHomeMainCta onPress={handleContinue} />

          <KidsHomeQuickNav activeWorldId={activeWorld.id} />

          <KidsHomeTodayQuest quests={quests} progress={dailyQuestProgress} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F3FF' },
  safe: { flex: 1 },
  scroll: {
    paddingTop: 4,
    paddingBottom: 24,
  },
});
