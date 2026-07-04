import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, stripe-signature',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const stripeSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const body = await req.text();
    const event = JSON.parse(body);

    // In production: verify stripe-signature with stripeSecret
    const type = event.type as string;
    const data = event.data?.object ?? {};

    if (type === 'checkout.session.completed' || type === 'customer.subscription.created') {
      const userId = data.metadata?.user_id;
      const tier = data.metadata?.tier ?? 'adult_premium';
      const billingPeriod = data.metadata?.billing_period ?? 'monthly';
      const customerId = data.customer;
      const subscriptionId = data.subscription ?? data.id;

      if (userId) {
        const { data: plan } = await supabase
          .from('subscription_plans')
          .select('*')
          .eq('tier', tier)
          .single();

        const periodEnd = new Date();
        periodEnd.setMonth(periodEnd.getMonth() + (billingPeriod === 'yearly' ? 12 : 1));

        await supabase.from('subscriptions').upsert({
          user_id: userId,
          tier,
          status: 'active',
          billing_period: billingPeriod,
          provider: 'stripe',
          provider_customer_id: customerId,
          provider_subscription_id: subscriptionId,
          price_monthly: plan?.price_monthly ?? null,
          price_yearly: plan?.price_yearly ?? null,
          currency: plan?.currency ?? 'TRY',
          current_period_start: new Date().toISOString(),
          current_period_end: periodEnd.toISOString(),
          cancel_at_period_end: false,
        }, { onConflict: 'provider_subscription_id' });

        await supabase.from('subscription_events').insert({
          user_id: userId,
          event_type: 'subscription_created',
          provider: 'stripe',
          provider_event_id: event.id,
          payload: { tier, billing_period: billingPeriod },
        });
      }
    }

    if (type === 'customer.subscription.updated') {
      const subscriptionId = data.id;
      const status = data.cancel_at_period_end ? 'cancelled' : 'active';
      await supabase
        .from('subscriptions')
        .update({
          status: data.status === 'active' ? 'active' : status,
          cancel_at_period_end: data.cancel_at_period_end ?? false,
          current_period_end: data.current_period_end
            ? new Date(data.current_period_end * 1000).toISOString()
            : null,
        })
        .eq('provider_subscription_id', subscriptionId);

      await supabase.from('subscription_events').insert({
        event_type: 'subscription_updated',
        provider: 'stripe',
        provider_event_id: event.id,
        payload: data,
      });
    }

    if (type === 'customer.subscription.deleted') {
      await supabase
        .from('subscriptions')
        .update({ status: 'expired', cancelled_at: new Date().toISOString() })
        .eq('provider_subscription_id', data.id);

      await supabase.from('subscription_events').insert({
        event_type: 'subscription_cancelled',
        provider: 'stripe',
        provider_event_id: event.id,
        payload: data,
      });
    }

    if (type === 'invoice.payment_succeeded' && data.billing_reason === 'subscription_cycle') {
      await supabase.from('subscription_events').insert({
        event_type: 'payment_succeeded',
        provider: 'stripe',
        provider_event_id: event.id,
        payload: { amount: data.amount_paid },
      });
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Stripe webhook error:', err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
