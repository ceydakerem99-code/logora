import type { ContentExercise, WordCategory } from './types';
import { makeExercise, expandWithSuffixes } from './utils';

const WORD_BANKS: Record<WordCategory, string[]> = {
  daily_life: [
    'ev', 'oda', 'mutfak', 'banyo', 'sokak', 'market', 'apartman', 'apart', 'komşu', 'apartman', 'temizlik', 'çamaşır', 'bulaşık', 'sabun', 'havlu',
    'yatak', 'yastık', 'battaniye', 'dolap', 'ayna', 'kapı', 'pencere', 'anahtar', 'kilit', 'ziller', 'asansör', 'merdiven', 'balkon', 'bahçe', 'çöp',
    'fatura', 'kira', 'aidat', 'elektrik', 'su', 'doğalgaz', 'internet', 'telefon', 'mobil', 'şarj', 'priz', 'lamba', 'klima', 'ısıtıcı', 'fan',
    'alarm', 'saat', 'takvim', 'not', 'liste', 'alışveriş', 'torba', 'poşet', 'sepet', 'raf', 'kutu', 'çekmece', 'masa', 'sandalye', 'koltuk',
  ],
  food: [
    'ekmek', 'peynir', 'zeytin', 'yumurta', 'çorba', 'salata', 'pilav', 'makarna', 'et', 'tavuk', 'balık', 'sebze', 'meyve', 'domates', 'salatalık',
    'biber', 'soğan', 'sarımsak', 'limon', 'portakal', 'elma', 'armut', 'muz', 'üzüm', 'çilek', 'kiraz', 'kavun', 'karpuz', 'fındık', 'ceviz',
    'bal', 'reçel', 'tereyağı', 'süt', 'yoğurt', 'ayran', 'çay', 'kahve', 'su', 'meyve suyu', 'tatlı', 'börek', 'simit', 'poğaça', 'köfte',
    'lahmacun', 'pizza', 'burger', 'patates', 'püre', 'sos', 'baharat', 'tuz', 'şeker', 'un', 'yağ', 'restoran', 'menü', 'garson', 'hesap',
  ],
  emotions: [
    'mutlu', 'üzgün', 'kızgın', 'heyecanlı', 'korkmuş', 'rahat', 'gergin', 'huzurlu', 'endişeli', 'umutlu', 'minnettar', 'gururlu', 'mahcup', 'şaşkın', 'meraklı',
    'sakin', 'stresli', 'enerjik', 'yorgun', 'motivasyon', 'özgüven', 'kaygı', 'sevinç', 'hayal kırıklığı', 'tatmin', 'empati', 'sabır', 'cesaret', 'kıskançlık', 'nostalji',
    'coşku', 'melankoli', 'rahatlama', 'panik', 'sakinlik', 'umut', 'korku', 'neşe', 'utanç', 'pişmanlık', 'minnet', 'tutku', 'sakinleşme', 'duygusal', 'ifade',
  ],
  business: [
    'toplantı', 'sunum', 'proje', 'rapor', 'e-posta', 'müşteri', 'satış', 'pazarlama', 'bütçe', 'plan', 'hedef', 'performans', 'ekip', 'lider', 'yönetici',
    'staj', 'kariyer', 'maaş', 'sözleşme', 'teklif', 'anlaşma', 'fatura', 'vergi', 'şirket', 'ofis', 'departman', 'gündem', 'not', 'deadline', 'strateji',
    'inovasyon', 'verimlilik', 'kalite', 'hizmet', 'marka', 'rekabet', 'pazar', 'yatırım', 'kar', 'zarar', 'risk', 'fırsat', 'network', 'mentor', 'danışman',
    'iş görüşmesi', 'özgeçmiş', 'referans', 'terfi', 'işe alım', 'işten çıkarma', 'freelance', 'girişim', 'ortaklık', 'paydaş', 'sunum dosyası', 'brifing', 'değerlendirme', 'geri bildirim', 'vizyon',
  ],
  travel: [
    'havalimanı', 'bilet', 'pasaport', 'vize', 'valiz', 'otel', 'rezervasyon', 'tur', 'rehber', 'harita', 'yol', 'tren', 'otobüs', 'metro', 'taksi',
    'uçak', 'gemi', 'feribot', 'kamping', 'plaj', 'dağ', 'göl', 'nehir', 'şehir', 'kasaba', 'köy', 'müze', 'kale', 'camii', 'kilise',
    'restoran', 'souvenir', 'fotoğraf', 'gezi', 'macera', 'bagaj', 'gümrük', 'check-in', 'check-out', 'rota', 'gps', 'pusula', 'kamp', 'trekking', 'tatil',
    'yurt dışı', 'yurt içi', 'kıta', 'ülke', 'başkent', 'kültür', 'dil', 'tercüman', 'turist', 'vize başvurusu', 'seyahat sigortası', 'hostel', 'pansiyon', 'bungalov', 'karavan',
  ],
  health: [
    'doktor', 'hemşire', 'hastane', 'klinik', 'randevu', 'muayene', 'teşhis', 'tedavi', 'ilaç', 'reçete', 'ağrı', 'ateş', 'öksürük', 'nefes', 'kalp',
    'tansiyon', 'şeker', 'diyet', 'spor', 'egzersiz', 'yoga', 'meditasyon', 'uyku', 'dinlenme', 'vitamin', 'protein', 'su içmek', 'stres', 'terapi', 'psikolog',
    'fizyoterapist', 'diş', 'göz', 'kulak', 'boğaz', 'burun', 'cilt', 'kemik', 'kas', 'eklem', 'bağışıklık', 'alerji', 'enfeksiyon', 'ameliyat', 'kontrol',
    'sağlıklı', 'beslenme', 'kalori', 'adım', 'koşu', 'yürüyüş', 'bisiklet', 'yüzme', 'nefes egzersizi', 'rahatlama', 'rehabilitasyon', 'konuşma terapisi', 'dil terapisi', 'artikülasyon', 'akıcılık',
  ],
  social: [
    'arkadaş', 'aile', 'komşu', 'tanışma', 'sohbet', 'buluşma', 'davet', 'parti', 'kutlama', 'doğum günü', 'düğün', 'nişan', 'veda', 'hoşgeldin', 'teşekkür',
    'özür', 'ricada bulunma', 'tavsiye', 'fikir', 'paylaşım', 'dinleme', 'anlayış', 'destek', 'yardım', 'güven', 'saygı', 'nezaket', 'hal hatır', 'gülümseme', 'tokalaşma',
    'grup', 'topluluk', 'kulüp', 'etkinlik', 'konser', 'sinema', 'tiyatro', 'sergi', 'festival', 'piknik', 'kahve', 'çay', 'sohbet etmek', 'telefon', 'mesaj',
    'sosyal medya', 'profil', 'takip', 'yorum', 'beğeni', 'paylaş', 'etiket', 'story', 'canlı yayın', 'network', 'tanıdık', 'referans', 'ortak tanıdık', 'sohbet konusu', 'icebreaker',
  ],
  education: [
    'okul', 'üniversite', 'sınıf', 'ders', 'öğretmen', 'öğrenci', 'sınav', 'not', 'diploma', 'mezuniyet', 'ödev', 'proje', 'sunum', 'tez', 'araştırma',
    'kütüphane', 'kitap', 'defter', 'kalem', 'silgi', 'cetvel', 'hesap makinesi', 'bilgisayar', 'tablet', 'tahta', 'laboratuvar', 'deney', 'formül', 'matematik', 'fizik',
    'kimya', 'biyoloji', 'tarih', 'coğrafya', 'edebiyat', 'felsefe', 'psikoloji', 'sosyoloji', 'hukuk', 'ekonomi', 'mühendislik', 'tasarım', 'sanat', 'müzik', 'spor dersi',
    'online eğitim', 'kurs', 'sertifika', 'workshop', 'seminer', 'konferans', 'mentorluk', 'staj', 'burs', 'kayıt', 'kontenjan', 'bölüm', 'fakülte', 'kampüs', 'yurt',
  ],
  technology: [
    'telefon', 'bilgisayar', 'tablet', 'laptop', 'ekran', 'klavye', 'fare', 'yazıcı', 'tarayıcı', 'kamera', 'mikrofon', 'hoparlör', 'kulaklık', 'şarj', 'batarya',
    'uygulama', 'yazılım', 'donanım', 'internet', 'wifi', 'bluetooth', 'bulut', 'sunucu', 'veri', 'güvenlik', 'şifre', 'hesap', 'profil', 'güncelleme', 'indirme',
    'yükleme', 'kurulum', 'ayar', 'bildirim', 'mesaj', 'e-posta', 'takvim', 'hatırlatıcı', 'not', 'dosya', 'klasör', 'paylaşım', 'link', 'qr kod', 'yapay zeka',
    'algoritma', 'programlama', 'kod', 'debug', 'test', 'sürüm', 'platform', 'sistem', 'android', 'ios', 'windows', 'mac', 'linux', 'tarayıcı', 'arama motoru',
  ],
};

export function buildWordPoolExercises(): ContentExercise[] {
  const items: ContentExercise[] = [];

  for (const [category, baseWords] of Object.entries(WORD_BANKS) as [WordCategory, string[]][]) {
    const expanded = expandWithSuffixes(baseWords, 180);
    expanded.forEach((word, idx) => {
      const difficulty = (Math.min(4, Math.floor(idx / 45) + 1)) as 1 | 2 | 3 | 4;
      items.push(makeExercise({
        category: 'articulation',
        type: 'word',
        text: word,
        wordCategory: category,
        difficulty,
        estimatedSeconds: 6 + difficulty * 2,
        tags: ['word-pool', category],
      }));
    });
  }

  return items;
}

export function getWordBankStats() {
  return Object.fromEntries(
    Object.entries(WORD_BANKS).map(([k, v]) => [k, expandWithSuffixes(v, 180).length]),
  ) as Record<WordCategory, number>;
}

export { WORD_BANKS };
