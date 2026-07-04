import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import type { WorldId } from '../../../lib/kids/worlds';
import { getWorld } from '../../../lib/kids/worlds';
import { getGamesForWorld } from '../../../lib/kids/games';
import { getChestsForWorld } from '../../../lib/kids/hiddenRewards';
import { getAgeGroup } from '../../../lib/kids/ageConfig';
import { getStoryChapter } from '../../../lib/kids/story/chapters';
import { useChildStore } from '../../../stores/childStore';
import { useKidsProgressStore } from '../../../stores/kidsProgressStore';
import type { MascotType } from '@logora/shared/types/database';
import { BouncePressable } from '../home/BouncePressable';
import { HOME } from '../home/homeTheme';
import { WorldDetailArtwork } from './WorldDetailArtwork';
import { WorldDetailInfoSection } from './WorldDetailInfoSection';
import { WorldDetailPortalFooter } from './WorldDetailPortalFooter';
import { getMascotWorldMessage } from './worldDetailUtils';

export function WorldDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const worldId = (id ?? 'whisper-forest') as WorldId;
  const world = getWorld(worldId);

  const { activeChild } = useChildStore();
  const {
    isWorldUnlocked,
    isWorldComplete,
    getWorldProgress,
    foundChests,
  } = useKidsProgressStore();

  const level = activeChild?.level ?? 1;
  const ageGroup = getAgeGroup(activeChild?.age ?? 7);
  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const chapter = getStoryChapter(worldId);
  const progress = getWorldProgress(worldId);
  const games = getGamesForWorld(worldId);
  const chests = getChestsForWorld(worldId);
  const chestsFound = chests.filter((c) => foundChests.includes(c.id)).length;
  const unlocked = isWorldUnlocked(worldId, level);
  const complete = isWorldComplete(worldId);

  useEffect(() => {
    if (world.isRewardHub) {
      router.replace('/(child)/reward-island');
    }
  }, [world.isRewardHub]);

  const mascotMessage = getMascotWorldMessage(!unlocked, progress.completionPercent, complete, world.title);

  const handleEnter = () => {
    if (!unlocked) return;
    router.push(`/(child)/world/hub/${worldId}` as any);
  };

  if (world.isRewardHub) {
    return null;
  }

  if (!unlocked) {
    return (
      <SafeAreaView style={styles.lockedSafe}>
        <BouncePressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={HOME.lavenderDeep} />
        </BouncePressable>
        <Text style={styles.lockedEmoji}>💤</Text>
        <Text style={styles.lockedTitle}>Dünya uyuyor</Text>
        <Text style={styles.lockedSub}>{world.title} açmak için oynamaya devam et.</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#E0F2FE', '#EDE9FE', '#F5F3FF']} style={StyleSheet.absoluteFill} />

      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.topBar}>
          <BouncePressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={HOME.lavenderDeep} />
          </BouncePressable>
          <Text style={styles.topTitle}>Dünya Kapısı</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <WorldDetailArtwork world={world} ageGroup={ageGroup} />
          <WorldDetailInfoSection
            world={world}
            games={games}
            chests={chests}
            chestsFound={chestsFound}
            chapter={chapter}
            progress={progress}
            isComplete={complete}
          />
          <View style={styles.bottomSpacer} />
        </ScrollView>

        <WorldDetailPortalFooter
          world={world}
          mascot={mascot}
          message={mascotMessage}
          locked={!unlocked}
          onEnter={handleEnter}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F3FF' },
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: HOME.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: HOME.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  topTitle: { fontSize: 16, fontWeight: '900', color: HOME.ink },
  scroll: { paddingBottom: 16 },
  bottomSpacer: { height: 8 },
  lockedSafe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F3FF',
    padding: 24,
  },
  lockedEmoji: { fontSize: 56, marginTop: 24 },
  lockedTitle: { fontSize: 20, fontWeight: '900', color: HOME.ink, marginTop: 16 },
  lockedSub: { fontSize: 14, color: HOME.inkSoft, marginTop: 8, textAlign: 'center' },
});
