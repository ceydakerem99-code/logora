import { useEffect, useState } from 'react';
import { View, Text, Modal, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import {
  PLAN_CATALOG,
  FEATURE_LABELS,
  formatPrice,
  type BillingFeature,
  type BillingPeriod,
  type SubscriptionTier,
} from '@logora/shared/billing';
import { useSubscriptionStore } from '../../stores/subscriptionStore';
import { purchaseSubscription, getProductId } from '../../lib/billing/iap';
import { getStripeCheckoutUrl, isB2BPlan } from '../../lib/billing/stripe';
import { useAuthStore } from '../../stores/authStore';
import { CHILD_UI } from '../kids/ui/ChildDesignSystem';

interface PaywallSheetProps {
  visible: boolean;
  onClose: () => void;
  feature?: BillingFeature;
  suggestedTier?: SubscriptionTier;
}

export function PaywallSheet({ visible, onClose, feature, suggestedTier }: PaywallSheetProps) {
  const { profile } = useAuthStore();
  const { startTrial, isTrialEligible, loading, error, load } = useSubscriptionStore();
  const [period, setPeriod] = useState<BillingPeriod>('monthly');
  const tier = suggestedTier ?? (profile?.role === 'parent' ? 'family_plan' : 'adult_premium');
  const plan = PLAN_CATALOG[tier];

  useEffect(() => {
    if (visible) load();
  }, [visible, load]);

  const handlePurchase = async () => {
    if (!profile) return;
    if (isB2BPlan(tier)) {
      await Linking.openURL(getStripeCheckoutUrl(tier, period, profile.id));
      return;
    }
    const productId = getProductId(tier, period);
    const result = await purchaseSubscription(productId);
    if (result.success) {
      await load();
      onClose();
    }
  };

  const handleTrial = async () => {
    const ok = await startTrial(tier, period);
    if (ok) onClose();
  };

  const price = period === 'monthly' ? plan.priceMonthly : plan.priceYearly;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.container}>
        <Pressable onPress={onClose} style={styles.closeBtn}>
          <Ionicons name="close" size={28} color={CHILD_UI.text} />
        </Pressable>

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.badge}>✨ Premium</Text>
          <Text style={styles.title}>{plan.name}</Text>
          <Text style={styles.desc}>{plan.description}</Text>

          {feature && (
            <View style={styles.featureBox}>
              <Text style={styles.featureLabel}>{FEATURE_LABELS[feature]}</Text>
              <Text style={styles.featureHint}>Bu özellik premium plan ile açılır</Text>
            </View>
          )}

          <View style={styles.periodRow}>
            {(['monthly', 'yearly'] as BillingPeriod[]).map((p) => (
              <Pressable
                key={p}
                onPress={() => setPeriod(p)}
                style={[styles.periodBtn, period === p && styles.periodBtnActive]}
              >
                <Text style={[styles.periodText, period === p && styles.periodTextActive]}>
                  {p === 'monthly' ? 'Aylık' : 'Yıllık'}
                </Text>
                {p === 'yearly' && <Text style={styles.saveBadge}>%17 tasarruf</Text>}
              </Pressable>
            ))}
          </View>

          <Text style={styles.price}>{formatPrice(price, plan.currency, period)}</Text>

          <View style={styles.benefits}>
            {plan.features.slice(0, 6).map((f) => (
              <View key={f} style={styles.benefitRow}>
                <Ionicons name="checkmark-circle" size={20} color={CHILD_UI.green} />
                <Text style={styles.benefitText}>{FEATURE_LABELS[f]}</Text>
              </View>
            ))}
          </View>

          <View style={styles.coinNote}>
            <Text style={styles.coinNoteText}>🪙 Coin satın alma yok — sadece ilerleme ile kazanılır!</Text>
          </View>

          {error && <Text style={styles.error}>{error}</Text>}

          {isTrialEligible() && tier !== 'therapist_license' && tier !== 'clinic' && (
            <Pressable onPress={handleTrial} disabled={loading} style={styles.trialBtn}>
              {loading ? (
                <ActivityIndicator color={CHILD_UI.purple} />
              ) : (
                <Text style={styles.trialText}>7 Gün Ücretsiz Dene</Text>
              )}
            </Pressable>
          )}

          <Pressable onPress={handlePurchase} disabled={loading} style={styles.buyBtn}>
            <Text style={styles.buyText}>{isB2BPlan(tier) ? "Web'den Satın Al" : 'Abone Ol'}</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  closeBtn: { alignSelf: 'flex-end', padding: 16 },
  scroll: { paddingHorizontal: 24, paddingBottom: 40 },
  badge: { fontSize: 14, fontWeight: '700', color: CHILD_UI.purple, marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '800', color: CHILD_UI.text },
  desc: { fontSize: 15, color: CHILD_UI.textSecondary, marginTop: 8, lineHeight: 22 },
  featureBox: { backgroundColor: CHILD_UI.purpleLight, borderRadius: 16, padding: 16, marginTop: 20 },
  featureLabel: { fontWeight: '700', color: CHILD_UI.purple, fontSize: 15 },
  featureHint: { fontSize: 12, color: CHILD_UI.textMuted, marginTop: 4 },
  periodRow: { flexDirection: 'row', gap: 10, marginTop: 24 },
  periodBtn: { flex: 1, padding: 14, borderRadius: 14, borderWidth: 2, borderColor: CHILD_UI.border, alignItems: 'center' },
  periodBtnActive: { borderColor: CHILD_UI.purple, backgroundColor: CHILD_UI.purpleLight },
  periodText: { fontWeight: '700', color: CHILD_UI.textMuted },
  periodTextActive: { color: CHILD_UI.purple },
  saveBadge: { fontSize: 10, color: CHILD_UI.green, fontWeight: '700', marginTop: 4 },
  price: { fontSize: 36, fontWeight: '800', color: CHILD_UI.text, marginTop: 20, textAlign: 'center' },
  benefits: { marginTop: 24, gap: 10 },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  benefitText: { fontSize: 14, color: CHILD_UI.text, fontWeight: '600', flex: 1 },
  coinNote: { backgroundColor: CHILD_UI.yellowBg, borderRadius: 12, padding: 12, marginTop: 20 },
  coinNoteText: { fontSize: 12, fontWeight: '600', color: CHILD_UI.text, textAlign: 'center' },
  error: { color: '#EF4444', marginTop: 12, textAlign: 'center' },
  trialBtn: { marginTop: 24, padding: 18, borderRadius: 16, borderWidth: 2, borderColor: CHILD_UI.purple, alignItems: 'center' },
  trialText: { fontWeight: '800', color: CHILD_UI.purple, fontSize: 16 },
  buyBtn: { marginTop: 12, padding: 18, borderRadius: 16, backgroundColor: CHILD_UI.purple, alignItems: 'center' },
  buyText: { fontWeight: '800', color: '#fff', fontSize: 16 },
});
