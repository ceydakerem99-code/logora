import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  TabFadeProvider,
  getTabFadeProviderProps,
  useTabFadeScreenOptions,
} from '../../../components/ui/TabFadeTransition';

function TherapistTabs() {
  const screenOptions = useTabFadeScreenOptions('therapist');

  return (
    <Tabs screenOptions={screenOptions}>
      <Tabs.Screen
        name="patients"
        options={{
          title: 'Danışanlar',
          tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Analitik',
          tabBarIcon: ({ color, size }) => <Ionicons name="analytics" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="assign-exercise"
        options={{
          title: 'Görevler',
          tabBarIcon: ({ color, size }) => <Ionicons name="clipboard" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: 'Topluluk',
          tabBarIcon: ({ color, size }) => <Ionicons name="chatbubbles" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Ayarlar',
          tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}

export default function TherapistTabsLayout() {
  return (
    <TabFadeProvider {...getTabFadeProviderProps('therapist')}>
      <TherapistTabs />
    </TabFadeProvider>
  );
}
