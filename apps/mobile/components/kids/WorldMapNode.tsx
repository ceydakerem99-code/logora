import { useEffect } from 'react';
import { View, Text, Pressable, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { KidsWorld } from '../../lib/kids/worlds';
import { DIFFICULTY_LABELS, ATMOSPHERE_LABELS } from '../../lib/kids/worlds';
import { STORYBOOK_SHADOW } from '../../lib/kids/theme';
import type { AgeGroup } from '../../lib/kids/ageConfig';
import { getAgeVisualConfig } from '../../lib/kids/ageVisuals';

const MAP_W = Dimensions.get('window').width - 32;

interface WorldMapNodeProps {
  world: KidsWorld;
  unlocked: boolean;
  complete: boolean;
  progressPercent: number;
  ageGroup: AgeGroup;
  onPress: () => void;
}

export function WorldMapNode({
  world,
  unlocked,
  complete,
  progressPercent,
  ageGroup,
  onPress,
}: WorldMapNodeProps) {
  const glow = useSharedValue(unlocked ? 1 : 0);
  const breathe = useSharedValue(0);
  const { mapNodeSize } = getAgeVisualConfig(ageGroup);

  useEffect(() => {
    if (unlocked) {
      glow.value = withRepeat(
        withSequence(withTiming(1, { duration: 1400 }), withTiming(0.4, { duration: 1400 })),
        -1,
        true,
      );
      breathe.value = withRepeat(
        withSequence(withTiming(-4, { duration: 2000, easing: Easing.inOut(Easing.ease) }), withTiming(0, { duration: 2000 })),
        -1,
        true,
      );
    }
  }, [unlocked]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: unlocked ? 0.35 + glow.value * 0.45 : 0,
    transform: [{ scale: 1 + glow.value * 0.12 }],
  }));

  const nodeStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: unlocked ? breathe.value : 0 }],
  }));

  const left = (world.mapPosition.x / 100) * MAP_W - mapNodeSize / 2;
  const top = (world.mapPosition.y / 100) * 420 - mapNodeSize / 2;

  return (
    <View style={{ position: 'absolute', left, top, width: mapNodeSize + 16, alignItems: 'center' }}>
      {unlocked && (
        <Animated.View
          style={[
            glowStyle,
            {
              position: 'absolute',
              width: mapNodeSize + 20,
              height: mapNodeSize + 20,
              borderRadius: (mapNodeSize + 20) / 2,
              backgroundColor: world.accentColor,
            },
          ]}
        />
      )}

      {!unlocked && (
        <View
          style={{
            position: 'absolute',
            width: mapNodeSize + 24,
            height: mapNodeSize + 24,
            borderRadius: (mapNodeSize + 24) / 2,
            backgroundColor: world.fogColor,
            borderWidth: 2,
            borderColor: 'rgba(255,255,255,0.3)',
          }}
        />
      )}

      <Pressable onPress={onPress} disabled={!unlocked}>
        <Animated.View
          style={[
            nodeStyle,
            {
              width: mapNodeSize,
              height: mapNodeSize,
              borderRadius: mapNodeSize / 2,
              backgroundColor: unlocked ? '#fff' : 'rgba(255,255,255,0.35)',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 3,
              borderColor: complete ? world.accentColor : unlocked ? world.accentColor + '88' : '#94A3B8',
              opacity: unlocked ? 1 : 0.55,
              ...STORYBOOK_SHADOW.card,
            },
          ]}
        >
          <Text style={{ fontSize: mapNodeSize * 0.42 }}>{unlocked ? world.emoji : '💤'}</Text>
          {complete && (
            <View style={{ position: 'absolute', top: -4, right: -4, backgroundColor: world.accentColor, borderRadius: 10, padding: 2 }}>
              <Ionicons name="checkmark" size={14} color="#fff" />
            </View>
          )}
          {!unlocked && (
            <View style={{ position: 'absolute', bottom: 4 }}>
              <Ionicons name="lock-closed" size={14} color="#64748B" />
            </View>
          )}
        </Animated.View>
      </Pressable>

      <Text
        numberOfLines={2}
        style={{
          marginTop: 6,
          fontSize: 10,
          fontWeight: '700',
          textAlign: 'center',
          color: unlocked ? '#1E293B' : '#94A3B8',
          maxWidth: mapNodeSize + 24,
        }}
      >
        {world.title}
      </Text>

      {unlocked && progressPercent > 0 && progressPercent < 100 && (
        <View style={{ width: mapNodeSize, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, marginTop: 4, overflow: 'hidden' }}>
          <View style={{ width: `${progressPercent}%`, height: '100%', backgroundColor: world.accentColor, borderRadius: 2 }} />
        </View>
      )}

      {unlocked && getAgeVisualConfig(ageGroup).showDetailLabels && (
        <Text style={{ fontSize: 8, color: '#64748B', marginTop: 2 }}>
          {ATMOSPHERE_LABELS[world.atmosphere]}
        </Text>
      )}
    </View>
  );
}

export { MAP_W };
