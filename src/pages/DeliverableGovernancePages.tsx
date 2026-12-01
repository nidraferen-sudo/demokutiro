import React from 'react';
import { BookOpen, Database, Layers, Lock } from 'lucide-react';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { formatNumber } from '../lib/i18n';
import { useKutiro } from '../lib/store';

// 5. /data — Plain Bangla/English Data Governance, Entities, RLS, Demo Mode & Privacy Flows
export function DataPage() {
  const { lang, sellers, products, orders, reviews, isDemoMode } = useKutiro();

  return (
    <StorefrontLayout>
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-3">
          <div className="text-xs font-semibold text-[#8A2E1C] flex items-center gap-1.5">
            <Database className="w-4 h-4" />
            <span>{lang === 'bn' ? 'ডেটা স্বচ্ছতা ও গোপনীয়তা (/data)' : 'Data Governance, Schema & Privacy (/data)'}</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
            {lang === 'bn' ? 'কুটিরোতে ডেটা কীভাবে ব্যবহৃত ও সুরক্ষিত হয়' : 'How Data Is Structured, Isolated & Protected'}
          </h1>
          <div className="p-4 rounded-2xl bg-[#FFF7E9] border border-[#E8D7BE] text-xs sm:text-sm space-y-1">
            <div className="font-bold text-[#8A2E1C]">
              {isDemoMode
                ? lang === 'bn'
                  ? 'বর্তমান মোড: DEMO · SYNTHETIC DATA (প্রোডাকশন Auth/RLS নয়)'
                  : 'Current Mode: DEMO · SYNTHETIC DATA (Not Production Supabase Auth/RLS)'
                : 'Current Mode: PRODUCTION · SUPABASE'}
            </div>
            <p className="text-[#5C4033]">
              {lang === 'bn'
                ? `এই ডেমো স্যান্ডবক্সে ${formatNumber(sellers.length, 'bn')}টি নমুনা দোকান, ${formatNumber(products.length, 'bn')}টি পণ্য, ${formatNumber(orders.length, 'bn')}টি নমুনা অর্ডার ও ${formatNumber(reviews.length, 'bn')}টি নমুনা রিভিউ রয়েছে (সবগুলোর is_demo=true)। লোকাল ডেমো ডেটা কখনো প্রোডাকশন Supabase-এ অটো-ইমপোর্ট হয় না।`
                : `This isolated sandbox seeds ${sellers.length} synthetic shops, ${products.length} products, ${orders.length} synthetic orders, and ${reviews.length} sample reviews (all flagged is_demo=true). Local demo state is never mixed into or auto-imported to production Supabase.`}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 space-y-4">
          <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'মূল ডেটাবেস টেবিল ও সম্পর্ক (PostgreSQL)' : 'Core Entities & Relations (PostgreSQL)'}</h2>
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#E8D7BE] text-[#6E5041]">
                  <th className="py-2 pr-3">Table</th>
                  <th className="py-2 pr-3">{lang === 'bn' ? 'উদ্দেশ্য' : 'Purpose'}</th>
                  <th className="py-2 pr-3">{lang === 'bn' ? 'পাবলিক ফিল্ড (Allow-List)' : 'Public View Fields'}</th>
                  <th className="py-2">{lang === 'bn' ? 'সুরক্ষিত / প্রাইভেট ফিল্ড (RLS)' : 'Protected / Private Fields (RLS)'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4E9D6]">
                <tr><td className="py-2 pr-3 font-mono font-semibold">profiles</td><td className="py-2 pr-3">Server-authoritative role & is_demo</td><td className="py-2 pr-3">None (private)</td><td className="py-2">role, email, phone, district, is_demo</td></tr>
                <tr><td className="py-2 pr-3 font-mono font-semibold">sellers</td><td className="py-2 pr-3">Shop storefront, district, payment numbers</td><td className="py-2 pr-3">slug, shop_name, category, district, story</td><td className="py-2">phone, bkash_number, nagad_number (buyer checkout only)</td></tr>
                <tr><td className="py-2 pr-3 font-mono font-semibold">products</td><td className="py-2 pr-3">Bilingual catalog, stock & reserved_stock</td><td className="py-2 pr-3">name, price, available_stock, photos</td><td className="py-2">raw stock/reserved internals, unpublished drafts</td></tr>
                <tr><td className="py-2 pr-3 font-mono font-semibold">orders / items / events</td><td className="py-2 pr-3">Single-seller orders (buyer_id nullable for social)</td><td className="py-2 pr-3">None (guest-track returns status only)</td><td className="py-2">customer_phone, customer_address, commission snapshots</td></tr>
                <tr><td className="py-2 pr-3 font-mono font-semibold">payments / payment_events</td><td className="py-2 pr-3">Manual bKash/Nagad/COD + append-only ledger</td><td className="py-2 pr-3">None</td><td className="py-2">trx_id, sender_phone, seller payment snapshot</td></tr>
                <tr><td className="py-2 pr-3 font-mono font-semibold">commission_entries / settlement_payouts / payout_events</td><td className="py-2 pr-3">Append-only 5% platform & reseller ledgers</td><td className="py-2 pr-3">None</td><td className="py-2">Seller sees settlements, reseller sees payouts, admin both</td></tr>
                <tr><td className="py-2 pr-3 font-mono font-semibold">knowledge_entries / agent_memory</td><td className="py-2 pr-3">Approved shop FAQs & owner-isolated AI prefs</td><td className="py-2 pr-3">Approved FAQs only</td><td className="py-2">Owner memory isolated to owner_id; zero PII/TrxIDs</td></tr>
                <tr><td className="py-2 pr-3 font-mono font-semibold">audit_logs</td><td className="py-2 pr-3">Immutable accountability trail</td><td className="py-2 pr-3">event_type, actor_role, shop_slug, status, time</td><td className="py-2">correlation_id, actor_id, entity_id, metadata (Admin only)</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
          <div className="bg-white rounded-2xl border border-[#DFC9A8] p-5 space-y-2">
            <h3 className="font-display font-bold text-base text-[#8A2E1C]">{lang === 'bn' ? 'ভূমিকা ও RLS অ্যাক্সেস ম্যাট্রিক্স' : 'Roles & RLS Scope Matrix'}</h3>
            <ul className="list-disc pl-5 space-y-1 text-xs text-[#4B362A]">
              <li><strong>Anonymous:</strong> Reads allow-listed views (`public_sellers_view`, `public_products_view`, `public_reviews_view`, `public_audit_summary_view`) only.</li>
              <li><strong>Buyer:</strong> Own orders, own conversations, post-delivery reviews, own profile & export/anonymization.</li>
              <li><strong>Seller:</strong> Own shop catalog/inventory/orders/customers/inbox/KB/settlements. Blocked from shopping as buyer.</li>
              <li><strong>Reseller:</strong> Strictly attributed orders, own referral codes, and platform→reseller payouts only.</li>
              <li><strong>Admin:</strong> Verified server-side role for moderation, commission settings, settlements/payouts, and full audit logs.</li>
            </ul>
          </div>
          <div className="bg-white rounded-2xl border border-[#DFC9A8] p-5 space-y-2">
            <h3 className="font-display font-bold text-base text-[#1B5E4B]">{lang === 'bn' ? 'সংরক্ষণ, এক্সপোর্ট ও PII অ্যানোনিমাইজেশন' : 'Retention, Export & Deletion Flows'}</h3>
            <ul className="list-disc pl-5 space-y-1 text-xs text-[#4B362A]">
              <li>{lang === 'bn' ? 'ক্রেতা ও বিক্রেতা /account/settings এবং /seller/settings থেকে নিজস্ব ডেটা JSON এক্সপোর্ট করতে পারেন।' : 'Verified users can export account records as JSON from /account/settings or /seller/settings.'}</li>
              <li>{lang === 'bn' ? 'ব্যক্তিগত PII অ্যানোনিমাইজ করা যায়, তবে আর্থিক ও অডিট লেজার আইনি স্বচ্ছতার জন্য অপরিবর্তনীয় থাকে।' : 'Eligible PII can be anonymized while preserving immutable financial and audit ledger integrity.'}</li>
              <li>{lang === 'bn' ? 'এআই মেমরি যেকোনো সময় মালিক নিজেই মুছে ফেলতে পারেন।' : 'Owner-isolated AI memory can be cleared anytime with one click.'}</li>
            </ul>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}

// 6. /security — Auth, RLS, Storage, Manual Payments, AI Security, Secrets & Limits
export function SecurityPage() {
  const { lang } = useKutiro();
  const pillars = [
    {
      title: lang === 'bn' ? '১. সার্ভার-সাইড Auth ও RLS (ক্লায়েন্ট ফ্ল্যাগ অবিশ্বাস্য)' : '1. Server-Authoritative Auth & RLS',
      body: lang === 'bn'
        ? 'সকল ২৬টি বেস টেবিলে Row Level Security সক্রিয়। ক্লায়েন্ট থেকে পাঠানো role, is_demo, price, delivery_fee বা payment status কখনো বিশ্বাস করা হয় না। সব SECURITY DEFINER RPC-তে SET search_path = public, pg_temp এবং কেবল authenticated EXECUTE অনুমোদিত।'
        : 'RLS is enabled on every base table. Client role flags, prices, stock, totals, and is_demo flags are never trusted. SECURITY DEFINER RPCs pin search_path = public, pg_temp and grant EXECUTE strictly to authenticated sessions.',
    },
    {
      title: lang === 'bn' ? '২. একক দোকান চেকআউট ও ম্যানুয়াল পেমেন্ট লেজার' : '2. Single-Shop Checkout & Manual Payment Ledger',
      body: lang === 'bn'
        ? 'place_shop_order মিশ্র-দোকান আইটেম রিজেক্ট করে, রো-লক (FOR UPDATE) দিয়ে স্টক রিজার্ভ করে এবং আইডেম্পোটেন্সি নিশ্চিত করে। বিক্রেতার বিকাশ/নগদ নম্বর কেবল সংশ্লিষ্ট অর্ডারের ক্রেতাকে দেখানো হয়। ডুপ্লিকেট TrxID প্রতি দোকানে ব্লক করা হয়।'
        : 'place_shop_order rejects mixed-seller items, locks product rows (FOR UPDATE), enforces idempotency, and recalculates prices/fees server-side. Duplicate TrxIDs per seller are blocked by unique index; COD stays unpaid until authorized collection.',
    },
    {
      title: lang === 'bn' ? '৩. স্টোরেজ ও ইনপুট নিরাপত্তা' : '3. Storage Upload & Input Hardening',
      body: lang === 'bn'
        ? 'product-media বাকেটে কেবল মালিকের ফোল্ডারে JPEG/PNG/WebP (সর্বোচ্চ ৫ মেগাবাইট) আপলোড অনুমোদিত। ওপেন রিডাইরেক্ট ঠেকাতে রিটার্ন URL কেবল নিরাপদ অভ্যন্তরীণ পাথে সীমাবদ্ধ।'
        : 'Storage bucket restricts uploads to owner UID prefix, JPEG/PNG/WebP MIME types, and 5MB max. Auth return URLs reject external or protocol-relative redirects.',
    },
    {
      title: lang === 'bn' ? '৪. এআই নিরাপত্তা, প্রম্পট ইনজেকশন ও সিক্রেট বিচ্ছিন্নতা' : '4. AI Isolation, Injection Guard & Secret Hygiene',
      body: lang === 'bn'
        ? 'GROQ_API_KEY, OPENROUTER_API_KEY ও GEMINI_API_KEY কেবল Supabase Edge Function সিক্রেটে থাকে — কখনো ব্রাউজার বা VITE_ ভ্যারিয়েবলে নয়। এআই কখনো অর্ডার বা লেজার পরিবর্তন করতে পারে না; মার্কেটিং কপির জন্য বিক্রেতার অনুমোদন বাধ্যতামূলক।'
        : 'All LLM keys live exclusively in Supabase Edge Function secrets (never Vercel/VITE_). Three isolated agents enforce tenant scoping, prompt-injection rejection, and mandatory seller approval on commercial copy.',
    },
  ];

  return (
    <StorefrontLayout>
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-2">
          <div className="text-xs font-semibold text-[#8A2E1C] flex items-center gap-1.5">
            <Lock className="w-4 h-4" /> <span>{lang === 'bn' ? 'নিরাপত্তা আর্কিটেকচার (/security)' : 'Security Controls & Honest Limits (/security)'}</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
            {lang === 'bn' ? 'কুটিরো নিরাপত্তা ও আস্থার কাঠামো' : 'Kutiro Threat Model & Security Safeguards'}
          </h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pillars.map((p) => (
            <div key={p.title} className="bg-white rounded-2xl border border-[#DFC9A8] p-5 space-y-2">
              <h2 className="font-display font-bold text-base text-[#8A2E1C]">{p.title}</h2>
              <p className="text-xs sm:text-sm text-[#4B362A] leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>
        <div className="bg-[#FFFBF4] rounded-2xl border border-[#DFC9A8] p-5 text-xs text-[#5C4033] space-y-1">
          <strong className="text-[#3A2115] block">{lang === 'bn' ? 'সততার সাথে সীমাবদ্ধতা প্রকাশ:' : 'Disclosed Security & Integration Limits:'}</strong>
          <p>
            {lang === 'bn'
              ? 'ডেমো মোডে (VITE_DEMO_MODE=true) ব্রাউজার স্যান্ডবক্স ব্যবহৃত হয় যা প্রোডাকশন Supabase Auth/RLS-এর বিকল্প নয়। এছাড়াও ম্যানুয়াল বিকাশ/নগদ TrxID যাচাই বিক্রেতার মানবিক কনফার্মেশনের ওপর নির্ভরশীল — কোনো ব্যাংক API নেই।'
              : 'When VITE_DEMO_MODE=true, browser sandbox state simulates workflows and does not substitute for deployed Supabase Auth/RLS. Manual bKash/Nagad verification relies on seller reconciliation with no bank gateway API.'}
          </p>
        </div>
      </div>
    </StorefrontLayout>
  );
}

// 7. /architecture — Static SPA + Supabase Only + Trust Boundaries + AI Chain
export function ArchitecturePage() {
  const { lang } = useKutiro();
  return (
    <StorefrontLayout>
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-3">
          <div className="text-xs font-semibold text-[#8A2E1C] flex items-center gap-1.5">
            <Layers className="w-4 h-4" /> <span>{lang === 'bn' ? 'সিস্টেম আর্কিটেকচার (/architecture)' : 'System Architecture & Trust Boundaries (/architecture)'}</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
            {lang === 'bn' ? 'স্ট্যাটিক React SPA (Vercel) + একমাত্র ব্যাকএন্ড Supabase' : 'Static React 19 Vite SPA on Vercel + Supabase-Only Backend'}
          </h1>
          <p className="text-sm text-[#5C4033]">
            {lang === 'bn'
              ? 'কোনো Express/Node সার্ভার, server.ts, Firebase বা Vercel API রুট নেই। ব্রাউজার সরাসরি Supabase JS (RLS) এবং Edge Functions ব্যবহার করে।'
              : 'Zero Express/Node server, zero server.ts, zero Firebase, zero Vercel API routes. Browser communicates strictly with Supabase RLS views and Edge Functions.'}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 space-y-4">
          <h2 className="font-display font-bold text-lg">{lang === 'bn' ? 'ডেটা প্রবাহ ও ট্রাস্ট বাউন্ডারি' : 'Data Flow & Trust Boundaries'}</h2>
          <pre className="p-4 rounded-2xl bg-[#3A2115] text-[#FFF7E9] text-xs font-mono overflow-x-auto leading-relaxed">{`[Browser: Static React 19 + Vite + Tailwind SPA (Vercel CDN + vercel.json rewrites)]
   │  Env vars ONLY: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, VITE_DEMO_MODE
   │
   ├── Public Reads ──────────────► Supabase Allow-Listed Views (anon)
   │                                (public_sellers_view, public_products_view,
   │                                 public_reviews_view, public_audit_summary_view)
   │
   ├── Auth & Scoped Reads ───────► Supabase Auth JWT + PostgreSQL RLS (26 base tables)
   │                                (buyer-own, seller-own, reseller-attributed, admin)
   │
   └── Privileged Writes & AI ────► Supabase Edge Functions (Deno runtime)
                                     ├── place-shop-order ──► RPC place_shop_order (FOR UPDATE)
                                     ├── review-manual-payment ──► RPC review_manual_payment
                                     ├── record-cod-collection ──► RPC record_cod_collection
                                     ├── guest-track (rate-limited, minimal non-PII)
                                     └── ai-router (3 isolated agents)
                                          └─► Groq ─► OpenRouter ─► Gemini ─► Non-AI Fallback
                                              (Secrets ONLY in Supabase Edge Function secrets)`}</pre>
        </div>
      </div>
    </StorefrontLayout>
  );
}

// 12. /documentation — Build-matched technical docs
export function DocumentationPage() {
  const { lang } = useKutiro();
  return (
    <StorefrontLayout>
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-2">
          <div className="text-xs font-semibold text-[#8A2E1C] flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" /> <span>{lang === 'bn' ? 'বিল্ড-ম্যাচড টেকনিক্যাল ডকুমেন্টেশন (/documentation)' : 'Build-Matched Technical Documentation (/documentation)'}</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
            {lang === 'bn' ? 'স্কিমা, মাইগ্রেশন, এজ ফাংশন ও ডিপ্লয়মেন্ট গাইড' : 'Schema, Migrations, Edge Functions & Deployment Guide'}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div className="bg-white rounded-2xl border border-[#DFC9A8] p-5 space-y-2">
            <h2 className="font-display font-bold text-base text-[#8A2E1C]">Ordered SQL Migrations (/supabase/migrations)</h2>
            <ul className="list-disc pl-5 space-y-1 font-mono text-[#4B362A]">
              <li>0001_initial_schema.sql — 26 tables, strict enums, FKs, indexes, append-only triggers</li>
              <li>0002_rls_and_views.sql — RLS on all tables, 4 anon allow-listed views, product-media bucket</li>
              <li>0003_rpcs_and_ledgers.sql — SECURITY DEFINER RPCs (fixed search_path, authenticated-only)</li>
              <li>0004_seed_demo_data.sql — Settings & isolated demo provisioning reference</li>
            </ul>
          </div>
          <div className="bg-white rounded-2xl border border-[#DFC9A8] p-5 space-y-2">
            <h2 className="font-display font-bold text-base text-[#8A2E1C]">Supabase Edge Functions (/supabase/functions)</h2>
            <ul className="list-disc pl-5 space-y-1 font-mono text-[#4B362A]">
              <li>_shared/providers.ts — Groq → OpenRouter → Gemini → Non-AI Fallback</li>
              <li>ai-router — seller_assistant, shop_support, copy_subagent</li>
              <li>place-shop-order — Single-seller atomic checkout</li>
              <li>review-manual-payment — Seller bKash/Nagad verification</li>
              <li>record-cod-collection — Authorized COD collection</li>
              <li>guest-track — Rate-limited order# + phone verification</li>
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DFC9A8] p-6 space-y-3">
          <h2 className="font-display font-bold text-base text-[#8A2E1C]">Vercel & Supabase Deploy Checklist</h2>
          <pre className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8D7BE] text-xs font-mono overflow-x-auto">{`# 1. Verify frontend build (no secrets required)
npm ci
npm run typecheck
npm run build

# 2. Push Supabase schema & deploy Edge Functions
supabase login
supabase link --project-ref <YOUR_PROJECT_REF>
supabase db push
supabase secrets set GROQ_API_KEY=... OPENROUTER_API_KEY=... GEMINI_API_KEY=...
supabase functions deploy ai-router place-shop-order review-manual-payment record-cod-collection guest-track

# 3. Vercel Project Settings
# Preset: Vite | Root: / | Install: npm ci | Build: npm run build | Output: dist
# Vercel Env ONLY: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, VITE_DEMO_MODE=false (after tests pass)`}</pre>
        </div>
      </div>
    </StorefrontLayout>
  );
}
