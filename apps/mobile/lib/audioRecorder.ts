import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { prepareForRecording } from './safeSpeech';

export type RecordingStatus = 'idle' | 'recording' | 'paused' | 'stopped';

export interface RecorderState {
  status: RecordingStatus;
  durationMs: number;
  metering: number | null;
  peakMeteringDb: number | null;
  uri: string | null;
}

export type RecorderListener = (state: RecorderState) => void;

const METERING_POLL_MS = 100;

const RECORDING_OPTIONS: Audio.RecordingOptions = {
  isMeteringEnabled: true,
  android: {
    extension: '.m4a',
    outputFormat: Audio.AndroidOutputFormat.MPEG_4,
    audioEncoder: Audio.AndroidAudioEncoder.AAC,
    sampleRate: 44100,
    numberOfChannels: 1,
    bitRate: 128000,
  },
  ios: {
    extension: '.m4a',
    outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
    audioQuality: Audio.IOSAudioQuality.HIGH,
    sampleRate: 44100,
    numberOfChannels: 1,
    bitRate: 128000,
    linearPCMBitDepth: 16,
    linearPCMIsBigEndian: false,
    linearPCMIsFloat: false,
  },
  web: {
    mimeType: 'audio/webm',
    bitsPerSecond: 128000,
  },
};

export type RecorderErrorCode = 'PERMISSION_DENIED' | 'RECORDING_FAILED' | 'FILE_ERROR';

export class RecorderError extends Error {
  constructor(
    public readonly code: RecorderErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'RecorderError';
  }
}

export class AudioRecorder {
  private recording: Audio.Recording | null = null;
  private meteringInterval: ReturnType<typeof setInterval> | null = null;
  private listeners = new Set<RecorderListener>();
  private state: RecorderState = {
    status: 'idle',
    durationMs: 0,
    metering: null,
    peakMeteringDb: null,
    uri: null,
  };

  subscribe(listener: RecorderListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  getState(): Readonly<RecorderState> {
    return this.state;
  }

  async start(): Promise<void> {
    try {
      await this.ensurePermissions();
      await prepareForRecording();
      await this.cleanup();

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(RECORDING_OPTIONS);
      await recording.startAsync();

      this.recording = recording;
      this.emit({
        status: 'recording',
        durationMs: 0,
        metering: null,
        peakMeteringDb: null,
        uri: null,
      });
      this.startMetering();
    } catch (error) {
      await this.cleanup();
      this.emit({ status: 'idle', durationMs: 0, metering: null, peakMeteringDb: null, uri: null });
      if (error instanceof RecorderError) throw error;
      throw new RecorderError(
        'RECORDING_FAILED',
        'Kayıt başlatılamadı. Mikrofon iznini kontrol edip tekrar deneyin.',
      );
    }
  }

  async pause(): Promise<void> {
    if (!this.recording || this.state.status !== 'recording') return;
    await this.recording.pauseAsync();
    this.stopMetering();
    this.emit({ status: 'paused' });
  }

  async resume(): Promise<void> {
    if (!this.recording || this.state.status !== 'paused') return;
    await this.recording.startAsync();
    this.emit({ status: 'recording' });
    this.startMetering();
  }

  async stop(): Promise<RecorderState> {
    this.stopMetering();
    if (!this.recording) {
      return this.state;
    }

    try {
      await this.recording.stopAndUnloadAsync();
    } catch {
      /* may already be stopped */
    }

    const uri = this.recording.getURI();
    const finalState: RecorderState = {
      status: 'stopped',
      durationMs: this.state.durationMs,
      metering: null,
      peakMeteringDb: this.state.peakMeteringDb,
      uri,
    };
    this.recording = null;
    this.emit(finalState);
    return finalState;
  }

  async cancel(): Promise<void> {
    this.stopMetering();
    const uri = this.recording?.getURI();
    try {
      if (this.recording) {
        await this.recording.stopAndUnloadAsync();
      }
    } catch {
      /* swallow */
    }
    this.recording = null;

    if (uri) {
      try { await FileSystem.deleteAsync(uri, { idempotent: true }); } catch { /* ok */ }
    }

    this.emit({ status: 'idle', durationMs: 0, metering: null, peakMeteringDb: null, uri: null });
  }

  static normalizeMeteringLevel(dbfs: number | null | undefined): number {
    if (dbfs == null) return 0;
    const clamped = Math.max(-60, Math.min(0, dbfs));
    return (clamped + 60) / 60;
  }

  getDurationSeconds(): number {
    return this.state.durationMs / 1000;
  }

  static async readAsBase64(uri: string): Promise<string> {
    return FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
  }

  static async getFileInfo(uri: string) {
    return FileSystem.getInfoAsync(uri);
  }

  private async ensurePermissions(): Promise<void> {
    const current = await Audio.getPermissionsAsync();
    if (current.status === 'granted') return;

    const { status, canAskAgain } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') {
      throw new RecorderError(
        'PERMISSION_DENIED',
        canAskAgain
          ? 'Mikrofon izni gerekli. Ayarlardan Logora için mikrofonu açın.'
          : 'Mikrofon izni reddedildi. Cihaz ayarlarından izin verin.',
      );
    }
  }

  private startMetering(): void {
    this.stopMetering();
    this.meteringInterval = setInterval(async () => {
      if (!this.recording) return;
      try {
        const status = await this.recording.getStatusAsync();
        if (status.isRecording) {
          const metering = (status as { metering?: number }).metering ?? null;
          const peakMeteringDb =
            metering != null && (this.state.peakMeteringDb == null || metering > this.state.peakMeteringDb)
              ? metering
              : this.state.peakMeteringDb;

          this.emit({
            durationMs: status.durationMillis,
            metering,
            peakMeteringDb,
          });
        }
      } catch {
        /* recording stopped */
      }
    }, METERING_POLL_MS);
  }

  private stopMetering(): void {
    if (this.meteringInterval) {
      clearInterval(this.meteringInterval);
      this.meteringInterval = null;
    }
  }

  private async cleanup(): Promise<void> {
    if (!this.recording) return;
    try {
      await this.recording.stopAndUnloadAsync();
    } catch {
      /* ok */
    }
    this.recording = null;
  }

  private emit(partial: Partial<RecorderState>): void {
    this.state = { ...this.state, ...partial };
    this.listeners.forEach((listener) => {
      try { listener(this.state); } catch { /* isolate */ }
    });
  }
}

export async function startRecordingWithFeedback(recorder: AudioRecorder): Promise<boolean> {
  try {
    await recorder.start();
    return true;
  } catch (error) {
    const message = error instanceof RecorderError
      ? error.message
      : 'Kayıt başlatılamadı.';
    const { Alert } = await import('react-native');
    Alert.alert('Kayıt Başlatılamadı', message);
    return false;
  }
}
