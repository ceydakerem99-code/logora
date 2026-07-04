import { View, Text } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, useSharedValue } from 'react-native-reanimated';
import { useEffect } from 'react';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../lib/kids/theme';
import type { SpeechPrompt } from '../../lib/kids/games';

/** Factory for simple 2.5D game scene cards */
export function GameSceneCard({
  emoji,
  title,
  prompt,
  accentColor,
  extra,
}: {
  emoji: string;
  title: string;
  prompt: SpeechPrompt;
  accentColor: string;
  extra?: React.ReactNode;
}) {
  return (
    <View className="mx-4 mb-4">
      <View
        className="rounded-3xl p-6 items-center border-4 border-white/50"
        style={{ backgroundColor: KIDS_THEME.paper, ...STORYBOOK_SHADOW.card }}
      >
        <Text className="text-6xl mb-2">{emoji}</Text>
        <Text className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: accentColor }}>
          {title}
        </Text>
        <Text className="text-3xl font-bold text-center mb-2" style={{ color: KIDS_THEME.ink }}>
          {prompt.displayText}
        </Text>
        {extra}
      </View>
    </View>
  );
}

/** Rocket rises with score */
export function RocketScene({
  prompt,
  score,
  passed,
}: {
  prompt: SpeechPrompt;
  score: number | null;
  passed: boolean;
}) {
  const y = useSharedValue(80);
  useEffect(() => {
    const target = passed ? 0 : score != null ? 80 - (score / 100) * 60 : 80;
    y.value = withSpring(target, { damping: 12 });
  }, [score, passed]);

  const rocketStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
  }));

  return (
    <GameSceneCard emoji="🚀" title="Space Echo" prompt={prompt} accentColor="#6366F1">
      <Animated.View style={rocketStyle}>
        <Text className="text-5xl">🚀</Text>
      </Animated.View>
      <View className="flex-row mt-4">
        {[0, 1, 2].map((i) => (
          <Text key={i} className="text-2xl mx-1 opacity-70">
            ⭐
          </Text>
        ))}
      </View>
    </GameSceneCard>
  );
}

export function BubbleScene({ prompt, passed }: { prompt: SpeechPrompt; passed: boolean }) {
  return (
    <GameSceneCard emoji="🫧" title="Bubble Ocean" prompt={prompt} accentColor="#0EA5E9">
      <View className="flex-row flex-wrap justify-center mt-2">
        {['🫧', '🫧', '🫧'].map((b, i) => (
          <Text key={i} className="text-4xl mx-1" style={{ opacity: passed && i === 1 ? 0.2 : 1 }}>
            {b}
          </Text>
        ))}
      </View>
    </GameSceneCard>
  );
}

export function CrystalScene({ prompt, passed }: { prompt: SpeechPrompt; passed: boolean }) {
  return (
    <GameSceneCard emoji="💎" title="Whisper Forest" prompt={prompt} accentColor="#10B981">
      <Text className="text-5xl mt-2" style={{ opacity: passed ? 1 : 0.35 }}>
        {passed ? '💎✨' : '🪨'}
      </Text>
    </GameSceneCard>
  );
}

export function BridgeScene({ prompt, passed }: { prompt: SpeechPrompt; passed: boolean }) {
  return (
    <GameSceneCard emoji="🌉" title="Candy Kingdom" prompt={prompt} accentColor="#EC4899">
      <Text className="text-center text-gray-500 text-sm mt-1">{prompt.displayText}</Text>
      <View className="flex-row mt-3">
        {[1, 2, 3].map((s) => (
          <View
            key={s}
            className="h-3 flex-1 mx-0.5 rounded-full"
            style={{ backgroundColor: passed || s <= 2 ? '#F472B6' : '#E5E7EB' }}
          />
        ))}
      </View>
    </GameSceneCard>
  );
}

export function StoryScene({ prompt }: { prompt: SpeechPrompt }) {
  return (
    <GameSceneCard emoji="📖" title="Magic Library" prompt={prompt} accentColor="#8B5CF6">
      <Text className="text-base text-center text-gray-600 mt-2 italic">{prompt.displayText}</Text>
    </GameSceneCard>
  );
}

export function RhythmScene({ prompt, passed }: { prompt: SpeechPrompt; passed: boolean }) {
  return (
    <GameSceneCard emoji="🏃" title="Rhythm Run" prompt={prompt} accentColor="#7C3AED">
      <Text className="text-5xl">{passed ? '🐼💨' : '🐼'}</Text>
    </GameSceneCard>
  );
}

export function PaintScene({ prompt, passed }: { prompt: SpeechPrompt; passed: boolean }) {
  return (
    <GameSceneCard emoji="🎨" title="Paint With Words" prompt={prompt} accentColor="#F97316">
      <View className="flex-row mt-2">
        {['🔴', '🟡', '🔵', '🟢'].map((c, i) => (
          <Text key={i} className="text-3xl mx-1" style={{ opacity: passed ? 1 : i > 0 ? 0.25 : 1 }}>
            {c}
          </Text>
        ))}
      </View>
    </GameSceneCard>
  );
}

export function ChestScene({ prompt, passed }: { prompt: SpeechPrompt; passed: boolean }) {
  return (
    <GameSceneCard emoji="📦" title="Hidden Chest" prompt={prompt} accentColor="#EAB308">
      <Text className="text-5xl">{passed ? '🎁✨' : '❓📦'}</Text>
    </GameSceneCard>
  );
}

export function BossScene({ prompt, passed }: { prompt: SpeechPrompt; passed: boolean }) {
  return (
    <GameSceneCard emoji="👹" title="Bulmaca Koruyucusu" prompt={prompt} accentColor="#DC2626">
      <Text className="text-5xl">{passed ? '🚪✨' : '👹🚪'}</Text>
    </GameSceneCard>
  );
}

export function LetterScene({ prompt, passed }: { prompt: SpeechPrompt; passed: boolean }) {
  return (
    <GameSceneCard emoji="🔤" title="Lost Letter" prompt={prompt} accentColor="#059669">
      <View className="w-16 h-16 rounded-2xl items-center justify-center mt-2" style={{ backgroundColor: passed ? '#D1FAE5' : '#FEE2E2' }}>
        <Text className="text-3xl font-bold" style={{ color: KIDS_THEME.ink }}>
          {prompt.displayText.charAt(0)}
        </Text>
      </View>
    </GameSceneCard>
  );
}
