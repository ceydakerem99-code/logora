import { Tabs } from 'expo-router';
import { AdultThemeProvider } from '../../components/adult/AdultThemeProvider';
import { AdultTabBar } from '../../components/adult/AdultTabBar';
import { AuthGuard } from '../../components/AuthGuard';
import { TabFadeProvider } from '../../components/ui/TabFadeTransition';
import { useAdultTheme } from '../../components/adult/AdultThemeProvider';

function AdultTabs() {
  const theme = useAdultTheme();

  return (
    <TabFadeProvider backgroundColor={theme.background} tabBarInset={88}>
      <Tabs
        tabBar={(props) => <AdultTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
      <Tabs.Screen name="dashboard" options={{ title: 'Ana Sayfa' }} />
      <Tabs.Screen name="practice" options={{ title: 'Pratik' }} />
      <Tabs.Screen name="relaxation" options={{ title: 'Rahatlama' }} />
      <Tabs.Screen name="progress" options={{ title: 'İlerleme' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
      <Tabs.Screen name="voice-history" options={{ href: null }} />
      <Tabs.Screen name="challenges" options={{ href: null }} />
      <Tabs.Screen name="practice-session" options={{ href: null }} />
      <Tabs.Screen name="public-speaking" options={{ href: null }} />
      <Tabs.Screen name="simulation/index" options={{ href: null }} />
      <Tabs.Screen name="simulation/[id]" options={{ href: null }} />
      <Tabs.Screen name="session/[id]" options={{ href: null }} />
      <Tabs.Screen name="account" options={{ href: null }} />
      <Tabs.Screen name="subscription" options={{ href: null }} />
      </Tabs>
    </TabFadeProvider>
  );
}

export default function AdultLayout() {
  return (
    <AuthGuard allowedGroup="adult">
      <AdultThemeProvider>
        <AdultTabs />
      </AdultThemeProvider>
    </AuthGuard>
  );
}
