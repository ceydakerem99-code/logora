import { useCallback, useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SecureStore from 'expo-secure-store';
import { useChildStore } from '../../../stores/childStore';
import { useMascotStore } from '../../../stores/mascotStore';
import { useRewardStore } from '../../../stores/rewardStore';
import type { MascotType } from '@logora/shared/types/database';
import type { AccessorySlot, EquippedAccessories, MascotState } from '../../../lib/kids/mascot';
import { MascotCustomizeBackground } from './MascotCustomizeBackground';
import { MascotCustomizeTopBar } from './MascotCustomizeTopBar';
import { MascotCustomizePreview } from './MascotCustomizePreview';
import { MascotCustomizeTabs } from './MascotCustomizeTabs';
import { MascotCustomizeCarousel } from './MascotCustomizeCarousel';
import { MascotCustomizeEquipBar } from './MascotCustomizeEquipBar';
import { MascotPicker } from '../mascot/MascotPicker';
import {
  buildAccessoryItems,
  buildAppearanceItems,
  buildEmoteItems,
  getEmoteById,
  isAppearanceCategory,
  type CustomizeCategory,
  type CustomizeItemView,
} from './mascotCustomizeUtils';

const EMOTE_KEY = (childId: string) => `mascot_emote_${childId}`;
const OWNED_EMOTES_KEY = (childId: string) => `mascot_owned_emotes_${childId}`;

export function MascotCustomizeScreen() {
  const { activeChild, changeMascot } = useChildStore();
  const { equipped, inventory, loadForChild, equipAccessory, setAppearance } = useMascotStore();
  const { loadForChild: loadRewards, ownsItem, purchaseItem, spendCoins } = useRewardStore();

  const [activeTab, setActiveTab] = useState<CustomizeCategory>('character');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftEquipped, setDraftEquipped] = useState<EquippedAccessories>({});
  const [draftAppearanceId, setDraftAppearanceId] = useState<string | null>(null);
  const [activeEmoteId, setActiveEmoteId] = useState<string | null>(null);
  const [ownedEmotes, setOwnedEmotes] = useState<string[]>(['wave']);
  const [previewState, setPreviewState] = useState<MascotState>('idle');
  const [loading, setLoading] = useState(false);

  const child = activeChild;
  const mascot = (child?.mascot as MascotType) ?? 'lion';
  const level = child?.level ?? 1;
  const coins = child?.coins ?? 0;

  useEffect(() => {
    if (child?.id) {
      loadForChild(child.id, level, mascot);
      loadRewards(child.id);
      SecureStore.getItemAsync(EMOTE_KEY(child.id)).then((v) => v && setActiveEmoteId(v));
      SecureStore.getItemAsync(OWNED_EMOTES_KEY(child.id)).then((raw) => {
        if (raw) {
          try {
            setOwnedEmotes(JSON.parse(raw));
          } catch {
            setOwnedEmotes(['wave']);
          }
        }
      });
    }
  }, [child?.id, level, mascot]);

  useEffect(() => {
    setDraftEquipped(equipped);
  }, [equipped]);

  useEffect(() => {
    const emote = activeEmoteId ? getEmoteById(activeEmoteId) : null;
    setPreviewState(emote?.mascotState ?? 'idle');
  }, [activeEmoteId]);

  const carouselItems = useMemo(() => {
    if (activeTab === 'emote') return buildEmoteItems(level, ownedEmotes);
    if (isAppearanceCategory(activeTab)) return buildAppearanceItems(activeTab, mascot);
    if (activeTab === 'character') return [];
    return buildAccessoryItems(activeTab, mascot, level, ownsItem);
  }, [activeTab, mascot, level, ownedEmotes, ownsItem]);

  useEffect(() => {
    if (carouselItems.length > 0 && !carouselItems.some((i) => i.id === selectedId)) {
      setSelectedId(carouselItems[0].id);
    }
    if (activeTab === 'character') setSelectedId(null);
  }, [carouselItems, selectedId, activeTab]);

  const selectedItem = carouselItems.find((i) => i.id === selectedId) ?? null;

  const previewEquipped = useMemo(() => {
    if (activeTab === 'emote' || !selectedItem?.slot || !selectedItem.unlocked) return draftEquipped;
    return { ...draftEquipped, [selectedItem.slot]: selectedItem.id };
  }, [activeTab, selectedItem, draftEquipped]);

  const equippedIdForTab = useMemo(() => {
    if (activeTab === 'emote') return activeEmoteId ?? undefined;
    if (isAppearanceCategory(activeTab)) return draftAppearanceId ?? undefined;
    return draftEquipped[activeTab as AccessorySlot];
  }, [activeTab, activeEmoteId, draftAppearanceId, draftEquipped]);

  const isEquipped = selectedItem ? equippedIdForTab === selectedItem.id : false;

  const handleSelect = (item: CustomizeItemView) => {
    setSelectedId(item.id);
    if (item.slot && item.unlocked) {
      setDraftEquipped((prev) => ({ ...prev, [item.slot!]: item.id }));
    }
    if (item.appearancePatch && child) {
      setDraftAppearanceId(item.id);
      setAppearance(child.id, mascot, item.appearancePatch);
    }
    if (item.mascotState) {
      setPreviewState(item.mascotState);
    }
  };

  const handleCharacterSelect = async (next: MascotType) => {
    if (!child) return;
    setLoading(true);
    try {
      await changeMascot(child.id, next);
      await loadForChild(child.id, level, next);
    } finally {
      setLoading(false);
    }
  };

  const persistOwnedEmotes = async (next: string[]) => {
    if (!child) return;
    setOwnedEmotes(next);
    await SecureStore.setItemAsync(OWNED_EMOTES_KEY(child.id), JSON.stringify(next));
  };

  const handleAction = useCallback(async () => {
    if (!child || !selectedItem) return;

    if (!selectedItem.unlocked) {
      if (selectedItem.levelLocked) {
        Alert.alert('Kilitli', `Bunu açmak için ${selectedItem.unlockLevel}. seviyeye ulaş!`);
        return;
      }

      if (activeTab === 'emote') {
        if (coins < selectedItem.cost) {
          Alert.alert('Yeterli jeton yok', `${selectedItem.cost} jeton gerekli.`);
          return;
        }
        setLoading(true);
        try {
          await useChildStore.getState().addCoins(child.id, -selectedItem.cost);
          spendCoins(child.id, selectedItem.cost, `emote:${selectedItem.id}`);
          await persistOwnedEmotes([...new Set([...ownedEmotes, selectedItem.id])]);
          Alert.alert('Açıldı!', `${selectedItem.name} emote artık senin!`);
        } finally {
          setLoading(false);
        }
        return;
      }

      if (selectedItem.shopId && coins >= selectedItem.cost) {
        setLoading(true);
        try {
          await useChildStore.getState().addCoins(child.id, -selectedItem.cost);
          spendCoins(child.id, selectedItem.cost, `shop:${selectedItem.shopId}`);
          purchaseItem(selectedItem.shopId);
          Alert.alert('Açıldı!', `${selectedItem.name} artık senin!`);
        } finally {
          setLoading(false);
        }
        return;
      }

      Alert.alert('Yeterli jeton yok', `${selectedItem.cost} jeton gerekli.`);
      return;
    }

    setLoading(true);
    try {
      if (activeTab === 'emote') {
        setActiveEmoteId(selectedItem.id);
        await SecureStore.setItemAsync(EMOTE_KEY(child.id), selectedItem.id);
        Alert.alert('Emote ayarlandı!', `Maskotun ${selectedItem.name.toLowerCase()} yapacak!`);
      } else if (isAppearanceCategory(activeTab) && selectedItem.appearancePatch) {
        await setAppearance(child.id, mascot, selectedItem.appearancePatch);
        setDraftAppearanceId(selectedItem.id);
        Alert.alert('Kaydedildi!', `${selectedItem.name} görünüm uygulandı.`);
      } else if (selectedItem.slot) {
        await equipAccessory(child.id, selectedItem.slot, selectedItem.id);
        setDraftEquipped((prev) => ({ ...prev, [selectedItem.slot!]: selectedItem.id }));
        Alert.alert('Giyildi!', `${selectedItem.name} harika duruyor!`);
      }
    } finally {
      setLoading(false);
    }
  }, [child, selectedItem, activeTab, coins, ownedEmotes, mascot, spendCoins, purchaseItem, equipAccessory, setAppearance]);

  return (
    <GestureHandlerRootView style={styles.root}>
      <MascotCustomizeBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <MascotCustomizeTopBar coins={coins} />

        <MascotCustomizePreview mascot={mascot} equipped={previewEquipped} mascotState={previewState} />

        <MascotCustomizeTabs active={activeTab} onSelect={setActiveTab} />

        <ScrollView style={styles.carouselWrap} contentContainerStyle={styles.carouselContent}>
          {activeTab === 'character' ? (
            <MascotPicker
              selected={mascot}
              onSelect={handleCharacterSelect}
              childLevel={level}
              unlockedMascots={inventory}
            />
          ) : (
            <MascotCustomizeCarousel
              items={carouselItems}
              selectedId={selectedId}
              equippedId={equippedIdForTab}
              onSelect={handleSelect}
            />
          )}
        </ScrollView>

        {activeTab !== 'character' && (
          <MascotCustomizeEquipBar
            selected={selectedItem}
            isEquipped={isEquipped}
            loading={loading}
            onAction={handleAction}
          />
        )}
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF5FF' },
  safe: { flex: 1 },
  carouselWrap: { flex: 1 },
  carouselContent: { paddingVertical: 8, flexGrow: 1, justifyContent: 'center' },
});
