'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { FileText, Download, Plus, Calendar, TrendingUp } from 'lucide-react';

interface Report {
  id: string;
  report_type: string;
  overall_score: number | null;
  summary: string | null;
  notes: string | null;
  period_start: string | null;
  period_end: string | null;
  created_at: string;
  patient_name?: string;
}

const REPORT_TYPE_LABELS: Record<string, string> = {
  weekly: 'Haftalık Rapor',
  monthly: 'Aylık Rapor',
  custom: 'Özel Rapor',
};

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newReport, setNewReport] = useState({
    report_type: 'weekly',
    notes: '',
    overall_score: 0,
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const { data } = await supabase
      .from('progress_reports')
      .select('*')
      .eq('therapist_id', session.user.id)
      .order('created_at', { ascending: false });

    if (data) setReports(data as Report[]);
    setIsLoading(false);
  };

  const handleCreateReport = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - (newReport.report_type === 'weekly' ? 7 : 30));

    await supabase.from('progress_reports').insert({
      therapist_id: session.user.id,
      report_type: newReport.report_type,
      overall_score: newReport.overall_score,
      notes: newReport.notes,
      period_start: weekAgo.toISOString().split('T')[0],
      period_end: today.toISOString().split('T')[0],
    });

    setShowCreateModal(false);
    setNewReport({ report_type: 'weekly', notes: '', overall_score: 0 });
    fetchReports();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-gray-500">Danışanlarınız için oluşturulan terapı raporları</p>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          Rapor Oluştur
        </button>
      </div>

      <div className="grid gap-4">
        {reports.map(report => (
          <div key={report.id} className="card flex items-center gap-6">
            <div className="w-14 h-14 rounded-xl bg-primary-50 flex items-center justify-center">
              <FileText size={24} className="text-primary" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900">
                {REPORT_TYPE_LABELS[report.report_type] || 'Rapor'}
              </h4>
              <div className="flex items-center gap-4 mt-1">
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Calendar size={12} />
                  {report.period_start && report.period_end
                    ? `${new Date(report.period_start).toLocaleDateString('tr-TR')} - ${new Date(report.period_end).toLocaleDateString('tr-TR')}`
                    : new Date(report.created_at).toLocaleDateString('tr-TR')}
                </span>
                {report.overall_score && (
                  <span className="text-xs font-medium text-green-600 flex items-center gap-1">
                    <TrendingUp size={12} />
                    %{report.overall_score}
                  </span>
                )}
              </div>
              {report.notes && (
                <p className="text-sm text-gray-500 mt-2 line-clamp-2">{report.notes}</p>
              )}
            </div>
            <button className="p-2 text-gray-400 hover:text-primary hover:bg-primary-50 rounded-lg transition-colors">
              <Download size={18} />
            </button>
          </div>
        ))}

        {reports.length === 0 && !isLoading && (
          <div className="text-center py-20 text-gray-400">
            <FileText size={48} className="mx-auto mb-4 opacity-30" />
            <p>Henüz rapor oluşturulmamış.</p>
          </div>
        )}
      </div>

      {/* Create Report Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setShowCreateModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Yeni Rapor Oluştur</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Rapor Türü</label>
                <select
                  value={newReport.report_type}
                  onChange={(e) => setNewReport({ ...newReport, report_type: e.target.value })}
                  className="input"
                >
                  <option value="weekly">Haftalık Rapor</option>
                  <option value="monthly">Aylık Rapor</option>
                  <option value="custom">Özel Rapor</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Genel Skor (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={newReport.overall_score}
                  onChange={(e) => setNewReport({ ...newReport, overall_score: parseInt(e.target.value) || 0 })}
                  className="input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Notlar</label>
                <textarea
                  value={newReport.notes}
                  onChange={(e) => setNewReport({ ...newReport, notes: e.target.value })}
                  className="input h-32 resize-none"
                  placeholder="Terapi notlarınızı yazın..."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowCreateModal(false)} className="btn-secondary flex-1">İptal</button>
              <button onClick={handleCreateReport} className="btn-primary flex-1">Oluştur</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
