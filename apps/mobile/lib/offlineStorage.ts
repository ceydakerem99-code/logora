import * as FileSystem from 'expo-file-system';

const OFFLINE_DIR = `${FileSystem.documentDirectory}offline/`;
const OFFLINE_EXERCISES_PATH = `${OFFLINE_DIR}exercises.json`;
const OFFLINE_RECORDS_PATH = `${OFFLINE_DIR}records.json`;

export async function ensureOfflineDir() {
  const dirInfo = await FileSystem.getInfoAsync(OFFLINE_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(OFFLINE_DIR, { intermediates: true });
  }
}

async function readJsonFile<T>(path: string, fallback: T): Promise<T> {
  try {
    await ensureOfflineDir();
    const info = await FileSystem.getInfoAsync(path);
    if (!info.exists) return fallback;
    const raw = await FileSystem.readAsStringAsync(path);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile(path: string, value: unknown): Promise<void> {
  await ensureOfflineDir();
  await FileSystem.writeAsStringAsync(path, JSON.stringify(value));
}

export async function saveExercisesOffline(exercises: any[]) {
  await writeJsonFile(OFFLINE_EXERCISES_PATH, exercises);
}

export async function getOfflineExercises(): Promise<any[]> {
  return readJsonFile<any[]>(OFFLINE_EXERCISES_PATH, []);
}

export async function saveRecordOffline(record: any) {
  const records = await readJsonFile<any[]>(OFFLINE_RECORDS_PATH, []);
  records.push({ ...record, synced: false, savedAt: new Date().toISOString() });
  await writeJsonFile(OFFLINE_RECORDS_PATH, records);
}

export async function getUnsyncedRecords(): Promise<any[]> {
  const records = await readJsonFile<any[]>(OFFLINE_RECORDS_PATH, []);
  return records.filter((r: any) => !r.synced);
}

export async function markRecordSynced(index: number) {
  const records = await readJsonFile<any[]>(OFFLINE_RECORDS_PATH, []);
  if (records[index]) {
    records[index].synced = true;
    await writeJsonFile(OFFLINE_RECORDS_PATH, records);
  }
}

export async function downloadExerciseAssets(audioUrl: string): Promise<string | null> {
  try {
    await ensureOfflineDir();
    const fileName = audioUrl.split('/').pop() || 'audio.mp3';
    const localUri = `${OFFLINE_DIR}${fileName}`;

    const fileInfo = await FileSystem.getInfoAsync(localUri);
    if (fileInfo.exists) return localUri;

    const download = await FileSystem.downloadAsync(audioUrl, localUri);
    return download.uri;
  } catch (error) {
    console.error('Download asset error:', error);
    return null;
  }
}

export async function clearOfflineData() {
  const dirInfo = await FileSystem.getInfoAsync(OFFLINE_DIR);
  if (dirInfo.exists) {
    await FileSystem.deleteAsync(OFFLINE_DIR, { idempotent: true });
  }
}

export async function getOfflineStorageSize(): Promise<number> {
  try {
    const dirInfo = await FileSystem.getInfoAsync(OFFLINE_DIR);
    if (!dirInfo.exists) return 0;
    return (dirInfo as any).size || 0;
  } catch {
    return 0;
  }
}
