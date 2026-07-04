import { View } from 'react-native';
import { SP } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';
import { AdultText } from './AdultTypography';

interface Props {
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
}

export function AdultScreenHeader({ title, subtitle, right }: Props) {
  const theme = useAdultTheme();
  return (
    <View style={{
      paddingHorizontal: SP.md,
      paddingTop: SP.lg,
      paddingBottom: SP.md,
      backgroundColor: theme.background,
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          {title && <AdultText variant="h1">{title}</AdultText>}
          {subtitle && <AdultText variant="caption" color="muted" style={{ marginTop: SP.xs }}>{subtitle}</AdultText>}
        </View>
        {right}
      </View>
    </View>
  );
}
