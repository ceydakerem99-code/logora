export type CommunityType = 'parent' | 'therapist';

export type CommunityPostType =
  | 'text'
  | 'image'
  | 'progress'
  | 'question'
  | 'therapy_tip'
  | 'exercise_share';

export type CommunityReactionType = 'like' | 'support' | 'helpful' | 'celebrate';

export type CommunityReportReason =
  | 'spam'
  | 'abuse'
  | 'misinformation'
  | 'inappropriate'
  | 'other';

export type CommunityBadgeType =
  | 'verified_therapist'
  | 'supporter_30_day'
  | 'consistency_parent'
  | 'progress_champion'
  | 'helpful_member'
  | 'clinical_contributor';

export interface CommunityTopic {
  id: string;
  label: string;
  emoji: string;
}

export const PARENT_TOPICS: CommunityTopic[] = [
  { id: 'questions', label: 'Sorular', emoji: '❓' },
  { id: 'motivation', label: 'Motivasyon', emoji: '🌟' },
  { id: 'success_stories', label: 'Başarı Hikayeleri', emoji: '🏆' },
  { id: 'challenges', label: 'Zorluklar', emoji: '💪' },
  { id: 'advice', label: 'Tavsiyeler', emoji: '💡' },
  { id: 'articulation', label: 'Artikülasyon', emoji: '🗣️' },
  { id: 'stuttering', label: 'Kekemelik', emoji: '💬' },
  { id: 'motivation_child', label: 'Çocuk Motivasyonu', emoji: '🎮' },
  { id: 'therapy_routines', label: 'Terapi Rutinleri', emoji: '📅' },
  { id: 'reward_ideas', label: 'Ödül Fikirleri', emoji: '🎁' },
];

export const THERAPIST_TOPICS: CommunityTopic[] = [
  { id: 'clinical_tips', label: 'Klinik İpuçları', emoji: '🩺' },
  { id: 'exercises', label: 'Egzersizler', emoji: '📋' },
  { id: 'research', label: 'Araştırma', emoji: '🔬' },
  { id: 'case_discussion', label: 'Vaka Tartışması', emoji: '👥' },
  { id: 'strategies', label: 'Stratejiler', emoji: '🎯' },
  { id: 'articulation_methods', label: 'Artikülasyon', emoji: '🗣️' },
  { id: 'fluency_techniques', label: 'Akıcılık', emoji: '🌊' },
  { id: 'phoneme_training', label: 'Fonem Eğitimi', emoji: '🔤' },
  { id: 'therapy_tools', label: 'Terapi Araçları', emoji: '🛠️' },
];

export const POST_TYPE_LABELS: Record<CommunityPostType, string> = {
  text: 'Metin',
  image: 'Görsel',
  progress: 'İlerleme',
  question: 'Soru',
  therapy_tip: 'Terapi İpucu',
  exercise_share: 'Egzersiz Paylaşımı',
};

export const REACTION_LABELS: Record<CommunityReactionType, { label: string; emoji: string }> = {
  like: { label: 'Beğen', emoji: '❤️' },
  support: { label: 'Destek', emoji: '🤝' },
  helpful: { label: 'Faydalı', emoji: '💡' },
  celebrate: { label: 'Kutla', emoji: '🎉' },
};

export const REPORT_REASON_LABELS: Record<CommunityReportReason, string> = {
  spam: 'Spam',
  abuse: 'Taciz / Kötüye Kullanım',
  misinformation: 'Yanlış Bilgi',
  inappropriate: 'Uygunsuz İçerik',
  other: 'Diğer',
};

export const BADGE_LABELS: Record<CommunityBadgeType, { label: string; emoji: string }> = {
  verified_therapist: { label: 'Doğrulanmış Terapist', emoji: '✅' },
  supporter_30_day: { label: '30 Gün Destekçi', emoji: '🔥' },
  consistency_parent: { label: 'Tutarlı Ebeveyn', emoji: '📅' },
  progress_champion: { label: 'İlerleme Şampiyonu', emoji: '🏅' },
  helpful_member: { label: 'Yardımsever Üye', emoji: '💛' },
  clinical_contributor: { label: 'Klinik Katkıcı', emoji: '🩺' },
};

export const COMMUNITY_SAFETY_RULES = [
  'Çocuk profili veya kişisel veri paylaşmayın',
  'Doğrudan mesajlaşma yok — yalnızca topluluk gönderileri',
  'Tıbbi tanı koymayın — deneyim paylaşın',
  'Saygılı ve destekleyici olun',
  'Uygunsuz içeriği bildirin',
];

export function getTopicsForType(type: CommunityType): CommunityTopic[] {
  return type === 'parent' ? PARENT_TOPICS : THERAPIST_TOPICS;
}

export function getCommunityTypeForRole(role: string): CommunityType | null {
  if (role === 'parent') return 'parent';
  if (role === 'therapist') return 'therapist';
  return null;
}

export function sanitizeCommunityContent(text: string): string {
  return text
    .replace(/\b(child_id|child profile|çocuk profil)\b/gi, '[gizlendi]')
    .trim();
}
