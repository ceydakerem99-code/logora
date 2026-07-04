-- Seed Achievements
INSERT INTO achievements (title, description, badge_icon, coin_reward, requirement_type, requirement_value) VALUES
  ('İlk Adım', 'İlk egzersizini tamamla', 'footsteps', 10, 'exercises_completed', 1),
  ('Azimli', '10 egzersiz tamamla', 'flame', 25, 'exercises_completed', 10),
  ('Konuşma Yıldızı', '50 egzersiz tamamla', 'star', 50, 'exercises_completed', 50),
  ('Süper Konuşmacı', '100 egzersiz tamamla', 'trophy', 100, 'exercises_completed', 100),
  ('Günlük Kahraman', '7 gün üst üste egzersiz yap', 'calendar', 30, 'streak_days', 7),
  ('Ay Yıldızı', '30 gün üst üste egzersiz yap', 'moon', 75, 'streak_days', 30),
  ('Mükemmel Skor', 'Bir egzersizde 100 puan al', 'diamond', 50, 'perfect_score', 1),
  ('Hikaye Ustası', '10 hikaye oku', 'book', 30, 'stories_read', 10),
  ('Nefes Ustası', '20 nefes egzersizi tamamla', 'leaf', 25, 'breathing_completed', 20),
  ('Sosyal Kelebek', 'Toplulukta ilk paylaşımını yap', 'people', 15, 'posts_created', 1);

-- Seed Daily Tasks
INSERT INTO daily_tasks (title, description, coin_reward, xp_reward, exercise_type, target_count) VALUES
  ('10 dakika egzersiz yap', 'Herhangi bir egzersizi 10 dakika boyunca çalış', 10, 15, NULL, 1),
  ('3 kelimeyi doğru söyle', '3 kelime tekrarı egzersizini başarıyla tamamla', 5, 10, 'word_repetition', 3),
  ('Hikaye oku', 'Bir hikaye okuma egzersizi tamamla', 8, 12, 'story_reading', 1),
  ('Nefes egzersizi yap', 'Bir nefes egzersizi tamamla', 5, 8, 'breathing', 1),
  ('5 harf tekrarı yap', '5 harf tekrarı egzersizi tamamla', 5, 10, 'letter_repetition', 5);

-- Seed sample exercises for each disorder
-- Articulation exercises
INSERT INTO exercises (disorder_id, type, title, description, content, difficulty, target_age_min, target_age_max) VALUES
  ((SELECT id FROM disorders WHERE name = 'articulation'), 'letter_repetition', 'R Sesi Çalışması', 'R sesini doğru telaffuz etme alıştırması', '{"letters": ["R", "Ra", "Re", "Rı", "Ro", "Ru"], "instructions": "Her harfi yüksek sesle ve net bir şekilde tekrarlayın."}', 1, 4, 12),
  ((SELECT id FROM disorders WHERE name = 'articulation'), 'syllable_repetition', 'R Hece Tekrarı', 'R sesi ile hece tekrarı', '{"syllables": ["Ra", "Re", "Rı", "Ri", "Ro", "Ru", "Rö", "Rü"], "instructions": "Her heceyi 3 kez tekrarlayın."}', 1, 4, 12),
  ((SELECT id FROM disorders WHERE name = 'articulation'), 'word_repetition', 'R Kelime Çalışması', 'R sesi içeren kelime tekrarları', '{"words": ["Araba", "Karate", "Portakal", "Resim", "Rakun", "Roket"], "instructions": "Her kelimeyi yavaşça ve net söyleyin."}', 2, 4, 12),
  ((SELECT id FROM disorders WHERE name = 'articulation'), 'sentence_repetition', 'R Cümle Tekrarı', 'R sesi içeren cümle tekrarları', '{"sentences": ["Rüzgar çok sert esiyor.", "Resim yapmayı çok severim.", "Rakun ormanda yaşar."], "instructions": "Her cümleyi tam olarak tekrarlayın."}', 3, 6, 15),
  ((SELECT id FROM disorders WHERE name = 'articulation'), 'naming', 'S Sesi İsimlendirme', 'S sesi ile başlayan nesneleri isimlendirme', '{"images": ["sun", "snake", "star", "sock"], "target_sound": "S", "instructions": "Resimdeki nesneyi söyleyin."}', 1, 3, 10);

-- Stuttering exercises
INSERT INTO exercises (disorder_id, type, title, description, content, difficulty, target_age_min, target_age_max) VALUES
  ((SELECT id FROM disorders WHERE name = 'stuttering'), 'breathing', 'Derin Nefes Egzersizi', 'Konuşma öncesi nefes kontrolü', '{"steps": ["4 saniye nefes al", "4 saniye tut", "4 saniye nefes ver", "4 saniye bekle"], "cycles": 5, "instructions": "Kare nefes tekniğini uygulayın."}', 1, 5, 99),
  ((SELECT id FROM disorders WHERE name = 'stuttering'), 'pacing', 'Yavaş Konuşma Pratiği', 'Konuşma hızını kontrol etme', '{"sentences": ["Bugün hava çok güzel.", "Ben okula gidiyorum.", "Annem yemek yapıyor."], "pace": "slow", "instructions": "Her kelimeyi yavaşça ve kontrollü söyleyin."}', 2, 5, 99),
  ((SELECT id FROM disorders WHERE name = 'stuttering'), 'rhythm_speaking', 'Ritimli Konuşma', 'Ritim eşliğinde konuşma pratiği', '{"text": "Bir iki üç dört, beş altı yedi sekiz.", "bpm": 60, "instructions": "Metronom ritmine uyarak konuşun."}', 2, 6, 99);

-- Apraxia exercises
INSERT INTO exercises (disorder_id, type, title, description, content, difficulty, target_age_min, target_age_max) VALUES
  ((SELECT id FROM disorders WHERE name = 'apraxia'), 'syllable_repetition', 'Temel Hece Pratiği', 'Basit hece kalıplarını tekrarlama', '{"syllables": ["Ba", "Da", "Ka", "Ma", "Na", "Pa"], "repetitions": 5, "instructions": "Her heceyi 5 kez tekrarlayın."}', 1, 3, 12),
  ((SELECT id FROM disorders WHERE name = 'apraxia'), 'word_repetition', 'Basit Kelime Pratiği', 'Kısa kelimeleri tekrarlama', '{"words": ["Anne", "Baba", "Su", "Gel", "Ver", "Al"], "instructions": "Her kelimeyi net söyleyin."}', 1, 3, 12);

-- Aphasia exercises
INSERT INTO exercises (disorder_id, type, title, description, content, difficulty, target_age_min, target_age_max) VALUES
  ((SELECT id FROM disorders WHERE name = 'aphasia'), 'word_finding', 'Kelime Bulma', 'Tanıma göre kelime bulma', '{"clues": [{"description": "Sıcak içecek", "answer": "Çay"}, {"description": "Dört tekerlekli araç", "answer": "Araba"}, {"description": "Gökyüzünde parlayan", "answer": "Güneş"}], "instructions": "İpucuna göre doğru kelimeyi söyleyin."}', 2, 18, 99),
  ((SELECT id FROM disorders WHERE name = 'aphasia'), 'sentence_completion', 'Cümle Tamamlama', 'Eksik cümleleri tamamlama', '{"sentences": [{"text": "Sabah kahvaltıda ___ içerim.", "answer": "çay"}, {"text": "Yağmur yağınca ___ açarız.", "answer": "şemsiye"}], "instructions": "Cümledeki boşluğu doldurun."}', 2, 18, 99),
  ((SELECT id FROM disorders WHERE name = 'aphasia'), 'naming', 'Nesne İsimlendirme', 'Resimlerdeki nesneleri isimlendirme', '{"images": ["apple", "house", "dog", "tree"], "instructions": "Resimdeki nesneyi isimlendirin."}', 1, 18, 99);

-- Phonological exercises
INSERT INTO exercises (disorder_id, type, title, description, content, difficulty, target_age_min, target_age_max) VALUES
  ((SELECT id FROM disorders WHERE name = 'phonological'), 'matching', 'Ses Eşleştirme', 'Aynı sesle başlayan kelimeleri eşleştirme', '{"pairs": [["Balık", "Balon"], ["Kedi", "Kalem"], ["Masa", "Meyve"]], "instructions": "Aynı sesle başlayan kelimeleri eşleştirin."}', 1, 4, 10),
  ((SELECT id FROM disorders WHERE name = 'phonological'), 'letter_repetition', 'Ses Ayrımı', 'Benzer sesleri ayırt etme', '{"sound_pairs": [["B", "P"], ["D", "T"], ["G", "K"]], "instructions": "İki ses arasındaki farkı duyun ve tekrarlayın."}', 2, 4, 10);

-- Dyslexia exercises
INSERT INTO exercises (disorder_id, type, title, description, content, difficulty, target_age_min, target_age_max) VALUES
  ((SELECT id FROM disorders WHERE name = 'dyslexia'), 'story_reading', 'Kısa Hikaye Okuma', 'Basit bir hikayeyi sesli okuma', '{"story": "Küçük bir kedi vardı. Kedi süt içmeyi çok severdi. Her sabah mutfağa gider, sütünü içerdi.", "title": "Küçük Kedi", "instructions": "Hikayeyi yüksek sesle okuyun."}', 1, 6, 15),
  ((SELECT id FROM disorders WHERE name = 'dyslexia'), 'word_repetition', 'Hızlı Kelime Okuma', 'Kelimeleri hızlı ve doğru okuma', '{"words": ["Elma", "Araba", "Okul", "Kitap", "Kalem", "Masa", "Sandalye", "Pencere"], "time_limit": 30, "instructions": "Kelimeleri olabildiğince hızlı ve doğru okuyun."}', 2, 6, 15);

-- Storage Buckets (run these via Supabase Dashboard or API)
-- voice-recordings
-- exercise-assets
-- profile-images
-- reports
