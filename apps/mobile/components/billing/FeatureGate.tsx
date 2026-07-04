import { useState, type ReactNode } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BillingFeature } from '@logora/shared/billing';
import { useSubscriptionStore } from '../../stores/subscriptionStore';
import { PaywallSheet } from './PaywallSheet';
import { CHILD_UI } from '../kids/ui/ChildDesignSystem';

interface FeatureGateProps {
  feature: BillingFeature;
  children: ReactNode;
  fallback?: ReactNode;
  soft?: boolean;
}

export function FeatureGate({ feature, children, fallback, soft = true }: FeatureGateProps) {
  const hasAccess = useSubscriptionStore((s) => s.hasFeature(feature));
  const prompt = useSubscriptionStore((s) => s.getUpgradePrompt(feature));
  const [paywallOpen, setPaywallOpen] = useState(false);

  if (hasAccess) return <>{children}</>;

  if (fallback) return <>{fallback}</>;

  if (!soft) return null;

  return (
    <>
      <Pressable onPress={() => setPaywallOpen(true)} style={styles.locked}>
        <View style={styles.lockIcon}>
          <Ionicons name="lock-closed" size={20} color={CHILD_UI.purple} />
        </View>
        <View style={styles.lockBody}>
          <Text style={styles.lockTitle}>{prompt?.title ?? 'Premium özellik'}</Text>
          <Text style={styles.lockMsg} numberOfLines={2}>{prompt?.message ?? 'Yükseltme ile açılır'}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={CHILD_UI.textMuted} />
      </Pressable>
      <PaywallSheet
        visible={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        feature={feature}
        suggestedTier={prompt?.suggestedTier}
      />
    </>
  );
}

const styles = StyleSheet.create({
  locked: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CHILD_UI.purpleLight,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: CHILD_UI.purple + '33',
  },
  lockIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  lockBody: { flex: 1 },
  lockTitle: { fontWeight: '700', fontSize: 14, color: CHILD_UI.text },
  lockMsg: { fontSize: 12, color: CHILD_UI.textMuted, marginTop: 2 },
});
