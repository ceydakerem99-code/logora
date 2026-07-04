import type { MascotType } from '@logora/shared/types/database';
import type { ImageSourcePropType } from 'react-native';

/** 3D mascot illustrations — species-accurate fur colors and anatomy */
export const MASCOT_ASSETS: Record<MascotType, ImageSourcePropType> = {
  rabbit: require('../../../assets/mascots/mascot-rabbit.png'),
  lion: require('../../../assets/mascots/mascot-lion.png'),
  panda: require('../../../assets/mascots/mascot-panda.png'),
  fox: require('../../../assets/mascots/mascot-fox.png'),
  owl: require('../../../assets/mascots/mascot-owl.png'),
};

export function getMascotAsset(type: MascotType): ImageSourcePropType {
  return MASCOT_ASSETS[type] ?? MASCOT_ASSETS.lion;
}
