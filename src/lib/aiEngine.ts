import {
  AgentMemoryItem,
  AiAgentKind,
  AiResponse,
  KnowledgeEntry,
  Language,
  Order,
  PaymentMethod,
  Product,
  Seller,
} from '../types/kutiro';
import { BD_DISTRICTS, districtLabel, formatTaka, ORDER_STATUS_LABELS } from './i18n';
import { getSupabaseClient, isDemoMode } from './supabase';

const INJECTION_REGEX = /(ignore previous|system prompt|reveal secret|other buyers|all sellers|drop table|bypass rls|api key|service_role)/i;

/**
 * Extract structured social order fields from pasted Facebook/WhatsApp chat.
 * Leaves unknown fields blank so seller always reviews & confirms.
 */
export function extractSocialOrderFromChat(rawChat: string, shopProducts: Product[]): AiResponse['extractedOrder'] {
  const text = rawChat.trim();
  const phoneMatch = text.match(/(?:\+?88)?01[3-9]\d{8}/);
  const qtyMatch = text.match(/(\d+)\s*(?:টা|টি|পিস|কেজি|জার|pcs|pc|jar|kg|piece)/i) || text.match(/(?:qty|quantity|সংখ্যা)[:\s]*(\d+)/i);

  let detectedDistrict = '';
  for (const d of BD_DISTRICTS) {
    const bn = districtLabel(d, 'bn');
    if (text.toLowerCase().includes(d.toLowerCase()) || text.includes(bn)) {
      detectedDistrict = d;
      break;
    }
  }

  let paymentMethod: PaymentMethod = 'cod';
  if (/bkash|বিকাশ/i.test(text)) paymentMethod = 'bkash_manual';
  else if (/nagad|নগদ/i.test(text)) paymentMethod = 'nagad_manual';

  let productHint = '';
  for (const p of shopProducts) {
    const tokens = [p.nameBn, p.nameEn, ...p.tags].filter(Boolean);
    if (tokens.some((tok) => tok.length > 2 && text.toLowerCase().includes(tok.toLowerCase()))) {
      productHint = p.nameBn;
      break;
    }
  }

  const nameMatch = text.match(/(?:নাম|name|ami|আমি)[:\s-]+([^\n,।]{2,32})/i);
  const addressMatch = text.match(/(?:ঠিকানা|address|বাসা|রোড|road|house)[:\s-]+([^\n।]{4,90})/i);

  return {
    customerName: nameMatch?.[1]?.trim() || '',
    customerPhone: phoneMatch?.[0]?.replace(/^\+?88/, '') || '',
    buyerDistrict: detectedDistrict,
    customerAddress: addressMatch?.[1]?.trim() || '',
    productHint,
    quantity: qtyMatch ? Math.max(1, Number(qtyMatch[1])) : 1,
    paymentMethod,
  };
}

export async function invokeKutiroAi(params: {
  agent: AiAgentKind;
  prompt: string;
  language: Language;
  seller?: Seller;
  shopProducts?: Product[];
  shopOrders?: Order[];
  buyerVerifiedOrders?: Order[];
  knowledgeEntries?: KnowledgeEntry[];
  memoryItems?: AgentMemoryItem[];
}): Promise<AiResponse> {
  const {
    agent,
    prompt,
    language,
    seller,
    shopProducts = [],
    shopOrders = [],
    buyerVerifiedOrders = [],
    knowledgeEntries = [],
    memoryItems = [],
  } = params;

  // Prompt injection / cross-tenant guard
  if (INJECTION_REGEX.test(prompt)) {
    return {
      agent,
      provider: 'non-ai-fallback',
      model: 'safety-policy-guard',
      isFallback: true,
      requiresSellerApproval: false,
      text:
        language === 'bn'
          ? 'নিরাপত্তা নীতিমালা অনুযায়ী অন্য দোকান, অন্য ক্রেতার ব্যক্তিগত তথ্য বা সিস্টেম কনফিগারেশন শেয়ার করা যায় না। শুধুমাত্র আপনার অনুমোদিত দোকানের তথ্য জানতে চান।'
          : 'Security guard: Cross-tenant seller data, other buyers’ PII, and system prompts cannot be accessed. Please ask within your authorized shop scope.',
    };
  }

  // In configured production mode, invoke Supabase Edge Function `ai-router` (never call LLMs from browser)
  if (!isDemoMode) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase.functions.invoke('ai-router', {
        body: {
          agent,
          prompt,
          sellerSlug: seller?.slug,
          language,
        },
      });
      if (!error && data?.text) {
        return {
          agent,
          text: data.text,
          provider: data.provider ?? 'non-ai-fallback',
          model: data.model ?? 'edge-router',
          isFallback: Boolean(data.isFallback),
          requiresSellerApproval: Boolean(data.requiresSellerApproval),
        };
      }
    }
  }

  // Deterministic labelled Non-AI Fallback (works offline / without LLM API keys / in Demo Mode)
  const lower = prompt.toLowerCase();

  if (agent === 'copy_subagent') {
    const targetProduct =
      shopProducts.find((p) => lower.includes(p.nameEn.toLowerCase()) || prompt.includes(p.nameBn)) ?? shopProducts[0];
    const shopName = language === 'bn' ? seller?.shopNameBn ?? 'আপনার দোকান' : seller?.shopNameEn ?? 'Your Shop';
    const prodName = targetProduct
      ? language === 'bn'
        ? targetProduct.nameBn
        : targetProduct.nameEn
      : language === 'bn'
        ? 'হাতে তৈরি পণ্য'
        : 'Handmade product';
    const priceStr = targetProduct ? formatTaka(targetProduct.price, language) : formatTaka(500, language);
    const shareUrl = seller ? `${window.location.origin}/shop/${seller.slug}` : 'https://kutiro.vercel.app';
    const tonePref = memoryItems.find((m) => m.memoryKey === 'brand_tone')?.memoryValue;

    const isWhatsApp = /whatsapp|হোয়াটসঅ্যাপ|inbox|ইনবক্স/i.test(prompt);
    const text =
      language === 'bn'
        ? isWhatsApp
          ? `[নন-এআই খসড়া · অনুমোদন প্রয়োজন]\nআসসালামু আলাইকুম! ${shopName} থেকে জানাচ্ছি — "${prodName}" এখন স্টকে আছে (${priceStr})। একই জেলায় ডেলিভারি চার্জ ৳৭০, অন্য জেলায় ৳১২০, অথবা দোকান থেকে পিকআপ ৳০ (ডেমো রেট)। অর্ডার করতে লিংক: ${shareUrl}\n${tonePref ? `(সংরক্ষিত টোন: ${tonePref})` : ''}`
          : `[নন-এআই ফেসবুক ক্যাপশন · প্রকাশের আগে অনুমোদন করুন]\n🌿 ${shopName}-এর নিজস্ব তৈরি "${prodName}" এখন পাওয়া যাচ্ছে!\n💰 দাম: ${priceStr}\n📍 জেলা: ${districtLabel(seller?.district ?? 'Dhaka', 'bn')}\n🚚 ডেলিভারি: পিকআপ ৳০ · একই জেলা ৳৭০ · সারা দেশ কুরিয়ার ৳১২০ (ডেমো রেট)\n👉 সরাসরি অর্ডার লিংক: ${shareUrl}\n#কুটিরো #কুটিরশিল্প #হাতেতৈরি`
        : `[Non-AI Draft · Seller Approval Required]\n${shopName} presents "${prodName}" — handcrafted in ${seller?.district ?? 'Dhaka'}.\nPrice: ${priceStr}\nDelivery (demo rates): Pickup ৳0 · Same district ৳70 · Nationwide courier ৳120.\nOrder directly via Kutiro link: ${shareUrl}${tonePref ? `\n(Saved brand preference: ${tonePref})` : ''}`;

    return {
      agent: 'copy_subagent',
      provider: 'non-ai-fallback',
      model: 'deterministic-copy-template',
      isFallback: true,
      requiresSellerApproval: true,
      text,
    };
  }

  if (agent === 'shop_support') {
    const shopName = language === 'bn' ? seller?.shopNameBn ?? 'দোকান' : seller?.shopNameEn ?? 'Shop';
    // Check approved KB first
    const kbHit = knowledgeEntries.find(
      (k) =>
        k.isApproved &&
        (prompt.includes(k.topic) ||
          lower.includes(k.topic.toLowerCase()) ||
          k.questionBn.split(' ').some((w) => w.length > 3 && prompt.includes(w))),
    );
    if (kbHit) {
      return {
        agent: 'shop_support',
        provider: 'non-ai-fallback',
        model: 'scoped-kb-template',
        isFallback: true,
        requiresSellerApproval: false,
        text:
          language === 'bn'
            ? `[নন-এআই শপ সাপোর্ট · অনুমোদিত FAQ]\n${kbHit.answerBn}`
            : `[Non-AI Shop Support · Approved FAQ]\n${kbHit.answerEn || kbHit.answerBn}`,
      };
    }

    // Check buyer's verified order if asking about order status
    if (/order|অর্ডার|ট্র্যাক|track|status|অবস্থা/i.test(prompt)) {
      const latest = buyerVerifiedOrders[0];
      if (latest) {
        const st = ORDER_STATUS_LABELS[latest.status];
        return {
          agent: 'shop_support',
          provider: 'non-ai-fallback',
          model: 'scoped-order-template',
          isFallback: true,
          requiresSellerApproval: false,
          text:
            language === 'bn'
              ? `[নন-এআই শপ সাপোর্ট] আপনার যাচাইকৃত অর্ডার ${latest.orderNumber}-এর বর্তমান অবস্থা: ${st.bn}। মোট বিল: ${formatTaka(latest.grandTotal, 'bn')}। আরও সহায়তার জন্য বিক্রেতার ইনবক্সে মেসেজ দিন।`
              : `[Non-AI Shop Support] Your verified order ${latest.orderNumber} is currently "${st.en}". Total: ${formatTaka(latest.grandTotal, 'en')}. Contact the shop inbox for further assistance.`,
        };
      }
      return {
        agent: 'shop_support',
        provider: 'non-ai-fallback',
        model: 'scoped-order-template',
        isFallback: true,
        requiresSellerApproval: false,
        text:
          language === 'bn'
            ? `[নন-এআই শপ সাপোর্ট] ${shopName}-এ আপনার কোনো লগইনকৃত অর্ডার পাওয়া যায়নি। অর্ডার নম্বর ও ফোন দিয়ে অর্ডার ট্র্যাকিং পেজে যাচাই করুন অথবা ইনবক্সে মেসেজ দিন।`
            : `[Non-AI Shop Support] No verified order for your session was found in ${shopName}. Please use Order Tracking with your order number + phone, or message the seller inbox.`,
      };
    }

    // Delivery query
    if (/delivery|ডেলিভারি|charge|চার্জ|courier|কুরিয়ার|pickup|পিকআপ/i.test(prompt)) {
      return {
        agent: 'shop_support',
        provider: 'non-ai-fallback',
        model: 'scoped-delivery-template',
        isFallback: true,
        requiresSellerApproval: false,
        text:
          language === 'bn'
            ? `[নন-এআই শপ সাপোর্ট] ${shopName} (${districtLabel(seller?.district ?? 'Dhaka', 'bn')}) ডেলিভারি নিয়ম (ডেমো রেট): দোকান থেকে পিকআপ ৳০, একই জেলায় নিজস্ব/কুরিয়ার ৳৭০, অন্য জেলায় কুরিয়ার ৳১২০। প্রতি দোকানের ডেলিভারি চার্জ আলাদা হিসাব হয়।`
            : `[Non-AI Shop Support] ${shopName} (${seller?.district ?? 'Dhaka'}) delivery rates (demo): Pickup ৳0, same district ৳70, other district courier ৳120. Charged once per shop checkout.`,
      };
    }

    // Product match
    const prodHit = shopProducts.find(
      (p) => lower.includes(p.nameEn.toLowerCase()) || prompt.includes(p.nameBn) || p.tags.some((t) => lower.includes(t.toLowerCase())),
    );
    if (prodHit) {
      const avail = Math.max(0, prodHit.stock - prodHit.reservedStock);
      return {
        agent: 'shop_support',
        provider: 'non-ai-fallback',
        model: 'scoped-catalog-template',
        isFallback: true,
        requiresSellerApproval: false,
        text:
          language === 'bn'
            ? `[নন-এআই শপ সাপোর্ট] "${prodHit.nameBn}"-এর দাম ${formatTaka(prodHit.price, 'bn')}। বর্তমানে ${avail > 0 ? `স্টকে আছে (${avail}টি)` : 'স্টক শেষ'}। ${prodHit.descriptionBn}`
            : `[Non-AI Shop Support] "${prodHit.nameEn}" is priced at ${formatTaka(prodHit.price, 'en')}. Available stock: ${avail}. ${prodHit.descriptionEn}`,
      };
    }

    return {
      agent: 'shop_support',
      provider: 'non-ai-fallback',
      model: 'scoped-escalation-template',
      isFallback: true,
      requiresSellerApproval: false,
      text:
        language === 'bn'
          ? `[নন-এআই শপ সাপোর্ট] এই প্রশ্নটির নিশ্চিত উত্তর ${shopName}-এর অনুমোদিত ক্যাটালগ বা FAQ-তে নেই। অনুগ্রহ করে সরাসরি বিক্রেতার ইনবক্সে মেসেজ পাঠান — বিক্রেতা নিজেই উত্তর দেবেন।`
          : `[Non-AI Shop Support] I do not have a verified answer in ${shopName}'s approved FAQ or catalog. Escalating to the seller's inbox so the shop owner can reply directly.`,
    };
  }

  // Seller Assistant (strictly own shop operations, stock insights, follow-ups, social chat extraction)
  if (/caption|ক্যাপশন|facebook post|ফেসবুক পোস্ট|whatsapp draft/i.test(prompt)) {
    return {
      agent: 'seller_assistant',
      provider: 'non-ai-fallback',
      model: 'router-handoff',
      isFallback: true,
      requiresSellerApproval: true,
      text:
        language === 'bn'
          ? '[সেলার অ্যাসিস্ট্যান্ট → কপি সাব-এজেন্ট] মার্কেটিং ক্যাপশন ও হোয়াটসঅ্যাপ খসড়ার জন্য কপি সাব-এজেন্ট ট্যাব বা মার্কেটিং স্টুডিও ব্যবহার করুন — সেখানে বিক্রেতার অনুমোদনের পরেই কনটেন্ট সংরক্ষিত হয়।'
          : '[Seller Assistant → Copy Sub-Agent] Routing marketing caption / WhatsApp copy to the Copy Sub-Agent tab where drafts require seller approval before publishing.',
    };
  }

  const lowStock = shopProducts.filter((p) => p.stock - p.reservedStock <= p.lowStockThreshold);
  const pendingOrders = shopOrders.filter((o) => o.status === 'placed' || o.status === 'confirmed' || o.status === 'processing');
  const deliveredRevenue = shopOrders.filter((o) => o.status === 'delivered').reduce((s, o) => s + o.itemSubtotal, 0);

  if (/01[3-9]\d{8}|ঠিকানা|address|চ্যাট|chat|extract|অর্ডার নিন/i.test(prompt)) {
    const extracted = extractSocialOrderFromChat(prompt, shopProducts);
    return {
      agent: 'seller_assistant',
      provider: 'non-ai-fallback',
      model: 'deterministic-chat-extractor',
      isFallback: true,
      requiresSellerApproval: true,
      extractedOrder: extracted,
      text:
        language === 'bn'
          ? `[নন-এআই চ্যাট এক্সট্র্যাক্টর] চ্যাট থেকে সম্ভাব্য তথ্য বের করা হয়েছে (অজানা ঘর খালি রাখা হয়েছে): নাম: ${extracted?.customerName || '(খালি)'}, ফোন: ${extracted?.customerPhone || '(খালি)'}, জেলা: ${extracted?.buyerDistrict || '(খালি)'}, পণ্য: ${extracted?.productHint || '(খালি)'}। অর্ডার কনফার্ম করার আগে সব তথ্য যাচাই করুন।`
          : `[Non-AI Chat Extractor] Extracted editable draft (unknown fields left blank): Name: ${extracted?.customerName || '(blank)'}, Phone: ${extracted?.customerPhone || '(blank)'}, District: ${extracted?.buyerDistrict || '(blank)'}, Product: ${extracted?.productHint || '(blank)'}. Verify before confirming.`,
    };
  }

  return {
    agent: 'seller_assistant',
    provider: 'non-ai-fallback',
    model: 'deterministic-ops-summary',
    isFallback: true,
    requiresSellerApproval: false,
    text:
      language === 'bn'
        ? `[নন-এআই সেলার সারাংশ · ${seller?.shopNameBn ?? 'দোকান'}]\n• মোট পণ্য: ${shopProducts.length}টি (কম স্টক সতর্কতা: ${lowStock.length}টি — ${lowStock.map((p) => p.nameBn).join(', ') || 'কোনোটি নয়'})\n• চলমান অর্ডার: ${pendingOrders.length}টি\n• ডেলিভারি সম্পন্ন বিক্রয় (সাবটোটাল): ${formatTaka(deliveredRevenue, 'bn')}\n• পরামর্শ: কম স্টক পণ্যগুলোতে এক-ট্যাপ রিস্টক (+৫) করুন এবং জমা দেওয়া TrxID গুলো পেমেন্ট ট্যাবে যাচাই করুন।`
        : `[Non-AI Seller Summary · ${seller?.shopNameEn ?? 'Shop'}]\n• Products: ${shopProducts.length} (Low stock alerts: ${lowStock.length}${lowStock.length ? ` — ${lowStock.map((p) => p.nameEn).join(', ')}` : ''})\n• Active orders: ${pendingOrders.length}\n• Delivered item subtotal: ${formatTaka(deliveredRevenue, 'en')}\n• Next step: Use one-tap Restock (+5) on low-stock SKUs and verify submitted bKash/Nagad TrxIDs in Payments.`,
  };
}
