import { useMemo, useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SPACING } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import { useChildStore } from '../../../stores/childStore';
import { useKidsProgressStore } from '../../../stores/kidsProgressStore';
import { STORY_WORLD_ORDER, getWorld, type WorldId, type KidsWorld } from '../../../lib/kids/worlds';
import { getGamesForWorld } from '../../../lib/kids/games';
import { getChestsForWorld } from '../../../lib/kids/hiddenRewards';
import { WorldMapBackground } from './WorldMapBackground';
import { WorldMapTopBar } from './WorldMapTopBar';
import { WorldMapPathSegment } from './WorldMapPathSegment';
import { WorldMapNodeItem, type WorldNodeState } from './WorldMapNodeItem';
import { WorldMapExpandSheet } from './WorldMapExpandSheet';
import { WorldMapFloatingLoot } from './WorldMapFloatingLoot';
import { WorldMapMascotGuide } from './WorldMapMascotGuide';

const MAP_WORLD_ORDER: WorldId[] = [...STORY_WORLD_ORDER, 'reward-island'];
const MAP_HEIGHT = 7 * 200 + 120;

const ZIGZAG: Array<'left' | 'right' | 'center'> = ['center', 'right', 'left', 'right', 'left', 'right', 'center'];

function resolveCurrentWorld(
  order: WorldId[],
  isUnlocked: (id: WorldId) => boolean,
  isComplete: (id: WorldId) => boolean,
): WorldId {
  const active = order.find((id) => isUnlocked(id) && !isComplete(id));
  return active ?? order[order.length - 1];
}

function resolveNodeState(
  worldId: WorldId,
  currentId: WorldId,
  isUnlocked: (id: WorldId) => boolean,
  isComplete: (id: WorldId) => boolean,
): WorldNodeState {
  if (!isUnlocked(worldId)) return 'locked';
  if (isComplete(worldId)) return 'complete';
  if (worldId === currentId) return 'current';
  return 'unlocked';
}

export function KidsWorldMapScreen() {
  const router = useRouter();
  const { activeChild } = useChildStore();
  const {
    crystals,
    completedWorlds,
    foundChests,
    completedSideQuests,
    isWorldUnlocked,
    isWorldComplete,
    getWorldProgress,
  } = useKidsProgressStore();

  const [selectedWorld, setSelectedWorld] = useState<KidsWorld | null>(null);

  const level = activeChild?.level ?? 1;
  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';

  const unlocked = (id: WorldId) => isWorldUnlocked(id, level);
  const complete = (id: WorldId) => isWorldComplete(id);

  const currentWorldId = useMemo(
    () => resolveCurrentWorld(MAP_WORLD_ORDER, unlocked, complete),
    [level, completedWorlds]
  );

  const completedCount = MAP_WORLD_ORDER.filter((id) => complete(id)).length;

  const mascotMessage = useMemo(() => {
    const world = getWorld(currentWorldId);
    if (complete(currentWorldId)) return 'Harika! Sıradaki macerayı seç!';
    return `Sıradaki görevin ${world.title} dünyasında!`;
  }, [currentWorldId, completedWorlds]);

  const handleEnterWorld = (worldId: WorldId) => {
    setSelectedWorld(null);
    if (!unlocked(worldId)) return;
    if (worldId === 'reward-island') {
      router.push('/(child)/reward-island');
      return;
    }
    router.push(`/(child)/world/${worldId}` as any);
  };

  const selectedProgress = selectedWorld ? getWorldProgress(selectedWorld.id) : null;
  const selectedGames = selectedWorld ? getGamesForWorld(selectedWorld.id) : [];
  const selectedChests = selectedWorld ? getChestsForWorld(selectedWorld.id) : [];
  const chestsFound = selectedChests.filter((c) => foundChests.includes(c.id)).length;

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.safeTop}>
        <WorldMapTopBar completedWorlds={completedCount} totalWorlds={MAP_WORLD_ORDER.length} crystals={crystals} />
      </SafeAreaView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { minHeight: MAP_HEIGHT }]}
        showsVerticalScrollIndicator={false}
      >
        <WorldMapBackground mapHeight={MAP_HEIGHT} />
        <WorldMapFloatingLoot foundChests={foundChests} completedQuests={completedSideQuests} />

        <View style={styles.mapColumn}>
          {MAP_WORLD_ORDER.map((worldId, index) => {
            const world = getWorld(worldId);
            const state = resolveNodeState(worldId, currentWorldId, unlocked, complete);
            const progress = getWorldProgress(worldId).completionPercent;
            const align = ZIGZAG[index] ?? 'center';
            const pathActive = index > 0 && (unlocked(worldId) || unlocked(MAP_WORLD_ORDER[index - 1]));

            return (
              <View key={worldId}>
                {index > 0 && (
                  <WorldMapPathSegment active={pathActive} zigzag={align} height={64} />
                )}

                {worldId === currentWorldId && (
                  <WorldMapMascotGuide
                    mascot={mascot}
                    message={mascotMessage}
                    align={align === 'right' ? 'left' : 'right'}
                  />
                )}

                <WorldMapNodeItem
                  world={world}
                  state={state}
                  progressPercent={progress}
                  align={align}
                  onPress={() => setSelectedWorld(world)}
                />
              </View>
            );
          })}
        </View>
      </ScrollView>

      <WorldMapExpandSheet
        visible={selectedWorld !== null}
        world={selectedWorld}
        progressPercent={selectedProgress?.completionPercent ?? 0}
        games={selectedGames}
        bossDefeated={selectedWorld?.isBossWorld ? complete(selectedWorld.id) : false}
        hiddenChestsFound={chestsFound}
        hiddenChestsTotal={selectedChests.length}
        locked={selectedWorld ? !unlocked(selectedWorld.id) : true}
        onClose={() => setSelectedWorld(null)}
        onEnter={() => selectedWorld && handleEnterWorld(selectedWorld.id)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1E1B4B' },
  safeTop: { zIndex: 10 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 120 },
  mapColumn: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    zIndex: 2,
  },
});
