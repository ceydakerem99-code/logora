import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { report_id, therapist_id, patient_id, child_id, report_type, period_start, period_end } = await req.json();

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch voice records for the period
    let query = supabase
      .from('voice_records')
      .select('*')
      .gte('created_at', period_start)
      .lte('created_at', period_end);

    if (child_id) {
      query = query.eq('child_id', child_id);
    } else if (patient_id) {
      query = query.eq('user_id', patient_id);
    }

    const { data: records } = await query.order('created_at');

    // Calculate statistics
    const totalExercises = records?.length || 0;
    const avgPronunciation = records?.length
      ? Math.round(records.reduce((sum, r) => sum + (r.pronunciation_score || 0), 0) / records.length)
      : 0;
    const avgFluency = records?.length
      ? Math.round(records.reduce((sum, r) => sum + (r.fluency_score || 0), 0) / records.length)
      : 0;
    const avgSpeed = records?.length
      ? Math.round(records.reduce((sum, r) => sum + (r.speed_score || 0), 0) / records.length)
      : 0;
    const overallScore = Math.round((avgPronunciation + avgFluency + avgSpeed) / 3);

    // Fetch patient/child info
    let patientName = '';
    if (child_id) {
      const { data } = await supabase.from('child_profiles').select('full_name').eq('id', child_id).single();
      patientName = data?.full_name || '';
    } else if (patient_id) {
      const { data } = await supabase.from('profiles').select('full_name').eq('id', patient_id).single();
      patientName = data?.full_name || '';
    }

    // Fetch therapist info
    const { data: therapistProfile } = await supabase.from('profiles').select('full_name').eq('id', therapist_id).single();

    // Generate HTML report
    const reportTypeLabel = report_type === 'weekly' ? 'Haftalık' : report_type === 'monthly' ? 'Aylık' : 'Özel';

    const html = `
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: 'Segoe UI', sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #1F2937; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; border-bottom: 3px solid #7C3AED; padding-bottom: 20px; }
    .logo { font-size: 28px; font-weight: bold; color: #7C3AED; }
    .meta { text-align: right; font-size: 12px; color: #6B7280; }
    .score-circle { width: 120px; height: 120px; border-radius: 50%; background: #7C3AED; color: white; display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 20px auto; }
    .score-value { font-size: 36px; font-weight: bold; }
    .score-label { font-size: 12px; opacity: 0.8; }
    .section { margin-bottom: 30px; }
    .section-title { font-size: 18px; font-weight: bold; color: #7C3AED; margin-bottom: 15px; border-left: 4px solid #7C3AED; padding-left: 12px; }
    .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; }
    .stat-card { background: #F9FAFB; border-radius: 12px; padding: 20px; text-align: center; }
    .stat-value { font-size: 24px; font-weight: bold; color: #7C3AED; }
    .stat-label { font-size: 12px; color: #6B7280; margin-top: 4px; }
    .bar { height: 8px; background: #E5E7EB; border-radius: 4px; margin-top: 8px; overflow: hidden; }
    .bar-fill { height: 100%; background: #7C3AED; border-radius: 4px; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #E5E7EB; font-size: 11px; color: #9CA3AF; text-align: center; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th { text-align: left; padding: 10px; font-size: 12px; color: #6B7280; border-bottom: 2px solid #E5E7EB; }
    td { padding: 10px; font-size: 13px; border-bottom: 1px solid #F3F4F6; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="logo">LOGORA</div>
      <div style="font-size: 14px; color: #6B7280;">TERAPİ RAPORU</div>
    </div>
    <div class="meta">
      <div><strong>Danışan:</strong> ${patientName}</div>
      <div><strong>Terapist:</strong> ${therapistProfile?.full_name || ''}</div>
      <div><strong>Tarih:</strong> ${period_start} - ${period_end}</div>
      <div><strong>Rapor Türü:</strong> ${reportTypeLabel}</div>
    </div>
  </div>

  <div class="score-circle">
    <div class="score-value">%${overallScore}</div>
    <div class="score-label">Genel Skor</div>
  </div>

  <div class="section">
    <div class="section-title">Genel İstatistikler</div>
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">${totalExercises}</div>
        <div class="stat-label">Toplam Egzersiz</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">%${avgPronunciation}</div>
        <div class="stat-label">Telaffuz Skoru</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">%${avgFluency}</div>
        <div class="stat-label">Akıcılık Skoru</div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Çalışılan Alanlar</div>
    ${['Telaffuz', 'Akıcılık', 'Hız'].map((area, i) => {
      const scores = [avgPronunciation, avgFluency, avgSpeed];
      return `
      <div style="margin-bottom: 12px;">
        <div style="display: flex; justify-content: space-between; font-size: 13px;">
          <span>${area}</span>
          <span style="font-weight: bold;">%${scores[i]}</span>
        </div>
        <div class="bar"><div class="bar-fill" style="width: ${scores[i]}%;"></div></div>
      </div>`;
    }).join('')}
  </div>

  ${records && records.length > 0 ? `
  <div class="section">
    <div class="section-title">Son Egzersiz Kayıtları</div>
    <table>
      <thead>
        <tr>
          <th>Tarih</th>
          <th>Metin</th>
          <th>Telaffuz</th>
          <th>Genel</th>
        </tr>
      </thead>
      <tbody>
        ${records.slice(0, 10).map(r => `
        <tr>
          <td>${new Date(r.created_at).toLocaleDateString('tr-TR')}</td>
          <td>${r.expected_text || r.transcript || '-'}</td>
          <td>%${r.pronunciation_score || 0}</td>
          <td>%${r.overall_score || 0}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>` : ''}

  <div class="footer">
    <p>Bu rapor Logora Konuşma Terapi Platformu tarafından otomatik oluşturulmuştur.</p>
    <p>Oluşturulma tarihi: ${new Date().toLocaleDateString('tr-TR')}</p>
  </div>
</body>
</html>`;

    // Update report with score
    if (report_id) {
      await supabase
        .from('progress_reports')
        .update({
          overall_score: overallScore,
          summary: `Toplam ${totalExercises} egzersiz. Ortalama telaffuz: %${avgPronunciation}, akıcılık: %${avgFluency}, hız: %${avgSpeed}.`,
        })
        .eq('id', report_id);
    }

    return new Response(html, {
      headers: { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
