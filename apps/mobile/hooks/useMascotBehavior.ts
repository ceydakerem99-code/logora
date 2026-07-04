import { useEffect, useMemo } from 'react';
import { speak as speakText } from '../lib/safeSpeech';
import type { MascotType } from '@logora/shared/types/database';
import type { WorldId } from '../lib/kids/worlds';
import {
  resolveMascotMessage,
  eventToMascotState,
  getMascotSpeechRate,
  type MascotEvent,
  type MascotState,
} from '../lib/kids/mascot';
import { useMascotStore } from '../stores/mascotStore';
import { useChildStore } from '../stores/childStore';

export function useMascotBehavior(worldId?: WorldId) {
  const { activeChild } = useChildStore();
  const { equipped, isReturnVisit, inventory, loadForChild, recordVisit, clearReturnFlag } =
    useMascotStore();

  const mascot = (activeChild?.mascot as MascotType) ?? 'panda';
  const childLevel = activeChild?.level ?? 1;
  const childName = activeChild?.full_name;
  const childId = activeChild?.id;

  useEffect(() => {
    if (childId) {
      loadForChild(childId, childLevel, mascot);
    }
  }, [childId, childLevel, mascot]);

  const greeting = useMemo(() => {
    const event: MascotEvent = isReturnVisit ? 'return' : 'greeting';
    return resolveMascotMessage({
      mascot,
      event,
      worldId,
      childName,
      seed: childLevel,
    });
  }, [mascot, isReturnVisit, worldId, childName, childLevel]);

  const goodbye = useMemo(
    () => resolveMascotMessage({ mascot, event: 'goodbye', childName }),
    [mascot, childName],
  );

  function getMessage(event: MascotEvent, opts?: { taskHint?: string; seed?: number }) {
    return resolveMascotMessage({
      mascot,
      event,
      worldId,
      childName,
      taskHint: opts?.taskHint,
      seed: opts?.seed ?? 0,
    });
  }

  function getStateForEvent(event: MascotEvent): MascotState {
    return eventToMascotState(event);
  }

  function speak(text: string) {
    speakText(text, { language: 'tr-TR', rate: getMascotSpeechRate(mascot) });
  }

  async function dismissGreeting() {
    if (childId) await recordVisit(childId);
    clearReturnFlag();
  }

  return {
    mascot,
    equipped,
    inventory,
    isReturnVisit,
    greeting,
    goodbye,
    getMessage,
    getStateForEvent,
    speak,
    dismissGreeting,
    speechRate: getMascotSpeechRate(mascot),
  };
}

/** Map mini-game animation state to mascot visual state */
export function gameAnimToMascotState(anim: string, stars?: number): MascotState {
  switch (anim) {
    case 'success':
      return stars && stars >= 3 ? 'celebrate' : 'happy';
    case 'fail':
    case 'retry':
      return 'retry';
    case 'recording':
    case 'analyzing':
      return 'thinking';
    case 'idle':
    default:
      return 'guiding';
  }
}
