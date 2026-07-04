import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@logora/shared/constants';
import { alertSeverityColor, alertTypeLabel } from '@logora/shared/analytics';
import type { TherapistAlert } from '@logora/shared/analytics';

interface TherapistAlertsPanelProps {
  alerts: TherapistAlert[];
  onMarkRead?: (id: string) => void;
  compact?: boolean;
}

export function TherapistAlertsPanel({ alerts, onMarkRead, compact }: TherapistAlertsPanelProps) {
  const unread = alerts.filter((a) => !a.read);
  const display = compact ? unread.slice(0, 3) : alerts;

  if (display.length === 0) {
    return (
      <View className="bg-white rounded-2xl p-5 border border-gray-100">
        <Text className="text-gray-900 font-bold text-base mb-2">Uyarılar</Text>
        <View className="items-center py-4">
          <Ionicons name="checkmark-circle" size={32} color={COLORS.success} />
          <Text className="text-gray-400 text-sm mt-2">Aktif uyarı yok</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="bg-white rounded-2xl p-5 border border-gray-100">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-gray-900 font-bold text-base">Uyarılar</Text>
        {unread.length > 0 && (
          <View className="bg-red-100 rounded-full px-2.5 py-0.5">
            <Text className="text-red-600 text-xs font-bold">{unread.length} yeni</Text>
          </View>
        )}
      </View>
      {display.map((alert) => {
        const color = alertSeverityColor(alert.severity);
        return (
          <Pressable
            key={alert.id}
            onPress={() => !alert.read && onMarkRead?.(alert.id)}
            className={`rounded-xl p-3 mb-2 border ${alert.read ? 'border-gray-100 bg-gray-50' : 'border-gray-200 bg-white'}`}
          >
            <View className="flex-row items-start">
              <View
                className="w-8 h-8 rounded-full items-center justify-center mr-3 mt-0.5"
                style={{ backgroundColor: color + '15' }}
              >
                <Ionicons
                  name={alert.severity === 'critical' ? 'warning' : 'alert-circle'}
                  size={16}
                  color={color}
                />
              </View>
              <View className="flex-1">
                <Text className="text-gray-900 font-semibold text-sm">{alert.title}</Text>
                <Text className="text-gray-500 text-xs mt-0.5">{alertTypeLabel(alert.alertType)}</Text>
                <Text className="text-gray-600 text-xs mt-1 leading-4">{alert.message}</Text>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
