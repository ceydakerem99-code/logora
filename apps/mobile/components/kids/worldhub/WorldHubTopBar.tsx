import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BouncePressable } from '../home/BouncePressable';
import { HOME } from '../home/homeTheme';
import type { KidsWorld } from '../../../lib/kids/worlds';
import { ATMOSPHERE_LABELS } from '../../../lib/kids/worlds';

interface WorldHubTopBarProps {
  world: KidsWorld;
  crystals: number;
  progressPercent: number;
  onBack: () => void;
}

export function WorldHubTopBar({ world, crystals, progressPercent, onBack }: WorldHubTopBarProps) {
  return (
    <View style={styles.wrap}>
      <BouncePressable onPress={onBack} style={styles.back}>
        <Ionicons name="arrow-back" size={22} color={HOME.lavenderDeep} />
      </BouncePressable>

      <View style={styles.center}>
        <Text style={styles.title} numberOfLines={1}>{world.title}</Text>
        <Text style={styles.sub}>{ATMOSPHERE_LABELS[world.atmosphere]}</Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.pill}>
          <Text style={styles.pillEmoji}>💎</Text>
          <Text style={styles.pillValue}>{crystals}</Text>
        </View>
        <Text style={styles.progress}>{progressPercent}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 10,
  },
  back: {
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
    elevation: 3,
  },
  center: { flex: 1, minWidth: 0 },
  title: { fontSize: 18, fontWeight: '900', color: HOME.ink },
  sub: { fontSize: 11, fontWeight: '700', color: HOME.inkSoft, marginTop: 2 },
  stats: { alignItems: 'flex-end', gap: 4 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: HOME.skySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 4,
  },
  pillEmoji: { fontSize: 12 },
  pillValue: { fontSize: 13, fontWeight: '900', color: HOME.ink },
  progress: { fontSize: 11, fontWeight: '800', color: HOME.lavenderDeep },
});
