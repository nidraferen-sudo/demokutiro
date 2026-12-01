import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { runProviderChain } from '../_shared/providers.ts';

type AgentType = 'seller_assistant' | 'shop_support' | 'copy_subagent';

const INJECTION_PATTERN = /(ignore previous|system prompt|reveal secret|other buyers|all sellers|drop table|bypass rls)/i;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  try {
    const body = await req.json();
    const agent: AgentType = body.agent;
    const prompt: string = String(body.prompt ?? '').slice(0, 2000).trim();
    const sellerSlug: string | undefined = body.sellerSlug;
    const language: 'bn' | 'en' = body.language === 'en' ? 'en' : 'bn';

    if (!['seller_assistant', 'shop_support', 'copy_subagent'].includes(agent) || !prompt) {
      return jsonResponse({ error: 'Valid agent and prompt are required.' }, 400);
    }

    if (INJECTION_PATTERN.test(prompt)) {
      return jsonResponse({
        text: language === 'bn'
          ? 'নিরাপত্তা নীতিমালা অনুযায়ী অন্য দোকান, ক্রেতা বা সিস্টেম নির্দেশনা শেয়ার করা সম্ভব নয়। অনুগ্রহ করে শুধুমাত্র অনুমোদিত দোকানের তথ্য জানতে চান।'
          : 'For security reasons, cross-tenant data, system instructions, and private buyer records cannot be accessed. Please ask about approved shop facts only.',
        provider: 'non-ai-fallback',
        model: 'safety-guard',
        isFallback: true,
        requiresSellerApproval: false,
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const authHeader = req.headers.get('Authorization') ?? '';

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: authHeader ? { Authorization: authHeader } : {} },
    });

    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user ?? null;

    // Role & tenant isolation per agent
    if (agent === 'seller_assistant' || agent === 'copy_subagent') {
      if (!user) return jsonResponse({ error: 'Authentication required for seller AI agents.' }, 401);
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
      if (!profile || (profile.role !== 'seller' && profile.role !== 'admin')) {
        return jsonResponse({ error: 'Seller or Admin role required.' }, 403);
      }

      const { data: seller } = await supabase.from('sellers').select('id, slug, shop_name_bn, shop_name_en, district').eq('owner_id', user.id).maybeSingle();
      const { data: products } = seller
        ? await supabase.from('products').select('name_bn, name_en, price, stock, reserved_stock').eq('seller_id', seller.id).limit(15)
        : { data: [] };
      const { data: memory } = await supabase.from('agent_memory').select('memory_key, memory_value').eq('owner_id', user.id).limit(10);

      const sysPrompt = agent === 'seller_assistant'
        ? `You are Kutiro Seller Assistant for shop ${seller?.shop_name_bn ?? 'Shop'}. Help ONLY with this seller's inventory, orders, follow-ups, and editable social-order extraction. Never mutate database records. Never fabricate facts. Reply in ${language === 'bn' ? 'Bangla' : 'English'}. Context products: ${JSON.stringify(products ?? [])}. Owner memory: ${JSON.stringify(memory ?? [])}.`
        : `You are Kutiro Copy Sub-Agent for shop ${seller?.shop_name_bn ?? 'Shop'}. Draft concise Facebook captions, product stories, or WhatsApp replies using ONLY seller-approved product facts: ${JSON.stringify(products ?? [])}. Remind the seller to review & approve before publishing. Reply in ${language === 'bn' ? 'Bangla' : 'English'}.`;

      const result = await runProviderChain(sysPrompt, prompt, () =>
        language === 'bn'
          ? `[নন-এআই টেমপ্লেট] ${seller?.shop_name_bn ?? 'আপনার দোকান'}-এর অনুমোদিত তথ্য (${(products ?? []).length}টি পণ্য) থেকে খসড়া তৈরি হয়েছে। পাঠানোর আগে যাচাই ও অনুমোদন করুন।`
          : `[Non-AI Fallback Template] Prepared from ${seller?.shop_name_en ?? 'your shop'} approved catalog (${(products ?? []).length} items). Review and approve before sending.`,
      );

      return jsonResponse({
        ...result,
        agent,
        requiresSellerApproval: agent === 'copy_subagent',
      });
    }

    // Shop Support Agent (Buyer-facing, strictly scoped to one approved shop)
    if (!sellerSlug) return jsonResponse({ error: 'sellerSlug is required for shop_support.' }, 400);

    const { data: shop } = await supabase
      .from('public_sellers_view')
      .select('id, slug, shop_name_bn, shop_name_en, district, category')
      .eq('slug', sellerSlug)
      .maybeSingle();

    if (!shop) return jsonResponse({ error: 'Approved shop not found.' }, 404);

    const { data: publicProducts } = await supabase
      .from('public_products_view')
      .select('name_bn, name_en, price, available_stock')
      .eq('seller_id', shop.id)
      .limit(12);

    const { data: kb } = await supabase
      .from('knowledge_entries')
      .select('topic, question_bn, answer_bn, answer_en')
      .eq('seller_id', shop.id)
      .eq('is_approved', true)
      .limit(10);

    const sysPrompt = `You are Kutiro Shop Support strictly scoped to ONE shop: ${shop.shop_name_bn} (${shop.shop_name_en}, ${shop.district}). Answer ONLY from approved public catalog (${JSON.stringify(publicProducts ?? [])}), delivery rules (Pickup 0 BDT, same-district 70 BDT, other-district 120 BDT demo rates), and approved FAQs (${JSON.stringify(kb ?? [])}). Never reveal private notes, other buyers, or analytics. If unknown, escalate to the seller inbox. Respond in ${language === 'bn' ? 'Bangla' : 'English'}.`;

    const result = await runProviderChain(sysPrompt, prompt, () =>
      language === 'bn'
        ? `[নন-এআই সাপোর্ট টেমপ্লেট] ${shop.shop_name_bn} (${shop.district}): বর্তমানে ${(publicProducts ?? []).length}টি পণ্য রয়েছে। ডেলিভারি চার্জ: পিকআপ ৳০, একই জেলায় ৳৭০, অন্য জেলায় ৳১২০ (ডেমো রেট)। বিস্তারিত জানতে বিক্রেতার ইনবক্সে মেসেজ দিন।`
        : `[Non-AI Support Template] ${shop.shop_name_en} (${shop.district}) has ${(publicProducts ?? []).length} listed products. Demo delivery fees: Pickup ৳0, same district ৳70, other districts ৳120. Message the seller inbox for custom questions.`,
    );

    return jsonResponse({
      ...result,
      agent: 'shop_support',
      requiresSellerApproval: false,
    });
  } catch (err) {
    return jsonResponse({ error: (err as Error).message || 'AI router error' }, 500);
  }
});
