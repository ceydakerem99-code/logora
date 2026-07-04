import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { BouncePressable } from './BouncePressable';
import { KIDS_GAMES, type GameId } from '../../../lib/kids/games';
import { HOME } from './homeTheme';

const QUICK_GAMES: GameId[] = ['rocket-voice', 'bubble-catch', 'word-bridge', 'crystal-match'];

const DISPLAY: Record<string, { title: string; colors: [string, string]; emoji?: string }> = {
  'rocket-voice': { title: 'Roket Sesi', colors: ['#BAE6FD', '#38BDF8'], emoji: '🚀' },
  'bubble-catch': { title: 'Balon Yakala', colors: ['#FECDD3', '#FB7185'], emoji: '🎈' },
  'word-bridge': { title: 'Kelime Köprüsü', colors: ['#FDE68A', '#FBBF24'], emoji: '🌉' },
  'crystal-match': { title: 'Kristal Eşleştir', colors: ['#99F6E4', '#5EEAD4'], emoji: '💎' },
};

export function KidsHomeMiniGames() {
  const router = useRouter();
  const games = QUICK_GAMES.map((id) => KIDS_GAMES.find((g) => g.id === id)).filter(Boolean) as typeof KIDS_GAMES;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Hızlı Oyunlar</Text>
        <Pressable onPress={() => router.push('/(child)/games' as any)}>
          <Text style={styles.seeAll}>Hepsini Gör</Text>
        </Pressable>
      </View>

      <View style={styles.grid}>
        {games.map((game, i) => {
          const meta = DISPLAY[game.id] ?? { title: game.title, colors: [HOME.lavenderSoft, HOME.skySoft] as [string, string] };
          return (
            <GameTile
              key={game.id}
              emoji={meta.emoji ?? game.emoji}
              title={meta.title}
              colors={meta.colors}
              delay={i * 120}
              onPress={() => router.push(game.route as any)}
            />
          );
        })}
      </View>
    </View>
  );
}

function GameTile({
  emoji,
  title,
  colors,
  delay,
  onPress,
}: {
  emoji: string;
  title: string;
  colors: [string, string];
  delay: number;
  onPress: () => void;
}) {
  const float = useSharedValue(0);

  useEffect(() => {
    const t = setTimeout(() => {
      float.value = withRepeat(
        withSequence(withTiming(-5, { duration: 1200 }), withTiming(0, { duration: 1200 })),
        -1,
        true,
      );
    }, delay);
    return () => clearTimeout(t);
  }, [delay]);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));

  return (
    <BouncePressable onPress={onPress} style={styles.tileWrap}>
      <LinearGradient colors={colors} style={styles.tile}>
        <Animated.Text style={[styles.emoji, iconStyle]}>{emoji}</Animated.Text>
        <Text style={styles.gameTitle} numberOfLines={2}>{title}</Text>
      </LinearGradient>
    </BouncePressable>
  );
}

const styles = StyleSheet.create({
  section: { marginHorizontal: 20, marginBottom: 22 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: { fontSize: 18, fontWeight: '900', color: HOME.ink },
  seeAll: { fontSize: 13, fontWeight: '800', color: HOME.lavenderDeep },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tileWrap: {
    width: '47%',
    flexGrow: 1,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: HOME.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  tile: {
    minHeight: 124,
    paddingVertical: 18,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.65)',
    borderRadius: 24,
  },
  emoji: { fontSize: 48, marginBottom: 10 },
  gameTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: HOME.ink,
    textAlign: 'center',
  },
});
