import { ScrollView, View, Text, Pressable } from 'react-native';
import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../stores/authStore';
import { useChildStore } from '../stores/childStore';
import { COLORS } from '@logora/shared/constants';
import type { ChildProfile } from '@logora/shared/types/database';

interface ChildSwitcherProps {
  showEnterMode?: boolean;
  compact?: boolean;
}

export function ChildSwitcher({ showEnterMode = true, compact = false }: ChildSwitcherProps) {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { children, activeChild, fetchChildren, setActiveChild } = useChildStore();

  useEffect(() => {
    if (profile?.id) fetchChildren(profile.id);
  }, [profile?.id]);

  if (children.length === 0) return null;

  const handleSelect = async (child: ChildProfile) => {
    if (!profile?.id) return;
    await setActiveChild(child, profile.id);
  };

  return (
    <View className={compact ? 'px-4 py-2' : 'px-6 py-3 bg-white border-b border-gray-100'}>
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Aktif Çocuk
        </Text>
        {showEnterMode && activeChild && (
          <Pressable
            onPress={() => router.push('/(child)/home')}
            className="flex-row items-center bg-primary/10 px-3 py-1.5 rounded-full"
          >
            <Ionicons name="game-controller" size={14} color={COLORS.primary} />
            <Text className="text-primary text-xs font-bold ml-1">Çocuk Modu</Text>
          </Pressable>
        )}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {children.map((child) => {
          const active = activeChild?.id === child.id;
          return (
            <Pressable
              key={child.id}
              onPress={() => handleSelect(child)}
              className={`flex-row items-center mr-3 px-4 py-2.5 rounded-full border-2 ${
                active ? 'border-primary bg-primary/5' : 'border-gray-200 bg-white'
              }`}
            >
              <View
                className={`w-8 h-8 rounded-full items-center justify-center mr-2 ${
                  active ? 'bg-primary' : 'bg-gray-200'
                }`}
              >
                <Text className={`font-bold text-sm ${active ? 'text-white' : 'text-gray-600'}`}>
                  {child.full_name?.charAt(0) || 'Ç'}
                </Text>
              </View>
              <Text className={`font-semibold text-sm ${active ? 'text-primary' : 'text-gray-600'}`}>
                {child.full_name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
