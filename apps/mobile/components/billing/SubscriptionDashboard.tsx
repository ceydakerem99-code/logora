import { useEffect } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  PLAN_CATALOG,
  FEATURE_LABELS,
  formatPrice,
} from '@logora/shared/billing';
import { useSubscriptionStore } from '../../stores/subscriptionStore';
import { PaywallSheet } from './PaywallSheet';
import { useState } from 'react';
import { CHILD_UI } from '../kids/ui/ChildDesignSystem';

export function SubscriptionDashboard() {
  const router = useRouter();
  const {
    entitlements,
    subscription,
    loading,
    load,
    cancelSubscription,
    restorePurchases,
    trialDaysLeft,
    isTrialEligible,
  } = useSubscriptionStore();
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const plan = entitlements ? PLAN_CATALOG[entitlements.planId] : PLAN_CATALOG.free;
  const daysLeft = trialDaysLeft();

  const handleCancel = async () => {
    setCancelling(true);
    await cancelSubscription();
    setCancelling(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Ionicons name="chevron-back" size={24} color={CHILD_UI.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Abonelik</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={CHILD_UI.purple} />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.planCard}>
            <Text style={styles.planLabel}>Mevcut Plan</Text>
            <Text style={styles.planName}>{entitlements?.planName ?? 'Ücretsiz'}</Text>
            {entitlements?.isTrial && daysLeft != null && (
              <View style={styles.trialBadge}>
                <Text style={styles.trialText}>Deneme: {daysLeft} gün kaldı</Text>
              </View>
            )}
            {subscription?.cancel_at_period_end && (
              <Text style={styles.cancelNote}>Dönem sonunda iptal edilecek</Text>
            )}
            {subscription?.current_period_end && (
              <Text style={styles.renewal}>
                Sonraki ödeme: {new Date(subscription.current_period_end).toLocaleDateString('tr-TR')}
              </Text>
            )}
          </View>

          <Text style={styles.sectionTitle}>Plan Avantajları</Text>
          {(plan.features.length > 0 ? plan.features : (['full_therapy'] as const)).map((f) => (
            <View key={f} style={styles.benefitRow}>
              <Ionicons
                name={entitlements?.features.has(f) ? 'checkmark-circle' : 'close-circle'}
                size={20}
                color={entitlements?.features.has(f) ? CHILD_UI.green : CHILD_UI.textMuted}
              />
              <Text style={styles.benefitText}>{FEATURE_LABELS[f]}</Text>
            </View>
          ))}

          {!entitlements?.isPremium && (
            <Pressable onPress={() => setPaywallOpen(true)} style={styles.upgradeBtn}>
              <Text style={styles.upgradeText}>
                {isTrialEligible() ? '7 Gün Ücretsiz Dene' : 'Premium\'a Yükselt'}
              </Text>
            </Pressable>
          )}

          {entitlements?.isPremium && !subscription?.cancel_at_period_end && (
            <Pressable onPress={handleCancel} disabled={cancelling} style={styles.cancelBtn}>
              <Text style={styles.cancelBtnText}>{cancelling ? 'İptal ediliyor...' : 'Aboneliği İptal Et'}</Text>
            </Pressable>
          )}

          <Pressable onPress={restorePurchases} style={styles.restoreBtn}>
            <Text style={styles.restoreText}>Satın Alımları Geri Yükle</Text>
          </Pressable>

          <View style={styles.coinPolicy}>
            <Text style={styles.coinPolicyTitle}>🪙 Coin Politikası</Text>
            <Text style={styles.coinPolicyText}>
              Jetonlar yalnızca egzersiz ve görevlerle kazanılır. Gerçek para ile jeton satın alınamaz — pay-to-win yok!
            </Text>
          </View>
        </ScrollView>
      )}

      <PaywallSheet visible={paywallOpen} onClose={() => setPaywallOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '800', color: CHILD_UI.text },
  scroll: { padding: 20, paddingBottom: 40 },
  planCard: { backgroundColor: CHILD_UI.purpleLight, borderRadius: 20, padding: 20, marginBottom: 24 },
  planLabel: { fontSize: 12, fontWeight: '700', color: CHILD_UI.purple, textTransform: 'uppercase' },
  planName: { fontSize: 26, fontWeight: '800', color: CHILD_UI.text, marginTop: 4 },
  trialBadge: { backgroundColor: CHILD_UI.yellow, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginTop: 10 },
  trialText: { fontWeight: '700', fontSize: 12 },
  cancelNote: { color: '#EF4444', fontSize: 13, marginTop: 8, fontWeight: '600' },
  renewal: { color: CHILD_UI.textMuted, fontSize: 13, marginTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: CHILD_UI.text, marginBottom: 12 },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  benefitText: { fontSize: 14, color: CHILD_UI.text, fontWeight: '600' },
  upgradeBtn: { marginTop: 24, backgroundColor: CHILD_UI.purple, borderRadius: 16, padding: 18, alignItems: 'center' },
  upgradeText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  cancelBtn: { marginTop: 16, padding: 16, alignItems: 'center' },
  cancelBtnText: { color: '#EF4444', fontWeight: '700' },
  restoreBtn: { marginTop: 8, padding: 16, alignItems: 'center' },
  restoreText: { color: CHILD_UI.purple, fontWeight: '700', fontSize: 14 },
  coinPolicy: { marginTop: 24, backgroundColor: CHILD_UI.bgSoft, borderRadius: 16, padding: 16 },
  coinPolicyTitle: { fontWeight: '800', fontSize: 14, marginBottom: 6 },
  coinPolicyText: { fontSize: 13, color: CHILD_UI.textSecondary, lineHeight: 20 },
});
