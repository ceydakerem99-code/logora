import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, Modal, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { ChildProfile, MascotType } from '@logora/shared/types/database';
import { useAuthStore } from '../../../stores/authStore';
import { useChildStore } from '../../../stores/childStore';
import { ChildSwitcherBackground } from './ChildSwitcherBackground';
import { ChildSwitcherCard } from './ChildSwitcherCard';
import { AddChildCard } from './AddChildCard';
import {
  type ChildSwitcherCardData,
  getWorldForChildLevel,
  loadChildStreak,
  MASCOT_EMOJI,
} from './childSwitcherUtils';

const MASCOT_OPTIONS: MascotType[] = ['panda', 'lion', 'fox', 'owl', 'rabbit'];

export function ParentChildSwitcherScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { children, activeChild, fetchChildren, setActiveChild, createChild, isLoading } = useChildStore();

  const [cardData, setCardData] = useState<ChildSwitcherCardData[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('6');
  const [newMascot, setNewMascot] = useState<MascotType>('panda');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile?.id) fetchChildren(profile.id);
  }, [profile?.id]);

  const buildCardData = useCallback(async (list: ChildProfile[]) => {
    setLoadingCards(true);
    const rows = await Promise.all(
      list.map(async (child) => ({
        id: child.id,
        name: child.full_name,
        age: child.age,
        mascot: child.mascot,
        level: child.level,
        world: getWorldForChildLevel(child.level),
        streak: await loadChildStreak(child.id),
      })),
    );
    setCardData(rows);
    setLoadingCards(false);
  }, []);

  useEffect(() => {
    if (children.length > 0) buildCardData(children);
    else setLoadingCards(false);
  }, [children, buildCardData]);

  const handleSelect = async (child: ChildProfile) => {
    if (!profile?.id) return;
    await setActiveChild(child, profile.id);
  };

  const handleEnterChildMode = () => {
    if (!activeChild) {
      Alert.alert('Çocuk seç', 'Oynayacak profili seçmek için bir karta dokun.');
      return;
    }
    router.replace('/(child)/home');
  };

  const handleCreateChild = async () => {
    if (!profile?.id || !newName.trim()) {
      Alert.alert('İsim gerekli', 'Lütfen çocuğunuzun adını girin.');
      return;
    }
    setSaving(true);
    try {
      await createChild({
        parent_id: profile.id,
        full_name: newName.trim(),
        age: parseInt(newAge, 10) || 6,
        birth_date: null,
        mascot: newMascot,
        screen_time_limit: 30,
      });
      await fetchChildren(profile.id);
      setShowAddModal(false);
      setNewName('');
      setNewAge('6');
      setNewMascot('panda');
    } catch (e: unknown) {
      Alert.alert('Çocuk eklenemedi', e instanceof Error ? e.message : 'Lütfen tekrar deneyin.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.root}>
      <ChildSwitcherBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#92400E" />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.title}>Çocuklarınız</Text>
            <Text style={styles.subtitle}>Bugün kim oynayacak?</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {isLoading || loadingCards ? (
            <ActivityIndicator size="large" color="#EA580C" style={styles.loader} />
          ) : (
            <>
              {cardData.map((child) => {
                const profileRow = children.find((c) => c.id === child.id);
                if (!profileRow) return null;
                return (
                  <ChildSwitcherCard
                    key={child.id}
                    child={child}
                    active={activeChild?.id === child.id}
                    onPress={() => handleSelect(profileRow)}
                  />
                );
              })}

              <AddChildCard onPress={() => setShowAddModal(true)} />

              {children.length === 0 && !loadingCards && (
                <View style={styles.empty}>
                  <Text style={styles.emptyEmoji}>👨‍👩‍👧‍👦</Text>
                  <Text style={styles.emptyTitle}>Henüz profil yok</Text>
                  <Text style={styles.emptyText}>Terapi maceralarına başlamak için ilk çocuğunuzu ekleyin.</Text>
                </View>
              )}
            </>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            onPress={handleEnterChildMode}
            style={[styles.enterBtn, !activeChild && styles.enterBtnDisabled]}
          >
            <Text style={styles.enterEmoji}>🎮</Text>
            <View style={styles.enterText}>
              <Text style={styles.enterTitle}>Çocuk Moduna Gir</Text>
              <Text style={styles.enterSub}>
                {activeChild ? `${activeChild.full_name.split(' ')[0]} olarak başla` : 'Önce bir çocuk seç'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#fff" />
          </Pressable>
        </View>
      </SafeAreaView>

      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Yeni çocuk ekle</Text>
            <Text style={styles.sheetSub}>Terapi ve ilerleme için ayrı güvenli profil.</Text>

            <Text style={styles.fieldLabel}>İsim</Text>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="Çocuğun adı"
              placeholderTextColor="#A8A29E"
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Yaş</Text>
            <TextInput
              value={newAge}
              onChangeText={setNewAge}
              keyboardType="number-pad"
              placeholder="6"
              placeholderTextColor="#A8A29E"
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Maskot arkadaş</Text>
            <View style={styles.mascotRow}>
              {MASCOT_OPTIONS.map((m) => (
                <Pressable
                  key={m}
                  onPress={() => setNewMascot(m)}
                  style={[styles.mascotBtn, newMascot === m && styles.mascotBtnActive]}
                >
                  <Text style={styles.mascotEmoji}>{MASCOT_EMOJI[m]}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.sheetActions}>
              <Pressable onPress={() => setShowAddModal(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>İptal</Text>
              </Pressable>
              <Pressable
                onPress={handleCreateChild}
                disabled={saving || !newName.trim()}
                style={[styles.saveBtn, (saving || !newName.trim()) && styles.saveBtnDisabled]}
              >
                <Text style={styles.saveText}>{saving ? 'Oluşturuluyor...' : 'Profil oluştur'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFF7ED' },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFEDD5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1 },
  title: { fontSize: 24, fontWeight: '900', color: '#292524' },
  subtitle: { fontSize: 13, color: '#78716C', marginTop: 2 },
  scroll: { paddingTop: 8, paddingBottom: 16 },
  loader: { marginTop: 48 },
  empty: { alignItems: 'center', padding: 32, marginHorizontal: 20 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#44403C' },
  emptyText: { fontSize: 13, color: '#A8A29E', textAlign: 'center', marginTop: 8 },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: '#FED7AA',
    backgroundColor: 'rgba(255,247,237,0.95)',
  },
  enterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EA580C',
    borderRadius: 20,
    padding: 18,
    gap: 12,
  },
  enterBtnDisabled: { opacity: 0.55 },
  enterEmoji: { fontSize: 28 },
  enterText: { flex: 1 },
  enterTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  enterSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(41,37,36,0.4)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 36,
  },
  sheetTitle: { fontSize: 20, fontWeight: '900', color: '#292524' },
  sheetSub: { fontSize: 13, color: '#78716C', marginTop: 4, marginBottom: 20 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#78716C', marginBottom: 6 },
  input: {
    backgroundColor: '#FFFBEB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FED7AA',
    padding: 14,
    fontSize: 16,
    color: '#292524',
    marginBottom: 16,
  },
  mascotRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  mascotBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#F5F5F4',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  mascotBtnActive: { borderColor: '#EA580C', backgroundColor: '#FFF7ED' },
  mascotEmoji: { fontSize: 26 },
  sheetActions: { flexDirection: 'row', gap: 10 },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#F5F5F4',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelText: { fontWeight: '700', color: '#78716C' },
  saveBtn: {
    flex: 1,
    backgroundColor: '#EA580C',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveText: { fontWeight: '800', color: '#fff' },
});
