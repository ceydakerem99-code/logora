import * as FileSystem from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';

const ADULT_DIR = `${FileSystem.documentDirectory}adult/`;

async function ensureDir(): Promise<void> {
  const info = await FileSystem.getInfoAsync(ADULT_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(ADULT_DIR, { intermediates: true });
  }
}

function filePath(key: string): string {
  return `${ADULT_DIR}${key}.json`;
}

/** SecureStore max ~2048 bytes — adult progress uses file storage instead */
export async function loadAdultJson<T>(key: string, fallback: T): Promise<T> {
  try {
    await ensureDir();
    const path = filePath(key);
    let raw: string | null = null;

    const info = await FileSystem.getInfoAsync(path);
    if (info.exists) {
      raw = await FileSystem.readAsStringAsync(path);
    } else {
      raw = await SecureStore.getItemAsync(key);
      if (raw) {
        await FileSystem.writeAsStringAsync(path, raw);
        await SecureStore.deleteItemAsync(key).catch(() => {});
      }
    }

    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(fallback)) {
      return (Array.isArray(parsed) ? parsed : fallback) as T;
    }
    if (fallback === null) {
      return (parsed ?? fallback) as T;
    }
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ...(fallback as object), ...parsed } as T;
    }
    return (parsed as T) ?? fallback;
  } catch {
    return fallback;
  }
}

export async function saveAdultJson(key: string, value: unknown): Promise<void> {
  await ensureDir();
  await FileSystem.writeAsStringAsync(filePath(key), JSON.stringify(value));
}
