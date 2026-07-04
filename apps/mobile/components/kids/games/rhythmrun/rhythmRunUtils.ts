export const BEAT_INTERVAL_MS = 650;
export const GOAL_DISTANCE = 100;
export const SAMPLE_INTERVAL_MS = 100;

export type RunnerState = 'idle' | 'running' | 'tripping';

export interface RhythmSample {
  t: number;
  level: number;
}

export function analyzeRhythm(samples: RhythmSample[]): { rhythmScore: number; goodPacing: boolean } {
  if (samples.length < 4) return { rhythmScore: 0, goodPacing: false };

  const active = samples.filter((s) => s.level > 0.22);
  if (active.length < 3) return { rhythmScore: 0.2, goodPacing: false };

  const avgLevel = active.reduce((a, s) => a + s.level, 0) / active.length;
  const gaps: number[] = [];
  for (let i = 1; i < samples.length; i++) {
    if (samples[i].level < 0.15 && samples[i - 1].level < 0.15) {
      gaps.push(samples[i].t - samples[i - 1].t);
    }
  }
  const longGaps = gaps.filter((g) => g > 900).length;
  const peakIndices = active.map((s) => s.t);
  let intervalVariance = 0;
  if (peakIndices.length > 2) {
    const intervals: number[] = [];
    for (let i = 1; i < peakIndices.length; i++) intervals.push(peakIndices[i] - peakIndices[i - 1]);
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    intervalVariance = intervals.reduce((a, iv) => a + Math.abs(iv - mean), 0) / intervals.length;
  }

  const rhythmScore = Math.min(1, avgLevel * 0.5 + (1 - Math.min(1, longGaps / 3)) * 0.3 + (1 - Math.min(1, intervalVariance / 500)) * 0.2);
  const goodPacing = rhythmScore >= 0.45 && longGaps <= 2 && avgLevel >= 0.25;
  return { rhythmScore, goodPacing };
}

export function computeLivePacing(samples: RhythmSample[]): 'good' | 'bad' | 'idle' {
  if (samples.length < 2) return 'idle';
  const recent = samples.slice(-8);
  const last = recent[recent.length - 1];
  const lastVoice = [...recent].reverse().find((s) => s.level > 0.15);
  if (last.level < 0.12 && lastVoice && last.t - lastVoice.t > 1100) return 'bad';
  const avg = recent.reduce((a, s) => a + s.level, 0) / recent.length;
  return avg >= 0.22 ? 'good' : 'bad';
}
