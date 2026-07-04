import { View, Text, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { KidsGameDefinition } from '../../../lib/kids/games';
import { BouncePressable } from '../home/BouncePressable';
import { HOME } from '../home/homeTheme';

interface WorldHubGamesGridProps {
  games: KidsGameDefinition[];
  level: number;
  isGameUnlocked: (gameId: string, level: number) => boolean;
  onGamePress: (route: string, gameId: string) => void;
}

export function WorldHubGamesGrid({ games, level, isGameUnlocked, onGamePress }: WorldHubGamesGridProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>🎮 Oyunlar</Text>
      <View style={styles.grid}>
        {games.map((game) => {
          const unlocked = isGameUnlocked(game.id, level);
          return (
            <BouncePressable
              key={game.id}
              onPress={() => {
                if (!unlocked) {
                  Alert.alert('Kilitli', 'Bu oyun henüz açılmadı.');
                  return;
                }
                onGamePress(game.route, game.id);
              }}
              style={[styles.tileWrap, !unlocked && styles.tileLocked]}
            >
              <LinearGradient
                colors={unlocked ? [game.color + '55', game.color + 'CC'] : ['#E2E8F0', '#CBD5E1']}
                style={styles.tile}
              >
                <Text style={styles.emoji}>{game.emoji}</Text>
                <Text style={styles.gameTitle} numberOfLines={2}>{game.title}</Text>
                <Text style={styles.focus} numberOfLines={1}>{game.therapyFocus}</Text>
                <View style={styles.playRow}>
                  {unlocked ? (
                    <>
                      <Ionicons name="play-circle" size={22} color={HOME.lavenderDeep} />
                      <Text style={styles.playText}>Oyna</Text>
                    </>
                  ) : (
                    <Ionicons name="lock-closed" size={18} color={HOME.inkSoft} />
                  )}
                </View>
              </LinearGradient>
            </BouncePressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginHorizontal: 20, marginBottom: 20 },
  title: { fontSize: 18, fontWeight: '900', color: HOME.ink, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tileWrap: {
    width: '47%',
    flexGrow: 1,
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: HOME.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  tileLocked: { opacity: 0.65 },
  tile: {
    minHeight: 148,
    padding: 14,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.65)',
  },
  emoji: { fontSize: 36, marginBottom: 8 },
  gameTitle: { fontSize: 13, fontWeight: '900', color: HOME.ink, marginBottom: 4 },
  focus: { fontSize: 10, fontWeight: '600', color: HOME.inkSoft, marginBottom: 10 },
  playRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 'auto' },
  playText: { fontSize: 12, fontWeight: '800', color: HOME.lavenderDeep },
});
