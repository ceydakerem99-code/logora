/** 2.5D Storybook visual system — soft depth, Pixar-adjacent warmth */
export const KIDS_THEME = {
  skyTop: '#87CEEB',
  skyBottom: '#E0F4FF',
  ground: '#7EC850',
  groundShadow: '#5A9A38',
  paper: '#FFF9F0',
  paperShadow: '#E8DFD0',
  ink: '#2D3748',
  inkSoft: '#64748B',
  gold: '#FBBF24',
  crystal: '#67E8F9',
  magic: '#C084FC',
  accent: '#FB923C',
  success: '#34D399',
  error: '#F87171',
  layerFar: 0.35,
  layerMid: 0.65,
  layerNear: 1,
} as const;

export const STORYBOOK_SHADOW = {
  card: {
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  float: {
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 12,
  },
};
