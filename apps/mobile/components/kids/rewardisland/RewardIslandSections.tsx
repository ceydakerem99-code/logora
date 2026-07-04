import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { ShopItem, SponsorRewardItem } from '../../../lib/kids/rewards';
import { TreasureWheel } from '../rewards/TreasureWheel';

interface ShopGridProps {
  items: ShopItem[];
  coins: number;
  level: number;
  ownsItem: (id: string) => boolean;
  onPurchase: (item: ShopItem) => void;
  onUnlockColoring?: (id: string) => void;
}

export function RewardIslandShopGrid({ items, coins, level, ownsItem, onPurchase }: ShopGridProps) {
  return (
    <View style={styles.grid}>
      {items.map((item) => {
        const owned = ownsItem(item.id);
        const locked = (item.unlockLevel ?? 1) > level;
        const canBuy = !owned && !locked && coins >= item.cost;

        return (
          <Pressable
            key={item.id}
            onPress={() => !locked && onPurchase(item)}
            style={[styles.item, owned && styles.owned, locked && styles.locked]}
          >
            <Text style={styles.emoji}>{item.emoji}</Text>
            <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
            {owned ? (
              <View style={styles.unlockedBadge}>
                <Text style={styles.unlockedText}>Açıldı ✓</Text>
              </View>
            ) : locked ? (
              <Text style={styles.lockText}>Sv.{item.unlockLevel}</Text>
            ) : (
              <LinearGradient colors={canBuy ? ['#FDE68A', '#FBBF24'] : ['#94A3B8', '#64748B']} style={styles.costPill}>
                <Text style={styles.costText}>{item.cost === 0 ? 'Ücretsiz' : `${item.cost} 🪙`}</Text>
              </LinearGradient>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

interface SponsorListProps {
  items: SponsorRewardItem[];
  onRequest: (item: SponsorRewardItem) => void;
}

export function RewardIslandSponsorList({ items, onRequest }: SponsorListProps) {
  return (
    <View style={styles.sponsorList}>
      {items.map((item) => (
        <Pressable key={item.id} onPress={() => onRequest(item)} style={styles.sponsorCard}>
          <Text style={styles.sponsorEmoji}>{item.emoji}</Text>
          <View style={styles.sponsorBody}>
            <Text style={styles.sponsorName}>{item.name}</Text>
            <Text style={styles.sponsorBrand}>{item.sponsor}</Text>
            <Text style={styles.sponsorDesc} numberOfLines={2}>{item.description}</Text>
          </View>
          <View style={styles.approvalBadge}>
            <Text style={styles.approvalEmoji}>👨‍👩‍👧</Text>
            <Text style={styles.approvalText}>Ebeveyn{'\n'}Onayı</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

interface MysteryCaveProps {
  coins: number;
  onSpinComplete: (index: number) => void;
}

export function RewardIslandMysteryCave({ coins, onSpinComplete }: MysteryCaveProps) {
  return (
    <View style={styles.caveWrap}>
      <Text style={styles.caveHint}>🕳️ Jeton, sticker ve aksesuar için çarkı çevir!</Text>
      <TreasureWheel onSpinComplete={onSpinComplete} disabled={coins < 50} />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  item: {
    width: '47%',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  owned: { backgroundColor: '#ECFDF5', borderColor: '#10B981' },
  locked: { opacity: 0.55 },
  emoji: { fontSize: 36, marginBottom: 6 },
  name: { fontSize: 12, fontWeight: '800', color: '#1F2937', textAlign: 'center', minHeight: 32 },
  unlockedBadge: { marginTop: 8, backgroundColor: '#10B981', paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.pill },
  unlockedText: { fontSize: 10, fontWeight: '900', color: '#fff' },
  lockText: { fontSize: 11, fontWeight: '700', color: '#9CA3AF', marginTop: 8 },
  costPill: { marginTop: 8, paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.pill },
  costText: { fontSize: 11, fontWeight: '900', color: '#451A03' },
  sponsorList: { gap: SPACING.sm },
  sponsorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: '#FBBF2444',
  },
  sponsorEmoji: { fontSize: 36 },
  sponsorBody: { flex: 1, marginHorizontal: SPACING.sm },
  sponsorName: { fontSize: 14, fontWeight: '900', color: '#1F2937' },
  sponsorBrand: { fontSize: 10, fontWeight: '700', color: '#9CA3AF', marginTop: 2 },
  sponsorDesc: { fontSize: 10, color: '#6B7280', marginTop: 4 },
  approvalBadge: {
    alignItems: 'center',
    backgroundColor: '#EDE9FE',
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    minWidth: 64,
  },
  approvalEmoji: { fontSize: 18 },
  approvalText: { fontSize: 8, fontWeight: '900', color: '#7C3AED', textAlign: 'center', marginTop: 2 },
  caveWrap: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    alignItems: 'center',
  },
  caveHint: { fontSize: 12, fontWeight: '700', color: '#fff', textAlign: 'center', marginBottom: SPACING.sm },
});
