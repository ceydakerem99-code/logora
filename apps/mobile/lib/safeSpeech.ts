import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';

type SpeechOptions = {
  language?: string;
  rate?: number;
  pitch?: number;
};

type SpeechModule = typeof import('expo-speech');

let speechModule: SpeechModule | null | undefined;

function getSpeech(): SpeechModule | null {
  if (speechModule !== undefined) return speechModule;
  try {
    // Lazy load — avoids crash when native ExpoSpeech module is not linked.
    speechModule = require('expo-speech') as SpeechModule;
  } catch {
    speechModule = null;
  }
  return speechModule;
}

let playbackModeReady = false;

/** Stop TTS and configure expo-av for microphone recording */
export async function prepareForRecording(): Promise<void> {
  stop();
  playbackModeReady = false;
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: true,
    playsInSilentModeIOS: true,
    interruptionModeIOS: InterruptionModeIOS.DoNotMix,
    interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
    shouldDuckAndroid: true,
    playThroughEarpieceAndroid: false,
  });
}

/** Switch from recording mode → speaker playback */
export async function prepareSpeechPlayback(): Promise<void> {
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: false,
    playsInSilentModeIOS: true,
    interruptionModeIOS: InterruptionModeIOS.DuckOthers,
    interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
    shouldDuckAndroid: true,
    playThroughEarpieceAndroid: false,
  });
  playbackModeReady = true;
}

export function isSpeechAvailable(): boolean {
  const Speech = getSpeech();
  return typeof Speech?.speak === 'function';
}

export function stop(): void {
  try {
    getSpeech()?.stop();
  } catch {
    /* noop */
  }
}

export async function speak(text: string, options?: SpeechOptions): Promise<boolean> {
  const trimmed = text?.trim();
  if (!trimmed) return false;

  const Speech = getSpeech();
  if (!Speech?.speak) return false;

  try {
    await prepareSpeechPlayback();
    stop();

    return await new Promise<boolean>((resolve) => {
      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };

      Speech.speak(trimmed, {
        language: options?.language ?? 'tr-TR',
        rate: options?.rate ?? 0.88,
        pitch: options?.pitch ?? 1,
        onDone: () => finish(true),
        onStopped: () => finish(true),
        onError: () => finish(false),
      });

      setTimeout(() => finish(true), Math.min(12000, trimmed.length * 120 + 800));
    });
  } catch {
    return false;
  }
}

/** @deprecated use prepareForRecording */
export function markRecordingAudioMode(): void {
  playbackModeReady = false;
}
