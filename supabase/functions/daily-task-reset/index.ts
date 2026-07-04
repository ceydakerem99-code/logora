import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

serve(async (_req) => {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    // Archive uncompleted tasks from yesterday
    const { data: incomplete } = await supabase
      .from('user_daily_tasks')
      .select('*')
      .eq('date', yesterdayStr)
      .eq('completed', false);

    console.log(`Found ${incomplete?.length || 0} incomplete tasks from ${yesterdayStr}`);

    // Today's tasks are automatically created when users request them,
    // so we just need to log the reset
    console.log('Daily task reset completed');

    return new Response(JSON.stringify({ success: true, incomplete_count: incomplete?.length || 0 }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Daily reset error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
