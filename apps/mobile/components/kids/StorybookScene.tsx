import { View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { KIDS_THEME } from '../../lib/kids/theme';

interface StorybookSceneProps {
  skyColors?: [string, string];
  groundColor?: string;
  children: ReactNode;
  style?: ViewStyle;
  /** 2.5D far layer decoration */
  farLayer?: ReactNode;
  /** 2.5D mid layer */
  midLayer?: ReactNode;
}

/** Layered 2.5D storybook backdrop — sky gradient + ground plane + depth layers */
export function StorybookScene({
  skyColors = [KIDS_THEME.skyTop, KIDS_THEME.skyBottom],
  groundColor = KIDS_THEME.ground,
  children,
  style,
  farLayer,
  midLayer,
}: StorybookSceneProps) {
  return (
    <View style={[{ flex: 1 }, style]}>
      <LinearGradient colors={skyColors} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      {farLayer && (
        <View style={{ position: 'absolute', top: 40, left: 0, right: 0, opacity: KIDS_THEME.layerFar }}>
          {farLayer}
        </View>
      )}
      {midLayer && (
        <View style={{ position: 'absolute', top: 120, left: 0, right: 0, opacity: KIDS_THEME.layerMid }}>
          {midLayer}
        </View>
      )}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '28%',
          backgroundColor: groundColor,
          borderTopLeftRadius: 48,
          borderTopRightRadius: 48,
          transform: [{ scaleX: 1.05 }],
        }}
      />
      <View style={{ flex: 1, zIndex: 2 }}>{children}</View>
    </View>
  );
}
