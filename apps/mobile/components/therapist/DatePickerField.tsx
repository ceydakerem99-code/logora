import { useState, type ComponentType } from 'react';
import { View, Text, Pressable, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@logora/shared/constants';
import { SafeNativeBoundary } from '../ui/SafeNativeBoundary';

interface DatePickerFieldProps {
  label: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  minimumDate?: Date;
  mode?: 'date' | 'time' | 'datetime';
  placeholder?: string;
}

type DateTimePickerEvent = { type: string };
type DateTimePickerComponent = ComponentType<{
  value: Date;
  mode: 'date' | 'time' | 'datetime';
  minimumDate?: Date;
  display?: 'default' | 'spinner' | 'clock' | 'calendar';
  onChange: (event: DateTimePickerEvent, selected?: Date) => void;
}>;

function loadDateTimePicker(): DateTimePickerComponent | null {
  try {
    return require('@react-native-community/datetimepicker').default;
  } catch {
    return null;
  }
}

function formatDate(date: Date, mode: DatePickerFieldProps['mode']) {
  if (mode === 'time') {
    return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function DatePickerField({
  label,
  value,
  onChange,
  minimumDate,
  mode = 'date',
  placeholder = 'Tarih seçin',
}: DatePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const DateTimePicker = loadDateTimePicker();

  const onPickerChange = (_event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setOpen(false);
    if (selected) onChange(selected);
  };

  const handleOpen = () => {
    if (!DateTimePicker) {
      Alert.alert(
        'Tarih seçici hazır değil',
        'Native modül için uygulamayı yeniden derleyin: npm run ios',
      );
      return;
    }
    setOpen(true);
  };

  return (
    <View className="mb-4">
      <Text className="text-gray-700 font-semibold text-sm mb-2">{label}</Text>
      <Pressable
        onPress={handleOpen}
        className="bg-white border border-gray-200 rounded-xl px-4 py-3.5 flex-row items-center justify-between"
      >
        <Text className={value ? 'text-gray-900' : 'text-gray-400'}>
          {value ? formatDate(value, mode) : placeholder}
        </Text>
        <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
      </Pressable>
      {open && DateTimePicker ? (
        <SafeNativeBoundary
          fallback={
            <Text className="text-amber-600 text-xs mt-2">
              Tarih seçici yüklenemedi. Uygulamayı yeniden derleyin.
            </Text>
          }
        >
          <DateTimePicker
            value={value ?? new Date()}
            mode={mode === 'datetime' ? 'date' : mode}
            minimumDate={minimumDate}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onPickerChange}
          />
        </SafeNativeBoundary>
      ) : null}
    </View>
  );
}

export function dateToIsoDate(date: Date | null): string | undefined {
  if (!date) return undefined;
  return date.toISOString().slice(0, 10);
}
