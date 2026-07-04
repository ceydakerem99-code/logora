import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { MIN_TOUCH, SP } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';
import { AdultText } from './AdultTypography';

interface Props {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}

export function AdultBackHeader({ title, subtitle, right }: Props) {
  const router = useRouter();
  const theme = useAdultTheme();

  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: SP.md,
      paddingVertical: SP.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      backgroundColor: theme.background,
    }}>
      <Pressable
        onPress={() => router.back()}
        hitSlop={12}
        style={{
          width: MIN_TOUCH, height: MIN_TOUCH,
          alignItems: 'center', justifyContent: 'center',
          marginRight: SP.xs,
        }}
      >
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <AdultText variant="h2">{title}</AdultText>
        {subtitle && <AdultText variant="caption" color="muted">{subtitle}</AdultText>}
      </View>
      {right}
    </View>
  );
}
