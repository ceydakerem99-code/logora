import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';
import {
  analyzeSpeech,
  analyzeNoSpeech,
  serializeAnalysisForStorage,
} from '../_shared/speech/pipeline.ts';
import { getLanguagePack } from '../_shared/speech/languages/index.ts';
import { PERFORMANCE_DISCLAIMER } from '../_shared/speech/constants.ts';
import type { WhisperVerboseResult } from '../_shared/speech/types.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const formData = await req.formData();
    const audioFile = formData.get('audio') as File;
    const expectedText = (formData.get('expected_text') as string) ?? '';
    const exerciseId = formData.get('exercise_id') as string | null;
    const userId = formData.get('user_id') as string | null;
    const childId = formData.get('child_id') as string | null;
    const language = (formData.get('language') as string) ?? 'tr';
    const exerciseType = formData.get('exercise_type') as string | null;
    const attemptNumber = parseInt(String(formData.get('attempt_number') ?? '1'), 10);
    const sessionId = formData.get('session_id') as string | null;
    const persist = formData.get('persist') !== 'false';

    if (!audioFile) {
      return jsonResponse({ error: 'Audio file required' }, 400);
    }

    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiApiKey) {
      return jsonResponse({ error: 'OpenAI API key not configured' }, 500);
    }

    const pack = getLanguagePack(language);
    const whisperResult = await transcribeWithWhisper(audioFile, openaiApiKey, pack.whisperLanguage);

    const analysis = whisperResult.text?.trim()
      ? analyzeSpeech(expectedText, whisperResult, { language })
      : analyzeNoSpeech(expectedText, pack.feedback.noSpeech, pack);

    const serialized = serializeAnalysisForStorage(analysis);

    let voiceRecord = null;
    if (persist && userId) {
      const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
      const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
      const supabase = createClient(supabaseUrl, supabaseKey);

      const audioBuffer = await audioFile.arrayBuffer();
      const fileName = `${userId}/${Date.now()}.m4a`;
      await supabase.storage.from('voice-recordings').upload(fileName, audioBuffer, {
        contentType: audioFile.type || 'audio/m4a',
      });

      const { data: { publicUrl } } = supabase.storage.from('voice-recordings').getPublicUrl(fileName);

      const { data, error: insertError } = await supabase
        .from('voice_records')
        .insert({
          user_id: userId,
          child_id: childId || null,
          exercise_id: exerciseId || null,
          audio_url: publicUrl,
          duration_seconds: whisperResult.duration ?? null,
          transcript: analysis.transcript,
          expected_text: expectedText,
          exercise_type: exerciseType,
          attempt_number: attemptNumber,
          session_id: sessionId,
          ...serialized,
        })
        .select()
        .single();

      if (insertError) console.error('Insert error:', insertError);
      voiceRecord = data;

      await supabase.from('speech_analysis_logs').insert({
        voice_record_id: data?.id ?? null,
        user_id: userId,
        child_id: childId || null,
        action: 'analyze',
        engine_version: analysis.version,
        language: analysis.language,
      }).catch(() => {});
    }

    return jsonResponse({
      transcript: analysis.transcript,
      pronunciation_score: analysis.pronunciationScore,
      fluency_score: analysis.fluencyScore,
      rhythm_score: analysis.rhythmScore,
      speed_score: analysis.speedScore,
      pause_score: analysis.pauseScore,
      overall_score: analysis.overallScore,
      phoneme_analysis: analysis.phonemeAnalysis,
      word_scores: analysis.wordScores,
      fluency_metrics: analysis.fluencyMetrics,
      speed_metrics: analysis.speedMetrics,
      pause_metrics: analysis.pauseMetrics,
      rhythm_metrics: analysis.rhythmMetrics,
      phoneme_errors: analysis.phonemeErrors,
      feedback: analysis.feedback,
      audience_feedback: analysis.audienceFeedback,
      disclaimer: PERFORMANCE_DISCLAIMER,
      whisper_result: whisperResult,
      voice_record: voiceRecord,
      analysis_version: analysis.version,
    });
  } catch (error) {
    console.error('Speech analysis error:', error);
    return jsonResponse({ error: (error as Error).message }, 500);
  }
});

async function transcribeWithWhisper(
  audioFile: File,
  apiKey: string,
  language: string,
): Promise<WhisperVerboseResult> {
  const whisperForm = new FormData();
  whisperForm.append('file', audioFile, audioFile.name || 'audio.m4a');
  whisperForm.append('model', 'whisper-1');
  whisperForm.append('language', language);
  whisperForm.append('response_format', 'verbose_json');
  whisperForm.append('timestamp_granularities[]', 'word');
  whisperForm.append('timestamp_granularities[]', 'segment');

  const whisperResponse = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: whisperForm,
  });

  if (!whisperResponse.ok) {
    const errorText = await whisperResponse.text();
    throw new Error(`Whisper API error: ${errorText}`);
  }

  const result = await whisperResponse.json();
  return {
    text: result.text ?? '',
    language: result.language ?? language,
    duration: result.duration ?? 0,
    segments: result.segments,
    words: result.words,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
