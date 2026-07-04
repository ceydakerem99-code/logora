import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ChatRequest {
  scenario_id: string;
  difficulty: string;
  system_prompt: string;
  difficulty_prompt: string;
  ai_role: string;
  turns: { role: string; text: string }[];
  user_transcript: string;
  weak_phonemes?: string[];
  goals?: string[];
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as ChatRequest;
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiApiKey) {
      return jsonResponse({ error: 'OpenAI API key not configured' }, 500);
    }

    const personalization = [
      body.weak_phonemes?.length ? `Kullanıcının zayıf fonemleri: ${body.weak_phonemes.join(', ')}` : '',
      body.goals?.length ? `Kullanıcı hedefleri: ${body.goals.join(', ')}` : '',
    ].filter(Boolean).join('\n');

    const systemContent = [
      body.system_prompt,
      body.difficulty_prompt,
      `Karakter: ${body.ai_role}`,
      personalization,
      'Yanıtın yalnızca karakterin konuşması olsun, meta açıklama ekleme.',
    ].filter(Boolean).join('\n\n');

    const messages = [
      { role: 'system', content: systemContent },
      ...body.turns.slice(-12).map((t) => ({
        role: t.role === 'ai' ? 'assistant' : 'user',
        content: t.text,
      })),
    ];

    if (body.user_transcript?.trim()) {
      const last = messages[messages.length - 1];
      if (!last || last.role !== 'user' || last.content !== body.user_transcript.trim()) {
        messages.push({ role: 'user', content: body.user_transcript.trim() });
      }
    }

    const model = Deno.env.get('OPENAI_CHAT_MODEL') ?? 'gpt-4o-mini';
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: body.difficulty === 'expert' ? 0.85 : 0.7,
        max_tokens: 180,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`OpenAI chat error: ${err}`);
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content?.trim() ?? '';

    return jsonResponse({ reply, model });
  } catch (error) {
    console.error('Simulation chat error:', error);
    return jsonResponse({ error: (error as Error).message }, 500);
  }
});

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
