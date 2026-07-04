import { useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, Modal, FlatList, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { PatientListItem } from '@logora/shared/analytics';
import type { ChartPeriod } from './therapistChildDashboardUtils';
import { CHART_PERIODS, getInitials } from './therapistChildDashboardUtils';

interface TherapistDashboardHeaderProps {
  patients: PatientListItem[];
  activePatient: PatientListItem | null;
  search: string;
  chartPeriod: ChartPeriod;
  onSearchChange: (v: string) => void;
  onPeriodChange: (v: ChartPeriod) => void;
  onSelectPatient: (patient: PatientListItem) => void;
}

export function TherapistDashboardHeader({
  patients,
  activePatient,
  search,
  chartPeriod,
  onSearchChange,
  onPeriodChange,
  onSelectPatient,
}: TherapistDashboardHeaderProps) {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <Pressable
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace('/(therapist)/(tabs)/patients');
          }}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color="#334155" />
        </Pressable>

        <Pressable style={styles.patientSwitch} onPress={() => setDropdownOpen(true)}>
          <Text style={styles.switchLabel}>Hasta</Text>
          <View style={styles.switchRow}>
            <Text style={styles.patientName} numberOfLines={1}>
              {activePatient?.childName ?? 'Hasta seç'}
            </Text>
            <Ionicons name="chevron-down" size={18} color="#2563EB" />
          </View>
        </Pressable>

        <Pressable
          onPress={() => setFiltersOpen((v) => !v)}
          style={[styles.filterBtn, filtersOpen && styles.filterBtnActive]}
        >
          <Ionicons name="options-outline" size={22} color={filtersOpen ? '#2563EB' : '#64748B'} />
        </Pressable>
      </View>

      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color="#94A3B8" />
        <TextInput
          value={search}
          onChangeText={onSearchChange}
          placeholder="Notlar, kayıtlar, fonemler ara..."
          placeholderTextColor="#94A3B8"
          style={styles.searchInput}
        />
        {search.length > 0 && (
          <Pressable onPress={() => onSearchChange('')}>
            <Ionicons name="close-circle" size={18} color="#CBD5E1" />
          </Pressable>
        )}
      </View>

      {filtersOpen && (
        <View style={styles.filtersBlock}>
          <Text style={styles.filterTitle}>Grafik dönemi</Text>
          <View style={styles.chipRow}>
            {CHART_PERIODS.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => onPeriodChange(p.id)}
                style={[styles.chip, chartPeriod === p.id && styles.chipActive]}
              >
                <Text style={[styles.chipText, chartPeriod === p.id && styles.chipTextActive]}>
                  {p.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <Modal visible={dropdownOpen} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setDropdownOpen(false)}>
          <View style={styles.dropdown}>
            <Text style={styles.dropdownTitle}>Hasta değiştir</Text>
            <FlatList
              data={patients}
              keyExtractor={(p) => p.linkId}
              renderItem={({ item }) => {
                const active = item.childId === activePatient?.childId;
                return (
                  <Pressable
                    onPress={() => {
                      onSelectPatient(item);
                      setDropdownOpen(false);
                    }}
                    style={[styles.dropdownItem, active && styles.dropdownItemActive]}
                  >
                    <View style={[styles.itemAvatar, active && styles.itemAvatarActive]}>
                      <Text style={[styles.itemInitials, active && styles.itemInitialsActive]}>
                        {getInitials(item.childName)}
                      </Text>
                    </View>
                    <View style={styles.itemMeta}>
                      <Text style={[styles.itemName, active && styles.itemNameActive]}>{item.childName}</Text>
                      <Text style={styles.itemSub}>
                        {item.age} yaş · {item.disorderLabel}
                      </Text>
                    </View>
                    {active && <Ionicons name="checkmark-circle" size={20} color="#2563EB" />}
                  </Pressable>
                );
              }}
              ListEmptyComponent={<Text style={styles.empty}>Henüz bağlı hasta yok.</Text>}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  patientSwitch: { flex: 1 },
  switchLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  patientName: { fontSize: 18, fontWeight: '800', color: '#0F172A', flexShrink: 1 },
  filterBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterBtnActive: { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 12,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#0F172A', padding: 0 },
  filtersBlock: {
    marginTop: 10,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterTitle: { fontSize: 11, fontWeight: '700', color: '#64748B', marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chipActive: { backgroundColor: '#EFF6FF', borderColor: '#93C5FD' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  chipTextActive: { color: '#2563EB' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.4)',
    justifyContent: 'flex-start',
    paddingTop: 100,
    paddingHorizontal: 24,
  },
  dropdown: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    maxHeight: 360,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dropdownTitle: { fontSize: 14, fontWeight: '800', color: '#64748B', marginBottom: 12 },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 14,
    marginBottom: 4,
  },
  dropdownItemActive: { backgroundColor: '#EFF6FF' },
  itemAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemAvatarActive: { backgroundColor: '#DBEAFE' },
  itemInitials: { fontSize: 14, fontWeight: '800', color: '#64748B' },
  itemInitialsActive: { color: '#2563EB' },
  itemMeta: { flex: 1 },
  itemName: { fontSize: 15, fontWeight: '700', color: '#334155' },
  itemNameActive: { color: '#2563EB' },
  itemSub: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  empty: { textAlign: 'center', color: '#94A3B8', padding: 16, fontStyle: 'italic' },
});
