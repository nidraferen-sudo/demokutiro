import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return jsonResponse({ error: 'Missing Authorization header' }, 401);

  try {
    const payload = await req.json();
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: userData, error: authErr } = await supabase.auth.getUser();
    if (authErr || !userData.user) return jsonResponse({ error: 'Invalid session' }, 401);

    const { data, error } = await supabase.rpc('place_shop_order', {
      p_seller_id: payload.sellerId,
      p_items: payload.items,
      p_delivery_method: payload.deliveryMethod,
      p_buyer_district: payload.buyerDistrict,
      p_customer_name: payload.customerName,
      p_customer_phone: payload.customerPhone,
      p_customer_address: payload.customerAddress,
      p_payment_method: payload.paymentMethod,
      p_trx_id: payload.trxId ?? null,
      p_referral_code: payload.referralCode ?? null,
      p_idempotency_key: payload.idempotencyKey ?? null,
    });

    if (error) return jsonResponse({ error: error.message }, 400);
    return jsonResponse(data, 200);
  } catch (err) {
    return jsonResponse({ error: (err as Error).message }, 500);
  }
});
