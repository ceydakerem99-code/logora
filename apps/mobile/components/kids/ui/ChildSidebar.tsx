import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CHILD_UI } from './ChildDesignSystem';

export interface ChildNavItem {
  id: string;
  label: string;
  route: string;
  icon: keyof typeof Ionicons.glyphMap;
  matchPrefix?: string;
}

export const CHILD_NAV_ITEMS: ChildNavItem[] = [
  { id: 'home', label: 'Ana Sayfa', route: '/(child)/home', icon: 'home' },
  { id: 'worlds', label: 'Dünyalar', route: '/(child)/world-map', icon: 'map', matchPrefix: '/(child)/world' },
  { id: 'exercises', label: 'Egzersizler', route: '/(child)/exercises', icon: 'mic' },
  { id: 'games', label: 'Mini Oyunlar', route: '/(child)/games', icon: 'game-controller', matchPrefix: '/(child)/games' },
  { id: 'rewards', label: 'Ödüller', route: '/(child)/reward-island', icon: 'gift' },
  { id: 'progress', label: 'İlerlemem', route: '/(child)/progress', icon: 'bar-chart' },
  { id: 'family', label: 'Ailem', route: '/(child)/family', icon: 'people' },
];

interface ChildSidebarProps {
  childName: string;
  coins: number;
  collapsed?: boolean;
}

export function ChildSidebar({ childName, coins, collapsed }: ChildSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const isActive = (item: ChildNavItem) => {
    if (pathname === item.route.replace('/(child)', '') || pathname.endsWith(item.route.split('/').pop()!)) return true;
    if (item.matchPrefix && pathname.includes(item.route.split('/').pop()!)) return true;
    const segment = item.route.split('/').pop();
    return segment ? pathname.includes(segment) : false;
  };

  return (
    <View style={[styles.sidebar, collapsed && styles.sidebarCollapsed]}>
      <View style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarEmoji}>🦁</Text>
        </View>
        {!collapsed && (
          <>
            <Text style={styles.name} numberOfLines={1}>{childName}</Text>
            <View style={styles.coinRow}>
              <Text style={styles.coinEmoji}>🪙</Text>
              <Text style={styles.coinText}>{coins}</Text>
            </View>
          </>
        )}
      </View>

      <ScrollView style={styles.nav} showsVerticalScrollIndicator={false}>
        {CHILD_NAV_ITEMS.map((item) => {
          const active = isActive(item);
          return (
            <Pressable
              key={item.id}
              onPress={() => router.push(item.route as any)}
              style={[styles.navItem, active && styles.navItemActive]}
            >
              <Ionicons name={item.icon} size={20} color={active ? '#fff' : CHILD_UI.purple} />
              {!collapsed && (
                <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      {!collapsed && (
        <View style={styles.footer}>
          <Pressable onPress={() => router.push('/(child)/settings' as any)} style={styles.settingsBtn}>
            <Ionicons name="settings-outline" size={18} color={CHILD_UI.purple} />
            <Text style={styles.settingsText}>Ayarlar</Text>
          </Pressable>
          <Text style={styles.logo}>LOGORA</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 168,
    backgroundColor: '#fff',
    borderRightWidth: 1,
    borderRightColor: CHILD_UI.border,
    paddingTop: 12,
    paddingBottom: 16,
  },
  sidebarCollapsed: { width: 64 },
  profile: { alignItems: 'center', paddingHorizontal: 12, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: CHILD_UI.border },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: CHILD_UI.yellowBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: CHILD_UI.yellow,
  },
  avatarEmoji: { fontSize: 28 },
  name: { fontSize: 14, fontWeight: '800', color: CHILD_UI.text, marginTop: 8 },
  coinRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4, backgroundColor: CHILD_UI.purpleLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  coinEmoji: { fontSize: 12 },
  coinText: { fontSize: 13, fontWeight: '800', color: CHILD_UI.purple },
  nav: { flex: 1, paddingTop: 8, paddingHorizontal: 8 },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 4,
  },
  navItemActive: { backgroundColor: CHILD_UI.purple },
  navLabel: { fontSize: 13, fontWeight: '700', color: CHILD_UI.textSecondary },
  navLabelActive: { color: '#fff' },
  footer: { paddingHorizontal: 16, paddingTop: 12 },
  settingsBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, paddingVertical: 8 },
  settingsText: { fontSize: 13, fontWeight: '700', color: CHILD_UI.purple },
  logo: { fontSize: 11, fontWeight: '900', color: CHILD_UI.purple, letterSpacing: 2 },
});
