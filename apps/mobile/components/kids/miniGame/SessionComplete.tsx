import { useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withSpring,
  withSequence,
  FadeIn,
  ZoomIn,
} from 'react-native-reanimated';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../../lib/kids/theme';
import type { MascotType } from '@logora/shared/types/database';
import { MascotCharacter } from '../mascot/MascotCharacter';
import type { EquippedAccessories, MascotState } from '../../../lib/kids/mascot';

interface SessionCompleteProps {
  gameTitle: string;
  sessionStars: number;
  coinsEarned: number;
  xpEarned: number;
  avgScore: number;
  onContinue: () => void;
  mascot?: MascotType;
  mascotState?: MascotState;
  accessories?: EquippedAccessories;
}

function AnimatedStar({ index, filled }: { index: number; filled: boolean }) {
  const scale = useSharedValue(0);

  useEffect(() => {
    if (filled) {
      scale.value = withDelay(
        index * 200,
        withSequence(withSpring(1.3, { damping: 8 }), withSpring(1, { damping: 12 })),
      );
    }
  }, [filled]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: filled ? 1 : 0.35,
  }));

  return (
    <Animated.Text style={[style, { fontSize: 40, marginHorizontal: 4 }]}>
      {filled ? '⭐' : '☆'}
    </Animated.Text>
  );
}

export function SessionComplete({
  gameTitle,
  sessionStars,
  coinsEarned,
  xpEarned,
  avgScore,
  onContinue,
  mascot = 'panda',
  mascotState,
  accessories,
}: SessionCompleteProps) {
  const state = mascotState ?? (sessionStars >= 3 ? 'victory' : 'celebrate');

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Animated.View entering={ZoomIn.duration(400)}>
        <MascotCharacter type={mascot} state={state} size="xl" accessories={accessories} />
      </Animated.View>
      <Animated.Text
        entering={FadeIn.delay(200)}
        style={{ fontSize: 24, fontWeight: 'bold', color: KIDS_THEME.paper, marginTop: 12, textAlign: 'center' }}
      >
        {gameTitle} Tamamlandı!
      </Animated.Text>

      <View style={{ flexDirection: 'row', marginTop: 20, marginBottom: 8 }}>
        {[0, 1, 2].map((i) => (
          <AnimatedStar key={i} index={i} filled={sessionStars > i} />
        ))}
      </View>

      <Animated.View
        entering={FadeIn.delay(600)}
        style={{
          backgroundColor: KIDS_THEME.paper,
          borderRadius: 20,
          padding: 20,
          width: '100%',
          marginTop: 16,
          ...STORYBOOK_SHADOW.card,
        }}
      >
        <Text style={{ textAlign: 'center', fontWeight: 'bold', color: KIDS_THEME.ink, fontSize: 16, marginBottom: 12 }}>
          Ödüllerin
        </Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 28 }}>💰</Text>
            <Text style={{ fontWeight: 'bold', fontSize: 20, color: KIDS_THEME.gold }}>+{coinsEarned}</Text>
            <Text style={{ fontSize: 11, color: KIDS_THEME.inkSoft }}>Jeton</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 28 }}>⚡</Text>
            <Text style={{ fontWeight: 'bold', fontSize: 20, color: KIDS_THEME.magic }}>+{xpEarned}</Text>
            <Text style={{ fontSize: 11, color: KIDS_THEME.inkSoft }}>Deneyim</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 28 }}>🎯</Text>
            <Text style={{ fontWeight: 'bold', fontSize: 20, color: KIDS_THEME.success }}>{avgScore}</Text>
            <Text style={{ fontSize: 11, color: KIDS_THEME.inkSoft }}>Ort. Skor</Text>
          </View>
        </View>
        {sessionStars >= 3 && (
          <View style={{ marginTop: 12, backgroundColor: '#FEF3C7', borderRadius: 12, padding: 10 }}>
            <Text style={{ textAlign: 'center', fontWeight: '600', color: '#B45309', fontSize: 12 }}>
              🏅 Mükemmel rozet ilerlemesi +1
            </Text>
          </View>
        )}
      </Animated.View>

      <Pressable
        onPress={onContinue}
        style={{
          marginTop: 24,
          backgroundColor: KIDS_THEME.paper,
          borderRadius: 16,
          paddingVertical: 16,
          paddingHorizontal: 40,
          ...STORYBOOK_SHADOW.float,
        }}
      >
        <Text style={{ fontWeight: 'bold', fontSize: 16, color: KIDS_THEME.magic }}>Harika! Devam Et</Text>
      </Pressable>
    </View>
  );
}
