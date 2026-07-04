import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AuthGuard } from '../../components/AuthGuard';
import {
  TabFadeProvider,
  getTabFadeProviderProps,
  useTabFadeScreenOptions,
} from '../../components/ui/TabFadeTransition';

function ParentTabs() {
  const screenOptions = useTabFadeScreenOptions('parent');

  return (
    <Tabs screenOptions={screenOptions}>
      <Tabs.Screen
        name="children"
        options={{
          title: 'Ana Sayfa',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title: 'İlerleme',
          tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="rewards"
        options={{
          title: 'Ödüller',
          tabBarIcon: ({ color, size }) => <Ionicons name="gift" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Ayarlar',
          tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />,
        }}
      />
      {/* Hidden */}
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="dashboard" options={{ href: null }} />
      <Tabs.Screen name="child-profiles" options={{ href: null }} />
      <Tabs.Screen name="analytics" options={{ href: null }} />
      <Tabs.Screen name="community" options={{ href: null }} />
      <Tabs.Screen name="community-post" options={{ href: null }} />
      <Tabs.Screen name="screen-time" options={{ href: null }} />
      <Tabs.Screen name="content-control" options={{ href: null }} />
      <Tabs.Screen name="rewards-control" options={{ href: null }} />
      <Tabs.Screen name="therapist-connect" options={{ href: null }} />
      <Tabs.Screen name="voice-history" options={{ href: null }} />
      <Tabs.Screen name="notifications" options={{ href: null }} />
      <Tabs.Screen name="account" options={{ href: null }} />
      <Tabs.Screen name="subscription" options={{ href: null }} />
    </Tabs>
  );
}

export default function ParentLayout() {
  return (
    <AuthGuard allowedGroup="parent">
      <TabFadeProvider {...getTabFadeProviderProps('parent')}>
        <ParentTabs />
      </TabFadeProvider>
    </AuthGuard>
  );
}
