import { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useChildStore } from '../../../stores/childStore';
import { useKidsProgressStore } from '../../../stores/kidsProgressStore';
import { useRewardStore } from '../../../stores/rewardStore';
import {
  TOY_SHOP,
  COLORING_SHOP,
  ACCESSORY_SHOP,
  SPONSOR_REWARDS,
  type ShopItem,
  type SponsorRewardItem,
  type ChestRarity,
} from '../../../lib/kids/rewards';
import type { MascotType } from '@logora/shared/types/database';
import { SPACING } from '@logora/shared/design';
import { RewardIslandBackground } from './RewardIslandBackground';
import { RewardIslandTopBar } from './RewardIslandTopBar';
import { RewardIslandHeroChest } from './RewardIslandHeroChest';
import { RewardIslandExplosion } from './RewardIslandExplosion';
import { RewardIslandSectionCard } from './RewardIslandSectionCard';
import { RewardIslandShopGrid, RewardIslandSponsorList, RewardIslandMysteryCave } from './RewardIslandSections';
import { RewardIslandMascot } from './RewardIslandMascot';
import {
  SECTION_THEMES,
  HERO_CHEST_COSTS,
  WHEEL_SPIN_COST,
  WHEEL_REWARDS,
  buildHeroLoot,
  type RewardSectionId,
} from './rewardIslandUtils';

export function RewardIslandScreen() {
  const router = useRouter();
  const { activeChild, addCoins, addXP } = useChildStore();
  const { unlockColoringPage } = useKidsProgressStore();
  const { loadForChild, spendCoins, recordEarn, ownsItem, purchaseItem } = useRewardStore();

  const [expandedSection, setExpandedSection] = useState<RewardSectionId | null>('toys');
  const [selectedRarity, setSelectedRarity] = useState<ChestRarity>('rare');
  const [openingChest, setOpeningChest] = useState(false);
  const [explosionVisible, setExplosionVisible] = useState(false);
  const [pendingLoot, setPendingLoot] = useState<ReturnType<typeof buildHeroLoot> | null>(null);
  const [mascotMsg, setMascotMsg] = useState('Ödül Adası\'na hoş geldin! Coin harca ve kutla!');
  const [celebrating, setCelebrating] = useState(false);

  const coins = activeChild?.coins ?? 0;
  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const level = activeChild?.level ?? 1;

  useEffect(() => {
    if (activeChild?.id) loadForChild(activeChild.id);
  }, [activeChild?.id]);

  const toggleSection = (id: RewardSectionId) => {
    setExpandedSection((prev) => (prev === id ? null : id));
  };

  const handlePurchase = useCallback(
    async (item: ShopItem) => {
      if (!activeChild) return;
      if (ownsItem(item.id)) {
        Alert.alert('Zaten senin!', `${item.name} koleksiyonunda.`);
        return;
      }
      if ((item.unlockLevel ?? 1) > level) {
        Alert.alert('Kilitli', `Bunu açmak için ${item.unlockLevel}. seviyeye ulaş!`);
        return;
      }
      if (coins < item.cost) {
        Alert.alert('Yeterli jeton yok', 'Daha fazla jeton kazanmak için oyun oyna!');
        return;
      }
      await addCoins(activeChild.id, -item.cost);
      spendCoins(activeChild.id, item.cost, `shop:${item.id}`);
      purchaseItem(item.id);
      if (item.category === 'coloring') unlockColoringPage(item.id);
      setCelebrating(true);
      setMascotMsg(`${item.name} aldın! Harika seçim!`);
      Alert.alert('Açıldı!', `${item.name} artık senin!`);
      setTimeout(() => setCelebrating(false), 2000);
    },
    [activeChild, coins, level, ownsItem, addCoins, spendCoins, purchaseItem, unlockColoringPage]
  );

  const handleHeroOpen = useCallback(async () => {
    if (!activeChild || openingChest) return;
    const cost = HERO_CHEST_COSTS[selectedRarity];
    if (coins < cost) {
      Alert.alert('Yeterli jeton yok', `Bu sandığı açmak için ${cost} jeton gerekli.`);
      return;
    }

    setOpeningChest(true);
    const loot = buildHeroLoot(selectedRarity);

    await addCoins(activeChild.id, -cost);
    spendCoins(activeChild.id, cost, `hero-chest:${selectedRarity}`);
    await addCoins(activeChild.id, loot.coins);
    await addXP(activeChild.id, loot.xp);
    recordEarn(activeChild.id, loot.coins, `hero-chest:${selectedRarity}`);

    setPendingLoot(loot);
    setTimeout(() => {
      setOpeningChest(false);
      setExplosionVisible(true);
      setCelebrating(true);
      setMascotMsg('Hazine patlaması! Şu ödüllere bak!');
    }, 700);
  }, [activeChild, openingChest, coins, selectedRarity, addCoins, addXP, spendCoins, recordEarn]);

  const handleExplosionClose = () => {
    setExplosionVisible(false);
    setPendingLoot(null);
    setTimeout(() => setCelebrating(false), 800);
  };

  const handleWheelSpin = useCallback(
    async (index: number) => {
      if (!activeChild) return;
      const coinReward = WHEEL_REWARDS[index] ?? 15;
      if (coins < WHEEL_SPIN_COST) {
        Alert.alert('Yeterli jeton yok', `Çark ${WHEEL_SPIN_COST} jeton tutar.`);
        return;
      }
      await addCoins(activeChild.id, -WHEEL_SPIN_COST + coinReward);
      spendCoins(activeChild.id, WHEEL_SPIN_COST, 'wheel:spin');
      if (coinReward > 0) recordEarn(activeChild.id, coinReward, 'wheel:win');
      setCelebrating(true);
      setMascotMsg(index === 3 ? 'Bir aksesuar kazandın!' : `Çark kazancı: +${coinReward} jeton!`);
      Alert.alert(
        'Gizem Mağarası çevirisi!',
        index === 3 ? '🎁 Aksesuar ödülü!' : index === 7 ? '🎨 Boyama sayfası!' : `+${coinReward} jeton!`
      );
      setTimeout(() => setCelebrating(false), 2000);
    },
    [activeChild, coins, addCoins, spendCoins, recordEarn]
  );

  const handleSponsorRequest = (item: SponsorRewardItem) => {
    setMascotMsg('Bu hediye için ebeveynden onay iste!');
    Alert.alert(
      'Ebeveyn onayı gerekli',
      `${item.name} ebeveyn onayı gerektirir.\n\n${item.description}`,
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Onay iste', onPress: () => router.push('/(child)/parent-approval') },
      ]
    );
  };

  const toyOwned = TOY_SHOP.filter((t) => ownsItem(t.id)).length;
  const coloringOwned = COLORING_SHOP.filter((c) => ownsItem(c.id)).length;
  const accessoryOwned = ACCESSORY_SHOP.filter((a) => ownsItem(a.id)).length;

  const sections: { id: RewardSectionId; preview: string; badge?: string }[] = [
    { id: 'toys', preview: TOY_SHOP.map((t) => t.emoji).join(' '), badge: `${toyOwned}/${TOY_SHOP.length}` },
    { id: 'coloring', preview: COLORING_SHOP.slice(0, 4).map((c) => c.emoji).join(' '), badge: `${coloringOwned} kitap` },
    { id: 'accessories', preview: 'Şapka · Gözlük · Pelerin', badge: `${accessoryOwned} eşya` },
    { id: 'mystery', preview: '🎡 Hazine çarkını çevir!', badge: '50 🪙' },
    { id: 'sponsor', preview: 'Ebeveyn onaylı gerçek hediyeler', badge: '👨‍👩‍👧' },
  ];

  return (
    <View style={styles.root}>
      <RewardIslandBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <RewardIslandTopBar coins={coins} />

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <RewardIslandHeroChest
            selectedRarity={selectedRarity}
            onSelectRarity={setSelectedRarity}
            onOpen={handleHeroOpen}
            opening={openingChest}
            coins={coins}
          />

          {sections.map(({ id, preview, badge }) => {
            const theme = SECTION_THEMES[id];
            return (
              <View key={id}>
                <RewardIslandSectionCard
                  emoji={theme.emoji}
                  title={theme.title}
                  subtitle={theme.subtitle}
                  colors={theme.colors}
                  expanded={expandedSection === id}
                  onPress={() => toggleSection(id)}
                  preview={preview}
                  badge={badge}
                />

                {expandedSection === id && (
                  <View style={styles.sectionBody}>
                    {id === 'toys' && (
                      <RewardIslandShopGrid
                        items={TOY_SHOP}
                        coins={coins}
                        level={level}
                        ownsItem={ownsItem}
                        onPurchase={handlePurchase}
                      />
                    )}
                    {id === 'coloring' && (
                      <RewardIslandShopGrid
                        items={COLORING_SHOP}
                        coins={coins}
                        level={level}
                        ownsItem={ownsItem}
                        onPurchase={handlePurchase}
                      />
                    )}
                    {id === 'accessories' && (
                      <RewardIslandShopGrid
                        items={ACCESSORY_SHOP}
                        coins={coins}
                        level={level}
                        ownsItem={ownsItem}
                        onPurchase={handlePurchase}
                      />
                    )}
                    {id === 'mystery' && (
                      <RewardIslandMysteryCave coins={coins} onSpinComplete={handleWheelSpin} />
                    )}
                    {id === 'sponsor' && (
                      <RewardIslandSponsorList items={SPONSOR_REWARDS} onRequest={handleSponsorRequest} />
                    )}
                  </View>
                )}
              </View>
            );
          })}

          <View style={styles.bottomPad} />
        </ScrollView>

        <RewardIslandMascot mascot={mascot} message={mascotMsg} celebrating={celebrating} />
      </SafeAreaView>

      <RewardIslandExplosion visible={explosionVisible} loot={pendingLoot} onClose={handleExplosionClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FBBF24' },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl },
  sectionBody: {
    marginTop: -SPACING.sm,
    marginBottom: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  bottomPad: { height: 80 },
});
