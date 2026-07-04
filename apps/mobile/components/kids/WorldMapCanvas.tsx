import { View, Text, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { KIDS_WORLDS, STORY_WORLD_ORDER, type WorldId } from '../../lib/kids/worlds';
import { WorldMapNode, MAP_W } from './WorldMapNode';
import type { AgeGroup } from '../../lib/kids/ageConfig';

const MAP_H = 440;

interface WorldMapCanvasProps {
  ageGroup: AgeGroup;
  childLevel: number;
  isWorldUnlocked: (id: WorldId, level: number) => boolean;
  isWorldComplete: (id: WorldId) => boolean;
  getProgress: (id: WorldId) => number;
  onWorldPress: (id: WorldId) => void;
}

function buildPath(from: { x: number; y: number }, to: { x: number; y: number }): string {
  const x1 = (from.x / 100) * MAP_W;
  const y1 = (from.y / 100) * MAP_H;
  const x2 = (to.x / 100) * MAP_W;
  const y2 = (to.y / 100) * MAP_H;
  const cx = (x1 + x2) / 2;
  const cy = Math.min(y1, y2) - 30;
  return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
}

export function WorldMapCanvas({
  ageGroup,
  childLevel,
  isWorldUnlocked,
  isWorldComplete,
  getProgress,
  onWorldPress,
}: WorldMapCanvasProps) {
  const worlds = KIDS_WORLDS.filter((w) => !w.isRewardHub);
  const rewardIsland = KIDS_WORLDS.find((w) => w.isRewardHub)!;

  const paths: { d: string; active: boolean }[] = [];
  for (let i = 0; i < STORY_WORLD_ORDER.length - 1; i++) {
    const from = KIDS_WORLDS.find((w) => w.id === STORY_WORLD_ORDER[i])!;
    const to = KIDS_WORLDS.find((w) => w.id === STORY_WORLD_ORDER[i + 1])!;
    paths.push({
      d: buildPath(from.mapPosition, to.mapPosition),
      active: isWorldComplete(from.id),
    });
  }
  const firstWorld = KIDS_WORLDS.find((w) => w.id === STORY_WORLD_ORDER[0])!;
  paths.push({
    d: buildPath(firstWorld.mapPosition, rewardIsland.mapPosition),
    active: isWorldUnlocked(rewardIsland.id, childLevel),
  });

  return (
    <View className="mx-4 rounded-3xl overflow-hidden" style={{ height: MAP_H }}>
      <LinearGradient colors={['#C4B5FD', '#E9D5FF', '#FEF3C7']} style={{ flex: 1 }}>
        <Svg width={MAP_W} height={MAP_H} style={{ position: 'absolute' }}>
          <Defs>
            <SvgGradient id="pathActive" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#A78BFA" stopOpacity="0.8" />
              <Stop offset="1" stopColor="#FBBF24" stopOpacity="0.8" />
            </SvgGradient>
          </Defs>
          {paths.map((p, i) => (
            <Path
              key={i}
              d={p.d}
              stroke={p.active ? 'url(#pathActive)' : 'rgba(148,163,184,0.35)'}
              strokeWidth={p.active ? 3 : 2}
              strokeDasharray={p.active ? undefined : '8 6'}
              fill="none"
            />
          ))}
        </Svg>

        <Text style={{ position: 'absolute', top: 12, left: 16, fontSize: 11, color: '#6B7280', fontWeight: '600' }}>
          ✨ Ses Kristali Yolu
        </Text>

        {worlds.map((world) => (
          <WorldMapNode
            key={world.id}
            world={world}
            unlocked={isWorldUnlocked(world.id, childLevel)}
            complete={isWorldComplete(world.id)}
            progressPercent={getProgress(world.id)}
            ageGroup={ageGroup}
            onPress={() => onWorldPress(world.id)}
          />
        ))}

        <WorldMapNode
          world={rewardIsland}
          unlocked={isWorldUnlocked(rewardIsland.id, childLevel)}
          complete={false}
          progressPercent={0}
          ageGroup={ageGroup}
          onPress={() => onWorldPress(rewardIsland.id)}
        />
      </LinearGradient>
    </View>
  );
}

export { MAP_H };
