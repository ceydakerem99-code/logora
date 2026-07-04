import { View, Text, StyleSheet, Pressable } from 'react-native';
import { HOME } from '../home/homeTheme';

export type WorldHubSection = 'play' | 'explore';

interface WorldHubSectionTabsProps {
  active: WorldHubSection;
  onChange: (section: WorldHubSection) => void;
}

export function WorldHubSectionTabs({ active, onChange }: WorldHubSectionTabsProps) {
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => onChange('play')}
        style={[styles.tab, active === 'play' && styles.tabActive]}
      >
        <Text style={[styles.tabText, active === 'play' && styles.tabTextActive]}>🎮 Oyna</Text>
      </Pressable>
      <Pressable
        onPress={() => onChange('explore')}
        style={[styles.tab, active === 'explore' && styles.tabActive]}
      >
        <Text style={[styles.tabText, active === 'explore' && styles.tabTextActive]}>🔍 Keşfet</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: HOME.white,
    borderRadius: 18,
    padding: 4,
    shadowColor: HOME.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: HOME.lavenderSoft },
  tabText: { fontSize: 14, fontWeight: '800', color: HOME.inkSoft },
  tabTextActive: { color: HOME.lavenderDeep },
});
