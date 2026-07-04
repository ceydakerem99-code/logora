import type { MascotType } from '@logora/shared/types/database';
import type { WorldId } from '../../lib/kids/worlds';
import type { MascotState } from '../../lib/kids/mascot';
import { MascotCompanion } from './mascot/MascotCompanion';

interface MascotGuideProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
  worldId?: WorldId;
  exampleText?: string;
  onExamplePress?: () => void;
  entering?: boolean;
  exiting?: boolean;
  onExitComplete?: () => void;
  accessories?: import('../../lib/kids/mascot').EquippedAccessories;
}

/** Story hero mascot — delegates to MascotCompanion */
export function MascotGuide(props: MascotGuideProps) {
  return <MascotCompanion {...props} />;
}
