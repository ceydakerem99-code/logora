import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS, SP } from '../../lib/adult/theme';
import { AdultCard } from './AdultCard';
import { useAdultTheme } from './AdultThemeProvider';
import { AdultText } from './AdultTypography';

interface Props {
  title: string;
  subtitle?: string;
  detail?: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  onPress: () => void;
  trailing?: React.ReactNode;
}

export function AdultQuickTile({
  title, subtitle, detail, icon, iconBg, iconColor, onPress, trailing,
}: Props) {
  const theme = useAdultTheme();

  return (
    <AdultCard onPress={onPress} elevated style={{ marginBottom: SP.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{
          width: 48, height: 48, borderRadius: RADIUS.md,
          backgroundColor: iconBg, alignItems: 'center', justifyContent: 'center', marginRight: SP.md,
        }}>
          <Ionicons name={icon} size={22} color={iconColor} />
        </View>
        <View style={{ flex: 1 }}>
          {subtitle && <AdultText variant="label" color="muted">{subtitle}</AdultText>}
          <AdultText variant="h3" style={{ marginTop: subtitle ? SP.xs : 0 }}>{title}</AdultText>
          {detail && <AdultText variant="caption" color="muted" style={{ marginTop: SP.xs }}>{detail}</AdultText>}
        </View>
        {trailing ?? <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />}
      </View>
    </AdultCard>
  );
}
