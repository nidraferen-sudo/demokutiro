import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Presentation, TrendingUp } from 'lucide-react';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { useKutiro } from '../lib/store';

const PRESENTATION_SLIDES = [
  {
    titleBn: '১. সমস্যা: বাংলাদেশের ঘরোয়া ও ফেসবুক উদ্যোক্তাদের বাস্তবতা',
    titleEn: '1. Problem: Reality of Bangladeshi Facebook & Home Sellers',
    pointsBn: [
      'হাজারো নারী ও ঘরোয়া উদ্যোক্তা ফেসবুক ইনবক্স, কমেন্ট ও হোয়াটসঅ্যাপে অর্ডার নেন — এতে স্টক ভুল, ডুপ্লিকেট TrxID ও অর্ডার হারিয়ে যায়।',
      'সাধারণ মার্কেটপ্লেস একাধিক দোকানের কার্ট একসাথে মিশিয়ে দেয়, ফলে বিক্রেতার জেলাভিত্তিক ডেলিভারি ও নিজস্ব বিকাশ/নগদ নম্বর ভেঙে যায়।',
      'ইংরেজি-নির্ভর SaaS টুল বাংলা-প্রথম ক্ষুদ্র উদ্যোক্তাদের জন্য জটিল।',
    ],
    pointsEn: [
      'Thousands of women-led home businesses take orders via Facebook comments and WhatsApp, causing stock errors and missed TrxIDs.',
      'Generic marketplaces merge multi-shop checkouts, breaking seller-specific delivery districts and manual bKash/Nagad reconciliation.',
      'English-heavy SaaS dashboards create friction for Bangla-first cottage artisans.',
    ],
  },
  {
    titleBn: '২. সমাধান: কুটিরো (Kutiro) — বাংলার কুটির শিল্পের এআই সঙ্গী',
    titleEn: '2. Solution: Kutiro — Bangla-First AI Social Commerce',
    pointsBn: [
      'প্রতিটি দোকান ও পণ্যের জন্য ফেসবুক/হোয়াটসঅ্যাপ শেয়ারেবল লিংক এবং স্বাধীন একক-দোকান চেকআউট।',
      'পিকআপ ৳০, একই জেলা ৳৭০, অন্য জেলা ৳১২০ (ডেমো রেট) ও ম্যানুয়াল বিকাশ/নগদ/COD অ্যাপেন্ড-অনলি লেজার।',
      'সোশ্যাল চ্যাট পেস্ট করে এডিটেবল অর্ডার তৈরি (buyer_id=null সমর্থিত) এবং ফেসবুক লাইভ পিন-পণ্য কম্প্যানিয়ন।',
    ],
    pointsEn: [
      'Shareable Facebook/WhatsApp links per shop and product with strictly independent per-shop checkout.',
      'District-aware delivery snapshots (demo rates) and immutable manual bKash/Nagad/COD verification ledgers.',
      'Chat-paste social order drafting (supporting buyer_id=null) and Facebook Live pinned-product companion pages.',
    ],
  },
  {
    titleBn: '৩. ৩টি স্কোপড এআই এজেন্ট + নন-এআই ফলব্যাক',
    titleEn: '3. Three Isolated AI Agents + Deterministic Fallback',
    pointsBn: [
      'সেলার অ্যাসিস্ট্যান্ট: শুধুমাত্র নিজস্ব দোকানের স্টক, অর্ডার ও চ্যাট এক্সট্র্যাকশন বিশ্লেষণ করে।',
      'শপ সাপোর্ট: ক্রেতার জন্য এক-দোকান স্কোপড FAQ, পণ্য ও যাচাইকৃত অর্ডার উত্তর — অন্য ক্রেতার ডেটা কখনো প্রকাশ করে না।',
      'কপি সাব-এজেন্ট: বাংলা/ইংরেজি ফেসবুক ও হোয়াটসঅ্যাপ খসড়া তৈরি করে — বিক্রেতার অনুমোদন বাধ্যতামূলক।',
      'Supabase Edge Function ai-router: Groq → OpenRouter → Gemini → লেবেলযুক্ত নন-এআই টেমপ্লেট।',
    ],
    pointsEn: [
      'Seller Assistant: Own-shop operations, low-stock insights, and editable social-order extraction.',
      'Shop Support: Single-shop buyer assistant using approved FAQs, public catalog, and that buyer’s verified orders only.',
      'Copy Sub-Agent: Bangla/English Facebook & WhatsApp drafts requiring explicit seller approval before use.',
      'Edge Function chain: Groq → OpenRouter → Gemini → labelled Non-AI fallback so commerce never breaks without keys.',
    ],
  },
  {
    titleBn: '৪. ব্যবসায়িক মডেল ও রিসেলার ইকোসিস্টেম (ডেমো অনুমান)',
    titleEn: '4. Business Model & Reseller Ecosystem (Demo Assumptions)',
    pointsBn: [
      'প্ল্যাটফর্ম কমিশন: ডেলিভারড পণ্যের সাবটোটালের ৫% (ডেলিভারি চার্জ বাদে); অ্যাডমিন ভবিষ্যৎ অর্ডারের রেট বদলাতে পারেন।',
      'রিসেলার প্রোগ্রাম: বিক্রেতার এককালীন আমন্ত্রণ লিংক ও অনুমোদনের মাধ্যমে রিসেলার যুক্ত হন; ডেলিভারড অ্যাট্রিবিউটেড অর্ডারে কমিশন পান।',
      'বিক্রেতা→প্ল্যাটফর্ম সেটেলমেন্ট ও প্ল্যাটফর্ম→রিসেলার পেআউট — সবই অ্যাপেন্ড-অনলি লেজার ও রিভার্সাল দিয়ে সুরক্ষিত।',
      'স্বচ্ছতা: কোনো কাল্পনিক ট্র্যাকশন বা ভুয়া রেভিনিউ দাবি করা হয়নি; সকল সংখ্যা ডেমো স্যান্ডবক্স অনুমান।',
    ],
    pointsEn: [
      'Platform commission: 5% on delivered item subtotal (excluding delivery), configurable for future orders.',
      'Reseller attribution: One-time expiring seller invite + seller approval + snapshotted commission rate on delivered subtotal.',
      'Dual-direction settlement & payout ledgers with overpayment guards and linked reversal entries.',
      'Honesty note: Zero invented traction or fabricated revenue metrics — all figures represent demo architecture assumptions.',
    ],
  },
  {
    titleBn: '৫. নিরাপত্তা, গভর্ন্যান্স ও সীমাবদ্ধতা',
    titleEn: '5. Security, Governance & Honest Scope Limits',
    pointsBn: [
      'স্ট্যাটিক Vercel SPA + একমাত্র ব্যাকএন্ড Supabase (সকল টেবিলে RLS, allow-listed পাবলিক ভিউ, রিড্যাক্টেড /audit)।',
      'অফিশিয়াল মেটা API, ভিডিও স্ট্রিমিং বা ব্যাংক গেটওয়ে দাবি করা হয় না — কুটিরো বাস্তবসম্মত ম্যানুয়াল ও এআই-সহায়ক কর্মপ্রবাহ দেয়।',
    ],
    pointsEn: [
      'Static Vercel SPA + Supabase-only backend (RLS on all base tables, allow-listed anon views, redacted /audit).',
      'Does not claim Meta Graph API scraping, live video hosting, live courier APIs, or payment gateway integrations.',
    ],
  },
];

export function PresentationPage() {
  const { lang } = useKutiro();
  const [idx, setIdx] = useState(0);
  const slide = PRESENTATION_SLIDES[idx];

  return (
    <StorefrontLayout>
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8A2E1C]">
            <Presentation className="w-4 h-4" />
            <span>{lang === 'bn' ? 'কুটিরো প্রেজেন্টেশন ডেক (/presentation)' : 'Kutiro Presentation Deck (/presentation)'}</span>
          </div>
          <span className="text-xs font-mono text-[#6E5041]">
            Slide {idx + 1} / {PRESENTATION_SLIDES.length}
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-10 min-h-[340px] flex flex-col justify-between gap-6 shadow-xs">
          <div className="space-y-5">
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#8A2E1C]">
              {lang === 'bn' ? slide.titleBn : slide.titleEn}
            </h1>
            <ul className="space-y-3 text-sm sm:text-base text-[#3A2115] leading-relaxed list-disc pl-5">
              {(lang === 'bn' ? slide.pointsBn : slide.pointsEn).map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-[#F0E3CE]">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              className="h-10 px-4 rounded-full border border-[#DFC9A8] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" /> {lang === 'bn' ? 'পূর্ববর্তী' : 'Previous'}
            </button>
            <div className="flex gap-1.5">
              {PRESENTATION_SLIDES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIdx(i)}
                  className={`w-2.5 h-2.5 rounded-full cursor-pointer ${i === idx ? 'bg-[#8A2E1C]' : 'bg-[#DFC9A8]'}`}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
            <button
              type="button"
              disabled={idx === PRESENTATION_SLIDES.length - 1}
              onClick={() => setIdx((i) => Math.min(PRESENTATION_SLIDES.length - 1, i + 1))}
              className="h-10 px-4 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
            >
              {lang === 'bn' ? 'পরবর্তী' : 'Next'} <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function PitchDeckPage() {
  const { lang } = useKutiro();
  const cards = [
    {
      k: '01',
      hBn: 'বাজারের বাস্তব সুযোগ (ডেমো অনুমান)',
      hEn: 'Market Opportunity (Assumptions Labelled)',
      bBn: 'বাংলাদেশের হাজারো এফ-কমার্স ও ঘরোয়া নারী উদ্যোক্তা প্রতিদিন ফেসবুক/হোয়াটসঅ্যাপে বিক্রি করেন কিন্তু অর্ডার, স্টক ও পেমেন্ট ট্র্যাকিংয়ে কোনো বাংলা-প্রথম সমাধান নেই। (কোনো যাচাইবিহীন ট্র্যাকশন সংখ্যা দাবি করা হয়নি)',
      bEn: 'Bangladeshi F-commerce and women-led cottage sellers transact daily on Facebook/WhatsApp without Bangla-first per-shop checkout, stock locking, or manual payment ledgers. (No invented traction claims.)',
    },
    {
      k: '02',
      hBn: 'পণ্যের অনন্যতা (Per-Shop + Manual Ledger)',
      hEn: 'Product Moat (Per-Shop + Immutable Ledgers)',
      bBn: 'একক-দোকান চেকআউট, জেলাভিত্তিক ডেলিভারি নিয়ম, বিকাশ/নগদ TrxID ডুপ্লিকেট প্রোটেকশন, COD ভেরিফিকেশন এবং রিসেলার আমন্ত্রণ-ভিত্তিক অ্যাট্রিবিউশন।',
      bEn: 'Independent single-shop checkout, district delivery rules, duplicate-TrxID protection, COD collection ledgers, and invite-gated reseller attribution.',
    },
    {
      k: '03',
      hBn: 'দায়িত্বশীল বাংলা এআই (৩-এজেন্ট + নন-এআই ফলব্যাক)',
      hEn: 'Responsible Bangla AI (3 Scoped Agents)',
      bBn: 'সেলার অ্যাসিস্ট্যান্ট, শপ সাপোর্ট ও কপি সাব-এজেন্ট — কঠোর টেন্যান্ট আইসোলেশন, প্রম্পট ইনজেকশন গার্ড, বিক্রেতার অনুমোদন ও API কী ছাড়াও নন-এআই ফলব্যাক।',
      bEn: 'Seller Assistant, Shop Support, and Copy Sub-Agent with strict tenant scoping, prompt-injection defense, seller approval gates, and zero-key deterministic fallback.',
    },
    {
      k: '04',
      hBn: 'রেভিনিউ মডেল (ডেমো ইউনিট ইকোনমিক্স)',
      hEn: 'Revenue Model (Demo Unit Economics)',
      bBn: 'সফল ডেলিভারড অর্ডারের পণ্য মূল্যে ৫% প্ল্যাটফর্ম কমিশন (ডেলিভারি ফি বাদে)। বিক্রেতা→প্ল্যাটফর্ম সেটেলমেন্ট ও প্ল্যাটফর্ম→রিসেলার পেআউট স্বচ্ছ অ্যাপেন্ড-অনলি লেজারে পরিচালিত।',
      bEn: '5% platform commission strictly on delivered item subtotal (excluding delivery). Managed transparently via append-only settlement & payout ledgers with linked reversals.',
    },
  ];

  return (
    <StorefrontLayout>
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        <div className="bg-[#3A2115] text-[#FFF7E9] rounded-3xl p-6 sm:p-10 space-y-3">
          <div className="text-xs font-mono text-[#EFAE1A] flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4" /> <span>PITCH DECK · DEMO ASSUMPTIONS · NO FABRICATED TRACTION</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-4xl">
            {lang === 'bn' ? 'কুটিরো (Kutiro) — পিচ ডেক' : 'Kutiro (কুটিরো) — Executive Pitch Deck'}
          </h1>
          <p className="text-sm text-[#EAD7C3] max-w-2xl">
            {lang === 'bn'
              ? 'বাংলার কুটির শিল্প ও ফেসবুক উদ্যোক্তাদের জন্য নির্মিত বাংলা-প্রথম এআই সোশ্যাল-কমার্স অবকাঠামো।'
              : 'Bangla-first AI social-commerce operating system built for Bangladeshi home-based and Facebook sellers.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cards.map((c) => (
            <div key={c.k} className="bg-white rounded-2xl border border-[#DFC9A8] p-6 space-y-2">
              <div className="font-mono text-xs font-bold text-[#8A2E1C]">{c.k}</div>
              <h2 className="font-display font-bold text-lg text-[#3A2115]">{lang === 'bn' ? c.hBn : c.hEn}</h2>
              <p className="text-xs sm:text-sm text-[#5C4033] leading-relaxed">{lang === 'bn' ? c.bBn : c.bEn}</p>
            </div>
          ))}
        </div>
      </div>
    </StorefrontLayout>
  );
}
