import { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';
import { getModeTheme, type AppMode } from '@logora/shared/design';
import { SHADOW, RADIUS } from '@logora/shared/design';

export function getLogoraTabBarOptions(mode: AppMode): BottomTabNavigationOptions {
  const theme = getModeTheme(mode);

  return {
    headerShown: false,
    tabBarActiveTintColor: theme.colors.primary,
    tabBarInactiveTintColor: theme.colors.textMuted,
    tabBarStyle: {
      backgroundColor: theme.colors.surface,
      borderTopWidth: 0,
      height: mode === 'child' ? 88 : theme.tabBarHeight,
      paddingBottom: mode === 'child' ? 24 : 28,
      paddingTop: mode === 'child' ? 10 : 8,
      borderTopLeftRadius: mode === 'child' ? RADIUS.lg : 0,
      borderTopRightRadius: mode === 'child' ? RADIUS.lg : 0,
      ...(mode === 'child' ? SHADOW.soft : {}),
      elevation: 12,
    },
    tabBarLabelStyle: {
      fontSize: mode === 'child' ? 10 : 11,
      fontWeight: '800',
      marginTop: 2,
    },
    tabBarIconStyle: {
      marginBottom: mode === 'child' ? -2 : 0,
    },
  };
}
