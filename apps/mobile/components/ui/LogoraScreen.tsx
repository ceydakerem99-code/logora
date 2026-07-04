import { View, Text, StyleSheet, ScrollView, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SPACING, TYPOGRAPHY } from '@logora/shared/design';
import type { AppMode } from '@logora/shared/design';
import { getModeTheme } from '@logora/shared/design';

interface LogoraScreenProps {
  children: React.ReactNode;
  mode?: AppMode;
  scroll?: boolean;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  contentStyle?: ViewStyle;
  noPadding?: boolean;
}

export function LogoraScreen({
  children,
  mode = 'child',
  scroll = true,
  header,
  footer,
  contentStyle,
  noPadding,
}: LogoraScreenProps) {
  const theme = getModeTheme(mode);
  const padding = noPadding ? 0 : SPACING.lg;

  const body = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.scrollContent, { padding }, contentStyle]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, { padding }, contentStyle]}>{children}</View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top']}>
      {header}
      {body}
      {footer}
    </SafeAreaView>
  );
}

export function LogoraSectionHeader({
  title,
  subtitle,
  action,
  mode = 'child',
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  mode?: AppMode;
}) {
  const theme = getModeTheme(mode);
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.flex}>
        <Text style={TYPOGRAPHY.h2}>{title}</Text>
        {subtitle && (
          <Text style={[TYPOGRAPHY.caption, { color: theme.colors.textSecondary, marginTop: SPACING.xs }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: { paddingBottom: SPACING.xxxl + 24 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
});
