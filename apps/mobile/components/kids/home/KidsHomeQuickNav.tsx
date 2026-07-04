import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { BouncePressable } from './BouncePressable';
import { HOME } from './homeTheme';

interface KidsHomeQuickNavProps {
  activeWorldId: string;
}

const ITEMS = [
  { id: 'play', emoji: '🎮', label: 'Oyna', colors: ['#FFE066', HOME.yellow] as [string, string] },
  { id: 'map', emoji: '🗺️', label: 'Harita', colors: ['#BAE6FD', '#7DD3FC'] as [string, string] },
  { id: 'rewards', emoji: '🎁', label: 'Ödüller', colors: ['#DDD6FE', '#A78BFA'] as [string, string] },
];

export function KidsHomeQuickNav({ activeWorldId }: KidsHomeQuickNavProps) {
  const router = useRouter();

  const routes: Record<string, () => void> = {
    play: () => router.push(`/(child)/world/hub/${activeWorldId}` as any),
    map: () => router.push('/(child)/world-map' as any),
    rewards: () => router.push('/(child)/reward-island' as any),
  };

  return (
    <View style={styles.wrap}>
      {ITEMS.map((item) => (
        <BouncePressable key={item.id} onPress={routes[item.id]} style={styles.tileWrap}>
          <LinearGradient colors={item.colors} style={styles.tile}>
            <Text style={styles.emoji}>{item.emoji}</Text>
            <Text style={styles.label}>{item.label}</Text>
          </LinearGradient>
        </BouncePressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    gap: 10,
  },
  tileWrap: {
    flex: 1,
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: HOME.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.65)',
    minHeight: 96,
  },
  emoji: { fontSize: 32, marginBottom: 6 },
  label: { fontSize: 13, fontWeight: '900', color: HOME.ink },
});
