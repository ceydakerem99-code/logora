import { View, Pressable, Text, useWindowDimensions } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MIN_TOUCH, RADIUS, SP } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';
import { useMaybeTabFadeTransition } from '../ui/TabFadeTransition';

/** Exactly 5 visible tabs — order fixed */
const TAB_CONFIG = [
  { name: 'dashboard', label: 'Ana Sayfa', icon: 'home-outline', iconActive: 'home' },
  { name: 'practice', label: 'Pratik', icon: 'mic-outline', iconActive: 'mic' },
  { name: 'relaxation', label: 'Rahatlama', icon: 'leaf-outline', iconActive: 'leaf' },
  { name: 'progress', label: 'İlerleme', icon: 'bar-chart-outline', iconActive: 'bar-chart' },
  { name: 'profile', label: 'Profil', icon: 'person-outline', iconActive: 'person' },
] as const;

const TAB_COUNT = TAB_CONFIG.length;

function TabItem({
  label,
  icon,
  iconActive,
  focused,
  tabWidth,
  onPress,
  onLongPress,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
  focused: boolean;
  tabWidth: number;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const theme = useAdultTheme();
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = withSpring(focused ? -1 : 0, { damping: 16 });
  }, [focused, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={{
        width: tabWidth,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: MIN_TOUCH,
        paddingTop: SP.xs,
      }}
    >
      <Animated.View style={[{ width: tabWidth, alignItems: 'center' }, animStyle]}>
        <View style={{
          width: 36,
          height: 36,
          borderRadius: RADIUS.sm,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: focused ? theme.primaryMuted : 'transparent',
        }}>
          <Ionicons
            name={focused ? iconActive : icon}
            size={22}
            color={focused ? theme.primary : theme.textMuted}
          />
        </View>

        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          allowFontScaling={false}
          style={{
            marginTop: 2,
            width: tabWidth - SP.sm,
            textAlign: 'center',
            fontSize: 11,
            lineHeight: 14,
            fontWeight: focused ? '700' : '500',
            color: focused ? theme.primary : theme.textMuted,
          }}
        >
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export function AdultTabBar({ state, navigation }: BottomTabBarProps) {
  const theme = useAdultTheme();
  const tabFade = useMaybeTabFadeTransition();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const tabWidth = screenWidth / TAB_COUNT;

  return (
    <View style={{
      flexDirection: 'row',
      backgroundColor: theme.tabBar,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingBottom: Math.max(insets.bottom, SP.sm),
      paddingTop: SP.xs,
    }}>
      {TAB_CONFIG.map((tab) => {
        const routeIndex = state.routes.findIndex((r) => r.name === tab.name);
        if (routeIndex === -1) return null;

        const route = state.routes[routeIndex];
        const focused = state.index === routeIndex;

        return (
          <TabItem
            key={tab.name}
            label={tab.label}
            icon={tab.icon}
            iconActive={tab.iconActive}
            focused={focused}
            tabWidth={tabWidth}
            onPress={() => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                const navigate = () => navigation.navigate(route.name);
                if (tabFade) {
                  tabFade.runTransition(navigate);
                } else {
                  navigate();
                }
              }
            }}
            onLongPress={() => {
              navigation.emit({ type: 'tabLongPress', target: route.key });
            }}
          />
        );
      })}
    </View>
  );
}
