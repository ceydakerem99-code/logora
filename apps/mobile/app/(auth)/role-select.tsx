import { View, Text, Pressable, SafeAreaView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import type { UserRole } from '@logora/shared/types/database';

const ROLES: {
  role: UserRole;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    role: 'adult',
    label: 'Ben Yetişkinim',
    description: 'Kendi terapi sürecimi yönetiyorum',
    icon: 'person-outline',
  },
  {
    role: 'parent',
    label: 'Ben Ebeveynım',
    description: 'Çocuğum için terapi sürecini takip ediyorum',
    icon: 'people-outline',
  },
  {
    role: 'therapist',
    label: 'Ben Terapistim',
    description: 'Danışanlarımın terapi sürecini yönetiyorum',
    icon: 'medkit-outline',
  },
];

export default function RoleSelectScreen() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const handleContinue = () => {
    if (selectedRole) {
      router.push({ pathname: '/(auth)/register', params: { role: selectedRole } });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>LOGORA</Text>
          <Text style={styles.subtitle}>
            Lütfen size en uygun seçeneği seçin.
          </Text>
        </View>

        {/* Role Cards */}
        <View style={styles.cardsContainer}>
          {ROLES.map((item) => {
            const isSelected = selectedRole === item.role;
            return (
              <Pressable
                key={item.role}
                onPress={() => setSelectedRole(item.role)}
                style={[
                  styles.card,
                  isSelected && styles.cardSelected,
                ]}
              >
                <View style={[styles.iconCircle, isSelected && styles.iconCircleSelected]}>
                  <Ionicons
                    name={item.icon}
                    size={26}
                    color={isSelected ? '#7C3AED' : '#6B7280'}
                  />
                </View>
                <View style={styles.cardText}>
                  <Text style={[styles.cardLabel, isSelected && styles.cardLabelSelected]}>
                    {item.label}
                  </Text>
                  <Text style={styles.cardDescription}>{item.description}</Text>
                </View>
                <View style={[styles.radio, isSelected && styles.radioSelected]}>
                  {isSelected && <View style={styles.radioDot} />}
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Bottom Actions */}
        <View style={styles.bottomArea}>
          <Pressable
            onPress={handleContinue}
            disabled={!selectedRole}
            style={({ pressed }) => [
              styles.continueBtn,
              !selectedRole && styles.continueBtnDisabled,
              pressed && selectedRole ? styles.pressed : undefined,
            ]}
          >
            <Text style={[styles.continueBtnText, !selectedRole && styles.continueBtnTextDisabled]}>
              Devam Et
            </Text>
          </Pressable>

          <Pressable onPress={() => router.push('/(auth)/login')} style={styles.linkRow}>
            <Text style={styles.linkText}>
              Zaten hesabın var mı?{' '}
              <Text style={styles.linkBold}>Giriş Yap</Text>
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 48,
  },
  header: {
    marginBottom: 32,
  },
  logo: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 22,
  },
  cardsContainer: {
    gap: 14,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FAFAFA',
  },
  cardSelected: {
    borderColor: '#7C3AED',
    backgroundColor: '#F5F3FF',
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  iconCircleSelected: {
    backgroundColor: '#EDE9FE',
  },
  cardText: {
    flex: 1,
  },
  cardLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 3,
  },
  cardLabelSelected: {
    color: '#7C3AED',
  },
  cardDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  radioSelected: {
    borderColor: '#7C3AED',
    backgroundColor: '#7C3AED',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  bottomArea: {
    marginTop: 'auto',
    paddingBottom: 32,
  },
  continueBtn: {
    backgroundColor: '#7C3AED',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  continueBtnDisabled: {
    backgroundColor: '#E5E7EB',
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 17,
  },
  continueBtnTextDisabled: {
    color: '#9CA3AF',
  },
  linkRow: {
    alignItems: 'center',
    marginTop: 16,
  },
  linkText: {
    fontSize: 14,
    color: '#6B7280',
  },
  linkBold: {
    color: '#7C3AED',
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
});
