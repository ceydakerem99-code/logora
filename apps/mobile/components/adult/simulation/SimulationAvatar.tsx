import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAdultTheme } from '../AdultThemeProvider';

interface Props {
  speaking?: boolean;
  size?: number;
}

export function SimulationAvatar({ speaking, size = 56 }: Props) {
  const theme = useAdultTheme();
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <LinearGradient
        colors={speaking ? [theme.primary, theme.secondary] : [theme.primaryMuted, theme.surface]}
        style={{
          width: size, height: size, borderRadius: size / 2,
          alignItems: 'center', justifyContent: 'center',
          borderWidth: 2, borderColor: speaking ? theme.primary : theme.border,
        }}
      >
        <Ionicons name="person" size={size * 0.45} color={speaking ? '#FFF' : theme.primary} />
      </LinearGradient>
    </View>
  );
}
