import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

// Simple per-instance rate limiter (10 lookups / minute / IP)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (bucket && bucket.resetAt > now) {
    if (bucket.count >= 10) {
      return jsonResponse({ error: 'Too many tracking requests. Please wait 1 minute.' }, 429);
    }
    bucket.count += 1;
  } else {
    rateBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
  }

  try {
    const { orderNumber, phone } = await req.json();
    const cleanOrder = String(orderNumber ?? '').trim().toUpperCase();
    const cleanPhone = String(phone ?? '').replace(/\D/g, '');

    if (!cleanOrder || cleanPhone.length < 10) {
      return jsonResponse({ error: 'Valid order number and phone number are required.' }, 400);
    }

    const serviceClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: order } = await serviceClient
      .from('orders')
      .select('order_number, status, delivery_method, buyer_district, grand_total, created_at, sellers(shop_name_bn, shop_name_en, slug), deliveries(tracking_code, courier_name, shipped_at, delivered_at), payments(derived_status, method)')
      .eq('order_number', cleanOrder)
      .maybeSingle();

    if (!order) return jsonResponse({ error: 'Order not found or phone mismatch.' }, 404);

    // Verify phone separately without ever returning it in payload
    const { data: phoneCheck } = await serviceClient
      .from('orders')
      .select('customer_phone')
      .eq('order_number', cleanOrder)
      .single();

    const storedDigits = String(phoneCheck?.customer_phone ?? '').replace(/\D/g, '');
    if (!storedDigits.endsWith(cleanPhone.slice(-10))) {
      return jsonResponse({ error: 'Order not found or phone mismatch.' }, 404);
    }

    // Minimal non-PII response only
    return jsonResponse({
      orderNumber: order.order_number,
      status: order.status,
      deliveryMethod: order.delivery_method,
      district: order.buyer_district,
      grandTotal: order.grand_total,
      createdAt: order.created_at,
      shop: order.sellers,
      delivery: order.deliveries,
      payment: order.payments,
    });
  } catch (err) {
    return jsonResponse({ error: (err as Error).message }, 500);
  }
});
