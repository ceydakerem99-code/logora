import { View, StyleSheet } from 'react-native';
import { usePathname } from 'expo-router';
import { useChildStore } from '../../../stores/childStore';
import { useRewardStore } from '../../../stores/rewardStore';
import { ChildSidebar } from './ChildSidebar';
import { CHILD_UI } from './ChildDesignSystem';

const FULLSCREEN_ROUTES = ['games/', 'world/', 'portal', 'exercise'];

interface ChildPanelShellProps {
  children: React.ReactNode;
}

export function ChildPanelShell({ children }: ChildPanelShellProps) {
  const pathname = usePathname();
  const { activeChild } = useChildStore();

  const hideSidebar = FULLSCREEN_ROUTES.some((r) => pathname.includes(r));
  const childName = activeChild?.full_name?.split(' ')[0] ?? 'Efe';
  const coins = activeChild?.coins ?? 230;

  if (hideSidebar) {
    return <View style={styles.fullscreen}>{children}</View>;
  }

  return (
    <View style={styles.root}>
      <ChildSidebar childName={childName} coins={coins} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', backgroundColor: CHILD_UI.bgSoft },
  content: { flex: 1, backgroundColor: CHILD_UI.bg },
  fullscreen: { flex: 1, backgroundColor: CHILD_UI.bg },
});
