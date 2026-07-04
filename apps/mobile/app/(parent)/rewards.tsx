import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useChildStore } from '../../stores/childStore';
import { useParentControlStore } from '../../stores/parentControlStore';
import {
  LogoraScreen,
  LogoraCard,
  LogoraButton,
  LogoraSectionHeader,
  LogoraParentHeader,
} from '../../components/ui';
import { SPACING, TYPOGRAPHY, PARENT_THEME } from '@logora/shared/design';

export default function ParentRewardsScreen() {
  const router = useRouter();
  const { activeChild } = useChildStore();
  const { loadForChild, getSettings } = useParentControlStore();

  useEffect(() => {
    if (activeChild) loadForChild(activeChild.id);
  }, [activeChild?.id]);

  const coins = activeChild?.coins ?? 0;
  const rc = activeChild ? getSettings(activeChild.id).rewardControl : null;
  const c = PARENT_THEME.colors;

  return (
    <LogoraScreen mode="parent" header={<LogoraParentHeader title="Ödüller" subtitle="Çocuğunuzun motivasyon merkezi" />}>
      <LogoraCard mode="parent" variant="elevated" style={{ marginBottom: SPACING.lg }}>
        <View style={styles.coinHero}>
          <Text style={styles.coinEmoji}>🪙</Text>
          <Text style={[TYPOGRAPHY.h1, { color: c.primary }]}>{coins}</Text>
          <Text style={TYPOGRAPHY.caption}>Toplam jeton bakiyesi</Text>
        </View>
      </LogoraCard>

      <LogoraSectionHeader title="Ödül Kontrolü" subtitle="Güvenli harcama ayarları" mode="parent" />

      <LogoraCard mode="parent" style={{ marginBottom: SPACING.md }}>
        <Text style={TYPOGRAPHY.bodyBold}>Satın Alma Onayı</Text>
        <Text style={[TYPOGRAPHY.caption, { marginTop: SPACING.xs }]}>
          {rc?.requirePurchaseApproval ? 'Aktif — her harcama size bildirilir' : 'Kapalı — çocuk doğrudan harcayabilir'}
        </Text>
      </LogoraCard>

      <LogoraCard mode="parent" style={{ marginBottom: SPACING.lg }}>
        <Text style={TYPOGRAPHY.bodyBold}>Fiziksel Ödüller</Text>
        <Text style={[TYPOGRAPHY.caption, { marginTop: SPACING.xs }]}>
          {rc?.allowPhysicalRewards ? 'İzin veriliyor' : 'Kısıtlı'}
        </Text>
      </LogoraCard>

      <LogoraButton
        label="Ödül Ayarlarını Yönet"
        onPress={() => router.push('/(parent)/rewards-control' as any)}
        mode="parent"
        fullWidth
      />
      <View style={{ height: SPACING.md }} />
      <LogoraButton
        label="Onay Bekleyen İstekler"
        variant="secondary"
        onPress={() => router.push('/(parent)/notifications' as any)}
        mode="parent"
        fullWidth
      />
    </LogoraScreen>
  );
}

const styles = StyleSheet.create({
  coinHero: { alignItems: 'center', paddingVertical: SPACING.xl },
  coinEmoji: { fontSize: 48, marginBottom: SPACING.sm },
});
