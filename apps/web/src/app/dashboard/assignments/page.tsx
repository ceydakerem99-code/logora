'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { ClipboardList, Plus, Check, Clock, User } from 'lucide-react';

interface Assignment {
  id: string;
  exercise_title: string;
  patient_name: string;
  due_date: string | null;
  completed: boolean;
  assigned_at: string;
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const { data } = await supabase
      .from('exercise_assignments')
      .select(`
        *,
        exercises(title),
        profiles!exercise_assignments_patient_id_fkey(full_name)
      `)
      .eq('therapist_id', session.user.id)
      .order('assigned_at', { ascending: false });

    if (data) {
      setAssignments(
        data.map((a: any) => ({
          id: a.id,
          exercise_title: a.exercises?.title || 'Egzersiz',
          patient_name: a.profiles?.full_name || 'Danışan',
          due_date: a.due_date,
          completed: a.completed,
          assigned_at: a.assigned_at,
        }))
      );
    }
    setIsLoading(false);
  };

  const filteredAssignments = assignments.filter(a => {
    if (filter === 'pending') return !a.completed;
    if (filter === 'completed') return a.completed;
    return true;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2">
          {(['all', 'pending', 'completed'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === f ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f === 'all' ? 'Tümü' : f === 'pending' ? 'Bekleyen' : 'Tamamlanan'}
            </button>
          ))}
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          Egzersiz Ata
        </button>
      </div>

      <div className="space-y-3">
        {filteredAssignments.map(assignment => (
          <div key={assignment.id} className="card flex items-center gap-4">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              assignment.completed ? 'bg-green-100' : 'bg-yellow-100'
            }`}>
              {assignment.completed ? (
                <Check size={18} className="text-green-600" />
              ) : (
                <Clock size={18} className="text-yellow-600" />
              )}
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">{assignment.exercise_title}</h4>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <User size={12} />
                  {assignment.patient_name}
                </span>
                {assignment.due_date && (
                  <span className="text-xs text-gray-400">
                    Son: {new Date(assignment.due_date).toLocaleDateString('tr-TR')}
                  </span>
                )}
              </div>
            </div>
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
              assignment.completed
                ? 'bg-green-50 text-green-600'
                : 'bg-yellow-50 text-yellow-600'
            }`}>
              {assignment.completed ? 'Tamamlandı' : 'Bekliyor'}
            </span>
          </div>
        ))}

        {filteredAssignments.length === 0 && !isLoading && (
          <div className="text-center py-20 text-gray-400">
            <ClipboardList size={48} className="mx-auto mb-4 opacity-30" />
            <p>Atanmış egzersiz bulunamadı.</p>
          </div>
        )}
      </div>
    </div>
  );
}
