import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet } from 'react-native';
import { AuthGuard } from '../../components/AuthGuard';
import { ScreenTimeGuard } from '../../components/parent/ScreenTimeGuard';
import {
  TabFadeProvider,
  getTabFadeProviderProps,
  useTabFadeScreenOptions,
} from '../../components/ui/TabFadeTransition';
import { CHILD_THEME } from '@logora/shared/design';

function TabIcon({
  name,
  outline,
  color,
  focused,
}: {
  name: keyof typeof Ionicons.glyphMap;
  outline: keyof typeof Ionicons.glyphMap;
  color: string;
  focused: boolean;
}) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      <Ionicons name={focused ? name : outline} size={focused ? 26 : 24} color={color} />
    </View>
  );
}

export default function ChildLayout() {
  return (
    <AuthGuard allowedGroup="child">
      <ScreenTimeGuard>
        <TabFadeProvider {...getTabFadeProviderProps('child')}>
          <ChildTabs />
        </TabFadeProvider>
      </ScreenTimeGuard>
    </AuthGuard>
  );
}

function ChildTabs() {
  const screenOptions = useTabFadeScreenOptions('child');

  return (
    <Tabs screenOptions={screenOptions}>
          <Tabs.Screen
            name="index"
            options={{ href: null }}
          />
          <Tabs.Screen
            name="home"
            options={{
              title: 'Ana Sayfa',
              tabBarIcon: ({ color, focused }) => (
                <TabIcon name="home" outline="home-outline" color={color} focused={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="world-map"
            options={{
              title: 'Dünyalar',
              tabBarIcon: ({ color, focused }) => (
                <TabIcon name="map" outline="map-outline" color={color} focused={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="reward-island"
            options={{
              title: 'Ödüller',
              tabBarIcon: ({ color, focused }) => (
                <TabIcon name="gift" outline="gift-outline" color={color} focused={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="profile"
            options={{
              title: 'Profilim',
              tabBarIcon: ({ color, focused }) => (
                <TabIcon name="person" outline="person-outline" color={color} focused={focused} />
              ),
            }}
          />
          {/* Hidden routes */}
          <Tabs.Screen name="exercises" options={{ href: null }} />
          <Tabs.Screen name="games" options={{ href: null }} />
          <Tabs.Screen name="world" options={{ href: null }} />
          <Tabs.Screen name="progress" options={{ href: null }} />
          <Tabs.Screen name="family" options={{ href: null }} />
          <Tabs.Screen name="quests" options={{ href: null }} />
          <Tabs.Screen name="voice-archive" options={{ href: null }} />
          <Tabs.Screen name="notifications" options={{ href: null }} />
          <Tabs.Screen name="settings" options={{ href: null }} />
          <Tabs.Screen name="parent-approval" options={{ href: null }} />
          <Tabs.Screen name="mascot-customize" options={{ href: null }} />
        <Tabs.Screen name="session-summary" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 7,
    minWidth: 52,
    alignItems: 'center',
  },
  iconWrapActive: {
    backgroundColor: CHILD_THEME.colors.primary + '20',
  },
});
