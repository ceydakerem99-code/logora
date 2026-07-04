import { useState, useEffect } from 'react';
import type { WorldCompletionEvent } from '../../stores/kidsProgressStore';
import { getStoryChapter } from '../../lib/kids/story/chapters';
import { getCutscene } from '../../lib/kids/story/cutscenes';
import { StoryCutscenePlayer } from './story/StoryCutscenePlayer';
import type { MascotType } from '@logora/shared/types/database';

interface WorldCompletionModalProps {
  event: WorldCompletionEvent | null;
  mascot?: MascotType;
  onContinue: () => void;
}

/** Story-driven world completion with animated cutscene */
export function WorldCompletionModal({ event, mascot = 'panda', onContinue }: WorldCompletionModalProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(!!event);
  }, [event]);

  if (!event) return null;

  const chapter = getStoryChapter(event.worldId);
  const cutscene = chapter
    ? getCutscene(chapter.recoveryCutsceneId)
    : undefined;

  const fallbackCutscene = cutscene ?? {
    id: 'fallback-recovery',
    type: 'crystal_recovery' as const,
    worldId: event.worldId,
    title: event.crystalName,
    slides: [
      { emoji: event.crystalEmoji, text: event.cutscene, mascotLine: 'Harika iş!' },
      ...(event.nextWorldId
        ? [{ emoji: '🔓', text: `Yeni dünya açıldı!`, mascotLine: 'Macera devam ediyor!' }]
        : []),
    ],
  };

  return (
    <StoryCutscenePlayer
      visible={visible}
      cutscene={fallbackCutscene}
      mascot={mascot}
      onComplete={() => {
        setVisible(false);
        onContinue();
      }}
      onSkip={() => {
        setVisible(false);
        onContinue();
      }}
    />
  );
}
