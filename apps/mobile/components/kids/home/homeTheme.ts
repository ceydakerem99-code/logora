/** Premium soft kids home palette */
export const HOME = {
  lavender: '#9B8CFF',
  lavenderDeep: '#7C6CF0',
  lavenderSoft: '#EDE9FE',
  sky: '#7DD3FC',
  skySoft: '#E0F2FE',
  yellow: '#FFD93D',
  yellowDeep: '#FBBF24',
  mint: '#86EFAC',
  mintDeep: '#4ADE80',
  pink: '#FBCFE8',
  peach: '#FED7AA',
  white: '#FFFFFF',
  ink: '#1E293B',
  inkSoft: '#64748B',
  cardBorder: 'rgba(255,255,255,0.65)',
  shadow: '#7C6CF0',
} as const;

export const DEFAULT_SKY_COLORS: [string, string] = [HOME.lavenderSoft, HOME.skySoft];

export function resolveSkyColors(skyColors?: [string, string, string?] | null): [string, string] {
  const list = (skyColors ?? DEFAULT_SKY_COLORS).filter(Boolean) as string[];
  return [list[0] ?? HOME.lavenderSoft, list[1] ?? HOME.skySoft];
}
export const MASCOT_GREETINGS = [
  'Bugün hangi maceraya çıkıyoruz?',
  'Bugün harika bir gün olacak! Hadi devam edelim! ✨',
  'Ses kristalleri seni bekliyor!',
  'Hazır mısın? Macera başlasın!',
] as const;
