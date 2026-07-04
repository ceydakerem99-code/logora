import type { MascotType } from '@logora/shared/types/database';
import { getMascotPersonality } from './config';
import { MASCOT_MESSAGES, WORLD_MASCOT_FLAVOR, pickMessage } from './messages';
import { MASCOT_PERSONALITIES } from './config';
import type { MascotEvent, MascotReactionContext, MascotState } from './types';

export function resolveMascotMessage(ctx: MascotReactionContext): string {
  const { mascot, event, worldId, childName, taskHint, seed = 0 } = ctx;

  const worldMsgs = worldId && event === 'world_enter'
    ? WORLD_MASCOT_FLAVOR[worldId]?.[mascot]?.[event]
    : undefined;

  const coreMsgs = MASCOT_MESSAGES[mascot]?.[event] ?? MASCOT_MESSAGES.panda[event] ?? [];
  const pool = worldMsgs?.length ? worldMsgs : coreMsgs;

  let msg = pickMessage(pool, seed);

  if (event === 'task_intro' && taskHint) {
    msg = `${msg} ${taskHint}`;
  }

  if (childName && (event === 'greeting' || event === 'return')) {
    msg = msg.replace('dostum', childName).replace('Merhaba', `Merhaba ${childName}`);
    if (event === 'return') {
      msg = `${childName}, ${msg.charAt(0).toLowerCase()}${msg.slice(1)}`;
    }
  }

  return msg;
}

/** Map game / interaction events to animation states */
export function eventToMascotState(event: MascotEvent): MascotState {
  switch (event) {
    case 'success':
      return 'happy';
    case 'celebrate':
      return 'celebrate';
    case 'retry':
      return 'retry';
    case 'thinking':
      return 'thinking';
    case 'task_intro':
    case 'world_enter':
      return 'guiding';
    case 'victory':
      return 'victory';
    case 'goodbye':
      return 'sad';
    case 'greeting':
    case 'return':
    default:
      return 'idle';
  }
}

export function isMascotUnlocked(mascot: MascotType, childLevel: number): boolean {
  const p = getMascotPersonality(mascot);
  return p.starterUnlocked || childLevel >= p.unlockLevel;
}

export function getUnlockableMascots(childLevel: number): MascotType[] {
  return (Object.keys(MASCOT_PERSONALITIES) as MascotType[]).filter((m) =>
    isMascotUnlocked(m, childLevel),
  );
}

/** Speech rate for expo-speech per mascot */
export function getMascotSpeechRate(mascot: MascotType): number {
  return getMascotPersonality(mascot).speechRate;
}
