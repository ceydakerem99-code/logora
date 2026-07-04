'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, Plus, Filter, BookOpen, Mic, Wind, Music } from 'lucide-react';

const EXERCISE_TYPE_ICONS: Record<string, any> = {
  letter_repetition: Mic,
  syllable_repetition: Mic,
  word_repetition: Mic,
  sentence_repetition: Mic,
  story_reading: BookOpen,
  breathing: Wind,
  pacing: Music,
  rhythm_speaking: Music,
  naming: BookOpen,
  matching: BookOpen,
  word_finding: BookOpen,
  sentence_completion: BookOpen,
};

const EXERCISE_TYPE_LABELS: Record<string, string> = {
  letter_repetition: 'Harf Tekrarı',
  syllable_repetition: 'Hece Tekrarı',
  word_repetition: 'Kelime Tekrarı',
  sentence_repetition: 'Cümle Tekrarı',
  story_reading: 'Hikaye Okuma',
  breathing: 'Nefes Egzersizi',
  pacing: 'Tempo Çalışması',
  rhythm_speaking: 'Ritimli Konuşma',
  naming: 'İsimlendirme',
  matching: 'Eşleştirme',
  word_finding: 'Kelime Bulma',
  sentence_completion: 'Cümle Tamamlama',
};

const DIFFICULTY_COLORS = [
  'bg-green-100 text-green-700',
  'bg-green-100 text-green-700',
  'bg-yellow-100 text-yellow-700',
  'bg-orange-100 text-orange-700',
  'bg-red-100 text-red-700',
];

interface ExerciseItem {
  id: string;
  title: string;
  description: string | null;
  type: string;
  difficulty: number;
  disorder_name: string;
}

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newExercise, setNewExercise] = useState({
    title: '',
    description: '',
    exercise_type: 'word_repetition',
    content: '',
    difficulty: 1,
  });

  useEffect(() => {
    fetchExercises();
  }, []);

  const fetchExercises = async () => {
    const { data } = await supabase
      .from('exercises')
      .select('*, disorders(name, display_name)')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (data) {
      setExercises(
        data.map((e: any) => ({
          id: e.id,
          title: e.title,
          description: e.description,
          type: e.type,
          difficulty: e.difficulty,
          disorder_name: e.disorders?.display_name || '',
        }))
      );
    }
  };

  const handleCreateExercise = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    await supabase.from('custom_exercises').insert({
      therapist_id: session.user.id,
      title: newExercise.title,
      description: newExercise.description,
      exercise_type: newExercise.exercise_type,
      content: JSON.parse(newExercise.content || '{}'),
      difficulty: newExercise.difficulty,
    });

    setShowCreateModal(false);
    setNewExercise({ title: '', description: '', exercise_type: 'word_repetition', content: '', difficulty: 1 });
  };

  const filtered = exercises.filter(e => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'all' || e.type === filterType;
    return matchSearch && matchType;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3 flex-1 max-w-lg">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Egzersiz ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="input w-48"
          >
            <option value="all">Tüm Türler</option>
            {Object.entries(EXERCISE_TYPE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center gap-2 ml-4">
          <Plus size={18} />
          Özel Egzersiz Oluştur
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(exercise => {
          const Icon = EXERCISE_TYPE_ICONS[exercise.type] || BookOpen;
          return (
            <div key={exercise.id} className="card hover:shadow-md transition-shadow cursor-pointer group">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                  <Icon size={18} className="text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 group-hover:text-primary transition-colors">
                    {exercise.title}
                  </h4>
                  <p className="text-xs text-gray-400">{exercise.disorder_name}</p>
                </div>
              </div>
              {exercise.description && (
                <p className="text-sm text-gray-500 mb-3 line-clamp-2">{exercise.description}</p>
              )}
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
                  {EXERCISE_TYPE_LABELS[exercise.type] || exercise.type}
                </span>
                <span className={`text-xs px-2 py-1 rounded-lg font-medium ${DIFFICULTY_COLORS[exercise.difficulty - 1]}`}>
                  Seviye {exercise.difficulty}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
          <p>Egzersiz bulunamadı.</p>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setShowCreateModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Özel Egzersiz Oluştur</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Başlık</label>
                <input value={newExercise.title} onChange={e => setNewExercise({...newExercise, title: e.target.value})} className="input" placeholder="Egzersiz başlığı" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Açıklama</label>
                <textarea value={newExercise.description} onChange={e => setNewExercise({...newExercise, description: e.target.value})} className="input h-20 resize-none" placeholder="Kısa açıklama" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tür</label>
                <select value={newExercise.exercise_type} onChange={e => setNewExercise({...newExercise, exercise_type: e.target.value})} className="input">
                  {Object.entries(EXERCISE_TYPE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Zorluk (1-5)</label>
                <input type="number" min="1" max="5" value={newExercise.difficulty} onChange={e => setNewExercise({...newExercise, difficulty: parseInt(e.target.value) || 1})} className="input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">İçerik (JSON)</label>
                <textarea value={newExercise.content} onChange={e => setNewExercise({...newExercise, content: e.target.value})} className="input h-24 resize-none font-mono text-sm" placeholder='{"words": ["kelime1", "kelime2"]}' />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowCreateModal(false)} className="btn-secondary flex-1">İptal</button>
              <button onClick={handleCreateExercise} className="btn-primary flex-1">Oluştur</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
