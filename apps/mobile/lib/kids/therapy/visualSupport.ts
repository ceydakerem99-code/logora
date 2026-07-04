/** Visual phoneme and mouth-shape hints for younger children */
export const MOUTH_SHAPE_HINTS: Record<string, { emoji: string; label: string; tip: string }> = {
  a: { emoji: '😮', label: 'A — Ağız açık', tip: 'Ağzını büyük aç' },
  e: { emoji: '😊', label: 'E — Gülümse', tip: 'Hafif gülümse' },
  i: { emoji: '🙂', label: 'İ — İnce gülümse', tip: 'Dudaklar yanlara' },
  o: { emoji: '😯', label: 'O — Yuvarlak', tip: 'Dudakları yuvarla' },
  u: { emoji: '😗', label: 'U — Öpücük', tip: 'Dudakları ileri uzat' },
  m: { emoji: '😑', label: 'M — Dudak kapalı', tip: 'Dudakları birleştir' },
  p: { emoji: '😑', label: 'P — Pat', tip: 'Hafif patlama sesi' },
  b: { emoji: '😑', label: 'B — Dudak', tip: 'Dudakları birleştir ve aç' },
  r: { emoji: '😬', label: 'R — Titreme', tip: 'Dil titret' },
  s: { emoji: '😁', label: 'S — Yılan sesi', tip: 'Dişleri göster' },
  f: { emoji: '🙂', label: 'F — Esinti', tip: 'Alt dudağı ısır' },
  k: { emoji: '😮', label: 'K — Boğaz', tip: 'Boğazdan gel' },
  l: { emoji: '😛', label: 'L — Dil ucu', tip: 'Dil ucu yukarıda' },
  ç: { emoji: '😁', label: 'Ç — Keskin', tip: 'Dişler arasında' },
  ş: { emoji: '😁', label: 'Ş — Yumuşak', tip: 'Dudaklar yuvarlak' },
};

export const PHONEME_VISUALS: Record<string, string> = {
  a: '🔴', e: '🟡', i: '🔵', o: '🟠', u: '🟣',
  m: '👄', p: '💨', b: '👄', r: '🌊', s: '🐍',
  f: '🌬️', k: '⚡', l: '👅', ç: '✨', ş: '💫',
  t: '🔔', d: '🥁', n: '〰️', h: '💨', g: '🎯',
};

export function getVisualForText(text: string): { phoneme: string; mouth: typeof MOUTH_SHAPE_HINTS[string] | null; emoji: string } {
  const first = text.trim().charAt(0).toLowerCase();
  return {
    phoneme: first,
    mouth: MOUTH_SHAPE_HINTS[first] ?? null,
    emoji: PHONEME_VISUALS[first] ?? '🔤',
  };
}

export function shouldShowVisualSupport(ageGroup: string, supportLevel: number): boolean {
  if (ageGroup === '3-5') return true;
  if (ageGroup === '6-8') return supportLevel >= 1;
  return supportLevel >= 2;
}
