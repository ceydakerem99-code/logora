import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SP, RADIUS } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';
import { AdultText } from './AdultTypography';
import type { AdultAchievement } from '../../lib/adult/types';

export function AdultAchievementBadge({ achievement }: { achievement: AdultAchievement }) {
  const theme = useAdultTheme();
  const unlocked = !!achievement.unlockedAt;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        padding: SP.md,
        borderRadius: RADIUS.lg,
        backgroundColor: unlocked ? theme.accentMuted : theme.surface,
        borderWidth: 1,
        borderColor: unlocked ? theme.accent + '55' : theme.border,
        marginBottom: SP.sm,
        opacity: unlocked ? 1 : 0.65,
        shadowColor: unlocked ? theme.accent : 'transparent',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: unlocked ? 0.2 : 0,
        shadowRadius: 8,
      }}
    >
      <View style={{
        width: 48, height: 48, borderRadius: RADIUS.md,
        backgroundColor: unlocked ? theme.accent + '22' : theme.border + '60',
        alignItems: 'center', justifyContent: 'center', marginRight: SP.md,
      }}>
        <Ionicons
          name={achievement.icon as keyof typeof Ionicons.glyphMap}
          size={22}
          color={unlocked ? theme.accent : theme.textMuted}
        />
      </View>
      <View style={{ flex: 1 }}>
        <AdultText variant="bodyMedium">{achievement.title}</AdultText>
        <AdultText variant="caption" color="muted" style={{ marginTop: 2 }}>{achievement.description}</AdultText>
      </View>
      {unlocked && <Ionicons name="checkmark-circle" size={22} color={theme.accent} />}
    </View>
  );
}

export function AdultStreakDisplay({ days, compact }: { days: number; compact?: boolean }) {
  const theme = useAdultTheme();
  if (compact) {
    return (
      <View style={{
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: theme.accentMuted, borderRadius: RADIUS.pill,
        paddingHorizontal: SP.md, paddingVertical: SP.sm,
        borderWidth: 1, borderColor: theme.accent + '44',
      }}>
        <Ionicons name="flame" size={16} color={theme.accent} />
        <AdultText variant="bodyMedium" style={{ color: theme.accent, fontWeight: '700', marginLeft: SP.xs }}>{days}</AdultText>
        <AdultText variant="caption" color="muted" style={{ marginLeft: SP.xs }}>gün seri</AdultText>
      </View>
    );
  }
  return (
    <View style={{
      alignItems: 'center',
      backgroundColor: '#FFFFFF18',
      borderRadius: RADIUS.lg,
      paddingHorizontal: SP.md,
      paddingVertical: SP.sm,
    }}>
      <Ionicons name="flame" size={20} color={theme.warning} />
      <AdultText variant="h1" style={{ color: '#FFF', marginTop: SP.xs }}>{days}</AdultText>
      <AdultText variant="caption" style={{ color: '#FFFFFFAA' }}>gün seri</AdultText>
    </View>
  );
}
