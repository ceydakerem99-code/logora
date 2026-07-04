import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BouncePressable } from '../home/BouncePressable';
import { SPACING, RADIUS, SHADOW } from '@logora/shared/design';

interface WorldMapTopBarProps {
  completedWorlds: number;
  totalWorlds: number;
  crystals: number;
}

export function WorldMapTopBar({ completedWorlds, totalWorlds, crystals }: WorldMapTopBarProps) {
  const router = useRouter();

  return (
    <LinearGradient colors={['#6C63FFEE', '#9B8CFFDD']} style={styles.bar}>
      <BouncePressable onPress={() => router.back()} style={styles.backBtn}>
        <Ionicons name="chevron-back" size={24} color="#fff" />
      </BouncePressable>

      <View style={styles.center}>
        <Text style={styles.title}>Dünya Haritası</Text>
        <Text style={styles.progress}>
          {completedWorlds} / {totalWorlds} Dünya
        </Text>
      </View>

      <View style={styles.crystalPill}>
        <Text style={styles.crystalEmoji}>💎</Text>
        <Text style={styles.crystalCount}>{crystals}</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomLeftRadius: RADIUS.lg,
    borderBottomRightRadius: RADIUS.lg,
    ...SHADOW.glow,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { flex: 1, alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '800', color: '#fff' },
  progress: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.9)', marginTop: 2 },
  crystalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    gap: 4,
  },
  crystalEmoji: { fontSize: 16 },
  crystalCount: { fontSize: 15, fontWeight: '900', color: '#fff' },
});
