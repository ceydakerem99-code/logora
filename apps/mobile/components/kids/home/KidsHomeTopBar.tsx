import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { MascotType } from '@logora/shared/types/database';
import type { EquippedAccessories } from '../../../lib/kids/mascot';
import { MascotCharacter } from '../mascot/MascotCharacter';
import { ChildModeParentExitChip } from '../../../components/ChildModeActions';
import { BouncePressable } from './BouncePressable';
import { HOME } from './homeTheme';

interface KidsHomeTopBarProps {
  childName: string;
  mascot: MascotType;
  equipped?: EquippedAccessories;
  streak: number;
  coins: number;
  crystals: number;
}

export function KidsHomeTopBar({
  childName,
  mascot,
  equipped,
  streak,
  coins,
  crystals,
}: KidsHomeTopBarProps) {
  const router = useRouter();

  return (
    <View style={styles.wrap}>
      <View style={styles.row1}>
        <View style={styles.profile}>
          <BouncePressable
            onPress={() => router.push('/(child)/mascot-customize' as any)}
            style={styles.avatar}
          >
            <MascotCharacter type={mascot} state="happy" size="xs" accessories={equipped} showShadow={false} />
          </BouncePressable>
          <View style={styles.greetingCol}>
            <Text style={styles.greeting}>Merhaba {childName}! 👋</Text>
            <Text style={styles.customizeHint}>Maskotu özelleştir →</Text>
          </View>
        </View>
        <View style={styles.actions}>
          <ChildModeParentExitChip />
          <BouncePressable onPress={() => router.push('/(child)/settings' as any)} style={styles.settings}>
            <Ionicons name="settings-sharp" size={22} color={HOME.lavenderDeep} />
          </BouncePressable>
        </View>
      </View>

      <View style={styles.row2}>
        <View style={[styles.pill, styles.pillStreak]}>
          <Text style={styles.pillEmoji}>🔥</Text>
          <Text style={styles.pillText}>{streak} Gün Serisi</Text>
        </View>
        <View style={[styles.pill, styles.pillCoin]}>
          <Text style={styles.pillEmoji}>🪙</Text>
          <Text style={styles.pillValue}>{coins}</Text>
        </View>
        <View style={[styles.pill, styles.pillCrystal]}>
          <Text style={styles.pillEmoji}>💎</Text>
          <Text style={styles.pillValue}>{crystals}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 10,
    gap: 12,
  },
  row1: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: HOME.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: HOME.lavenderSoft,
    overflow: 'visible',
    shadowColor: HOME.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  greetingCol: { flex: 1, minWidth: 0 },
  greeting: { fontSize: 18, fontWeight: '900', color: HOME.ink },
  customizeHint: { fontSize: 10, fontWeight: '700', color: HOME.lavenderDeep, marginTop: 2 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  settings: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: HOME.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: HOME.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  row2: { flexDirection: 'row', gap: 8 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 22,
    gap: 5,
    shadowColor: HOME.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  pillStreak: { backgroundColor: '#FFF7ED', flex: 1.4, borderWidth: 1, borderColor: '#FED7AA' },
  pillCoin: { backgroundColor: '#FFF9E6', flex: 0.7 },
  pillCrystal: { backgroundColor: HOME.skySoft, flex: 0.7 },
  pillEmoji: { fontSize: 14 },
  pillText: { fontSize: 12, fontWeight: '800', color: HOME.ink },
  pillValue: { fontSize: 14, fontWeight: '900', color: HOME.ink },
});
