import { useLocalSearchParams, useRouter } from 'expo-router';
import { WorldPortalTransition } from '../../../components/kids/WorldPortalTransition';
import { useChildStore } from '../../../stores/childStore';
import type { WorldId } from '../../../lib/kids/worlds';
import type { MascotType } from '@logora/shared/types/database';

export default function WorldPortalScreen() {
  const router = useRouter();
  const { from, to } = useLocalSearchParams<{ from: string; to: string }>();
  const { activeChild } = useChildStore();
  const mascot = (activeChild?.mascot as MascotType) ?? 'panda';

  return (
    <WorldPortalTransition
      fromWorldId={(from ?? 'whisper-forest') as WorldId}
      toWorldId={(to ?? 'whisper-forest') as WorldId}
      mascot={mascot}
      onComplete={() => router.replace(`/(child)/world/${to}` as any)}
    />
  );
}
