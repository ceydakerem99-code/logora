import { Alert, Platform, Share } from 'react-native';

/**
 * Copies text to the clipboard when the native module is available.
 * Falls back to the system share sheet (user can copy from there).
 */
export async function copyToClipboard(text: string): Promise<'clipboard' | 'share' | 'failed'> {
  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return 'clipboard';
    } catch {
      // continue to share fallback
    }
  }

  try {
    const Clipboard = require('expo-clipboard') as typeof import('expo-clipboard');
    await Clipboard.setStringAsync(text);
    return 'clipboard';
  } catch {
    try {
      await Share.share({ message: text });
      return 'share';
    } catch {
      return 'failed';
    }
  }
}

export async function copyToClipboardWithAlert(text: string, label = 'Davet kodu') {
  const result = await copyToClipboard(text);
  if (result === 'clipboard') {
    Alert.alert('Kopyalandı', `${label} panoya kopyalandı.`);
    return;
  }
  if (result === 'share') {
    Alert.alert('Paylaş', `${label} paylaşım menüsünden kopyalanabilir.`);
    return;
  }
  Alert.alert('Hata', 'Kopyalama başarısız oldu.');
}
