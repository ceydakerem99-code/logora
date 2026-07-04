import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import type { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';
import type { EventArg, NavigationProp, ParamListBase } from '@react-navigation/native';
import { getModeTheme, type AppMode } from '@logora/shared/design';
import { getLogoraTabBarOptions } from './LogoraTabBar';

const FADE_OUT_MS = 120;
const FADE_IN_MS = 240;

type TabFadeContextValue = {
  runTransition: (navigate: () => void) => void;
};

const TabFadeContext = createContext<TabFadeContextValue | null>(null);

export function TabFadeProvider({
  children,
  backgroundColor,
  tabBarInset = 88,
}: {
  children: ReactNode;
  backgroundColor: string;
  tabBarInset?: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const isTransitioning = useRef(false);
  const pendingNavigate = useRef<(() => void) | null>(null);

  const runTransition = useCallback(
    (navigate: () => void) => {
      if (isTransitioning.current) return;
      isTransitioning.current = true;
      pendingNavigate.current = navigate;

      Animated.timing(opacity, {
        toValue: 1,
        duration: FADE_OUT_MS,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished) {
          isTransitioning.current = false;
          pendingNavigate.current = null;
          return;
        }

        pendingNavigate.current?.();
        pendingNavigate.current = null;

        Animated.timing(opacity, {
          toValue: 0,
          duration: FADE_IN_MS,
          useNativeDriver: true,
        }).start(({ finished: done }) => {
          if (done) {
            isTransitioning.current = false;
          }
        });
      });
    },
    [opacity],
  );

  const value = useMemo(() => ({ runTransition }), [runTransition]);

  return (
    <TabFadeContext.Provider value={value}>
      <View style={styles.root}>
        {children}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.overlay,
            { backgroundColor, bottom: tabBarInset, opacity },
          ]}
        />
      </View>
    </TabFadeContext.Provider>
  );
}

export function useTabFadeTransition() {
  const ctx = useContext(TabFadeContext);
  if (!ctx) {
    throw new Error('useTabFadeTransition must be used within TabFadeProvider');
  }
  return ctx;
}

export function useMaybeTabFadeTransition() {
  return useContext(TabFadeContext);
}

function createTabFadeListeners(
  navigation: NavigationProp<ParamListBase>,
  runTransition: (navigate: () => void) => void,
  routeKey: string,
  routeName: string,
) {
  return {
    tabPress: (e: EventArg<'tabPress', true>) => {
      const state = navigation.getState();
      if (!state) return;

      const focusedRoute = state.routes[state.index];
      if (focusedRoute.key === routeKey) return;

      e.preventDefault();
      runTransition(() => {
        navigation.navigate(routeName);
      });
    },
  };
}

export function useTabFadeScreenOptions(
  mode: AppMode,
  extraOptions?: BottomTabNavigationOptions,
): (props: {
  navigation: NavigationProp<ParamListBase>;
  route: { key: string; name: string };
}) => BottomTabNavigationOptions {
  const { runTransition } = useTabFadeTransition();
  const baseOptions = useMemo(() => getLogoraTabBarOptions(mode), [mode]);

  return useCallback(
    ({ navigation, route }) => ({
      ...baseOptions,
      ...extraOptions,
      screenListeners: createTabFadeListeners(
        navigation,
        runTransition,
        route.key,
        route.name,
      ),
    }),
    [baseOptions, extraOptions, runTransition],
  );
}

export function useCustomTabFadeScreenOptions(
  baseOptions: BottomTabNavigationOptions,
): (props: {
  navigation: NavigationProp<ParamListBase>;
  route: { key: string; name: string };
}) => BottomTabNavigationOptions {
  const { runTransition } = useTabFadeTransition();

  return useCallback(
    ({ navigation, route }) => ({
      ...baseOptions,
      screenListeners: createTabFadeListeners(
        navigation,
        runTransition,
        route.key,
        route.name,
      ),
    }),
    [baseOptions, runTransition],
  );
}

export function getTabFadeProviderProps(mode: AppMode) {
  const theme = getModeTheme(mode);
  return {
    backgroundColor: theme.colors.background,
    tabBarInset: theme.tabBarHeight,
  };
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    elevation: 10,
  },
});
