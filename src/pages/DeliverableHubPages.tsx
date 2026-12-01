import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Copy, FileText, Shield, ShieldCheck, Users } from 'lucide-react';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { VERBATIM_PROMPT } from '../data/verbatimPrompt';
import { districtLabel, formatDateShort } from '../lib/i18n';
import { useKutiro } from '../lib/store';

// 1. /app Hub (Never default `/` — central directory of all routes & deliverables)
export function AppHubPage() {
  const { lang, isDemoMode } = useKutiro();
  const sections = [
    {
      titleBn: 'পাবলিক স্টোরফ্রন্ট ও ক্রেতা যাত্রা',
      titleEn: 'Public Storefront & Buyer Flows',
      links: [
        { to: '/', label: '/ — Storefront Home (কুটিরো)' },
        { to: '/sellers', label: '/sellers — All 10 Artisan Shops' },
        { to: '/shop/ayeshas-boutique', label: '/shop/ayeshas-boutique — Sample Shop' },
        { to: '/product/p-201', label: '/product/p-201 — Sample Product PDP' },
        { to: '/search', label: '/search — Bangla / English / Banglish Search' },
        { to: '/cart', label: '/cart — Per-Shop Grouped Cart' },
        { to: '/checkout', label: '/checkout — Per-Shop Checkout Selector' },
        { to: '/orders/track', label: '/orders/track — Guest Order Tracking' },
        { to: '/live/live-1', label: '/live/live-1 — Facebook Live Companion' },
      ],
    },
    {
      titleBn: 'প্রবেশ, ভূমিকা ও রিসেলার আমন্ত্রণ',
      titleEn: 'Authentication & Role Workspaces',
      links: [
        { to: '/login', label: '/login — Exact 3-Card Role Chooser' },
        { to: '/register', label: '/register — Buyer / Seller Signup' },
        { to: '/reseller/login', label: '/reseller/login — Reseller Access' },
        { to: '/invite/KUTIRO-INV-2026-AYESHA', label: '/invite/:token — Active Reseller Invite' },
        { to: '/account/orders', label: '/account/orders — Buyer Orders' },
        { to: '/seller/dashboard', label: '/seller/dashboard — Seller Dashboard (14 routes)' },
        { to: '/reseller/dashboard', label: '/reseller/dashboard — Reseller Attribution' },
      ],
    },
    {
      titleBn: '১২টি পাবলিক ডেলিভারেবল',
      titleEn: 'All 12 Public Deliverables',
      links: [
        { to: '/app', label: '/app — Application Hub (this page)' },
        { to: '/demo-user', label: '/demo-user — Buyer / Seller / Reseller Chooser' },
        { to: '/demo-admin', label: '/demo-admin — Admin Sandbox Launcher' },
        { to: '/admin', label: '/admin — Safe Overview / Admin Console' },
        { to: '/data', label: '/data — Data Model, RLS & Privacy' },
        { to: '/security', label: '/security — Threat Model & Safeguards' },
        { to: '/architecture', label: '/architecture — Static SPA + Supabase Architecture' },
        { to: '/presentation', label: '/presentation — Slide Presentation' },
        { to: '/pitchdeck', label: '/pitchdeck — Investor / Jury Pitch Deck' },
        { to: '/audit', label: '/audit — Public Redacted Audit & Accountability' },
        { to: '/prompt', label: '/prompt — Verbatim Build Prompt' },
        { to: '/documentation', label: '/documentation — Build-Matched Technical Docs' },
      ],
    },
  ];

  return (
    <StorefrontLayout>
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-2">
          <div className="text-xs font-mono text-[#8A2E1C] font-semibold">
            {isDemoMode ? 'MODE: DEMO · SYNTHETIC DATA' : 'MODE: PRODUCTION · SUPABASE'}
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#3A2115]">
            {lang === 'bn' ? 'কুটিরো (Kutiro) — অ্যাপ্লিকেশন হাব' : 'Kutiro — Application & Deliverables Hub'}
          </h1>
          <p className="text-sm text-[#5C4033]">
            {lang === 'bn'
              ? 'প্রথম ভিজিট ও / রুট সবসময় পাবলিক স্টোরফ্রন্ট দেখায়; /app হলো সকল রুট ও ১২টি ডেলিভারেবলের কেন্দ্রীয় তালিকা।'
              : 'Root / always loads the public storefront; /app serves as a navigable directory of every route and deliverable.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {sections.map((sec) => (
            <div key={sec.titleEn} className="bg-white rounded-2xl border border-[#E8D7BE] p-5 space-y-3">
              <h2 className="font-display font-bold text-lg text-[#8A2E1C]">{lang === 'bn' ? sec.titleBn : sec.titleEn}</h2>
              <ul className="space-y-2 text-xs sm:text-sm">
                {sec.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-[#3A2115] hover:text-[#8A2E1C] hover:underline flex items-center justify-between gap-2">
                      <span>{l.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </StorefrontLayout>
  );
}

// 2. /demo-user — One-click sandbox chooser (5 buyers, 10 sellers, 1 reseller; never passwords)
export function DemoUserPage() {
  const { lang, profiles, loginAsDemoProfile } = useKutiro();
  const navigate = useNavigate();

  const buyers = profiles.filter((p) => p.role === 'buyer');
  const sellers = profiles.filter((p) => p.role === 'seller');
  const resellers = profiles.filter((p) => p.role === 'reseller');

  const pick = (id: string, target: string) => {
    const r = loginAsDemoProfile(id);
    if (r.ok) navigate(target);
  };

  return (
    <StorefrontLayout>
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115] flex items-center gap-2">
            <Users className="w-6 h-6 text-[#8A2E1C]" />
            <span>{lang === 'bn' ? 'ডেমো ইউজার স্যান্ডবক্স (পাসওয়ার্ড ছাড়া এক-ক্লিক)' : 'Demo User Sandbox Chooser (One-Click, No Passwords)'}</span>
          </h1>
          <p className="text-sm text-[#5C4033]">
            {lang === 'bn'
              ? 'যেকোনো অ্যাকাউন্টে ক্লিক করলে পূর্বের সেশন সাইন-আউট ও স্কোপড ক্যাশ মুছে নতুন ভূমিকায় প্রবেশ করবে।'
              : 'Selecting an account signs out any existing session, clears scoped caches, and signs in with isolated role permissions.'}
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="font-display font-bold text-xl text-[#8A2E1C]">{lang === 'bn' ? 'ক্রেতা (৫টি নমুনা অ্যাকাউন্ট)' : 'Buyers (5 Demo Accounts)'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {buyers.map((b) => (
              <button key={b.id} type="button" onClick={() => pick(b.id, '/')} className="text-left p-4 rounded-2xl bg-white border border-[#DFC9A8] hover:border-[#8A2E1C] cursor-pointer space-y-1">
                <div className="font-semibold text-sm">{lang === 'bn' ? b.fullNameBn : b.fullName}</div>
                <div className="text-[11px] font-mono text-[#6E5041] truncate">{b.email}</div>
                <div className="text-xs text-[#1B5E4B]">{districtLabel(b.district, lang)}</div>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display font-bold text-xl text-[#8A2E1C]">{lang === 'bn' ? 'বিক্রেতা (১০টি দোকান — প্রতি দোকানে ১টি)' : 'Sellers (10 Shops — One per Shop)'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {sellers.map((s) => (
              <button key={s.id} type="button" onClick={() => pick(s.id, '/seller/dashboard')} className="text-left p-4 rounded-2xl bg-white border border-[#DFC9A8] hover:border-[#8A2E1C] cursor-pointer space-y-1">
                <div className="font-bold text-sm text-[#8A2E1C]">{lang === 'bn' ? s.shopNameBn : s.shopNameEn}</div>
                <div className="text-xs">{lang === 'bn' ? s.fullNameBn : s.fullName}</div>
                <div className="text-[11px] font-mono text-[#6E5041] truncate">{s.email}</div>
                <div className="text-[11px] text-[#6E5041]">{districtLabel(s.district, lang)}</div>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display font-bold text-xl text-[#8A2E1C]">{lang === 'bn' ? 'রিসেলার (১টি নমুনা অ্যাকাউন্ট)' : 'Reseller (1 Demo Account)'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {resellers.map((r) => (
              <button key={r.id} type="button" onClick={() => pick(r.id, '/reseller/dashboard')} className="text-left p-4 rounded-2xl bg-white border border-[#DFC9A8] hover:border-[#8A2E1C] cursor-pointer flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm">{lang === 'bn' ? r.fullNameBn : r.fullName}</div>
                  <div className="text-xs font-mono text-[#6E5041]">{r.email} · {districtLabel(r.district, lang)}</div>
                </div>
                <span className="text-xs font-semibold text-[#8A2E1C]">Enter →</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </StorefrontLayout>
  );
}

// 3. /demo-admin — Dedicated Admin sandbox launcher
export function DemoAdminPage() {
  const { lang, profiles, loginAsDemoProfile } = useKutiro();
  const navigate = useNavigate();
  const admin = profiles.find((p) => p.role === 'admin');

  return (
    <StorefrontLayout>
      <div className="max-w-xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8A2E1C]">
            <Shield className="w-4 h-4" />
            <span>DEMO · SANDBOX ADMIN ONLY</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
            {lang === 'bn' ? 'ডেমো অ্যাডমিন স্যান্ডবক্স' : 'Demo Admin Sandbox'}
          </h1>
          <p className="text-sm text-[#5C4033]">
            {lang === 'bn'
              ? 'এই ডেমো অ্যাডমিন অ্যাকাউন্টটি শুধুমাত্র স্যান্ডবক্স নমুনা ডেটা (is_demo=true) পরিচালনা করে। কোনো বাস্তব ব্যাংক লেনদেন বা প্রোডাকশন ব্যবহারকারীর ডেটা এতে যুক্ত নয়।'
              : 'Demo Admin controls synthetic sandbox data (is_demo=true) only. No real user PII or real financial transfers exist in this mode.'}
          </p>
          {admin && (
            <div className="p-4 rounded-2xl bg-[#FFF7E9] border border-[#E8D7BE] text-xs font-mono space-y-1">
              <div><strong>Name:</strong> {admin.fullName}</div>
              <div><strong>Email:</strong> {admin.email}</div>
              <div><strong>Scope:</strong> Sandbox Moderation, Commission Settings, Settlements/Payouts, Full Audit</div>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              if (!admin) return;
              const r = loginAsDemoProfile(admin.id);
              if (r.ok) navigate('/admin');
            }}
            className="w-full h-12 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white font-semibold text-sm cursor-pointer"
          >
            {lang === 'bn' ? 'ডেমো অ্যাডমিন হিসেবে প্রবেশ করুন' : 'Enter as Demo Admin'}
          </button>
        </div>
      </div>
    </StorefrontLayout>
  );
}

// 10. /audit — Accountability + STRICTLY REDACTED public view (event_type, actor_role, shop_slug, status, time ONLY!)
export function AuditPage() {
  const { lang, auditLogs, currentUser } = useKutiro();

  return (
    <StorefrontLayout>
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1B5E4B]">
            <ShieldCheck className="w-4 h-4" />
            <span>{lang === 'bn' ? 'স্বচ্ছতা ও জবাবদিহিতা · অ্যাপেন্ড-অনলি অডিট' : 'Accountability & Immutable Audit Architecture'}</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
            {lang === 'bn' ? 'কুটিরো অডিট লগ ও লেজার নীতিমালা' : 'Kutiro Audit Log & Ledger Accountability'}
          </h1>
          <p className="text-sm text-[#5C4033] leading-relaxed">
            {lang === 'bn'
              ? 'ভূমিকা পরিবর্তন, দোকান অনুমোদন, মডারেশন, স্টক রিস্টক, অর্ডার, ম্যানুয়াল পেমেন্ট যাচাই, শিপমেন্ট, এআই কপি অনুমোদন, কমিশন/পেআউট, রিটার্ন ও সেটিংস পরিবর্তন অপরিবর্তনীয়ভাবে নথিভুক্ত হয়। পাবলিক ভিউতে কোনো PII, মেসেজ, টাকার অঙ্ক, TrxID, টোকেন বা ব্যক্তিগত নোট দেখানো হয় না।'
              : 'Every privileged event (roles, approvals, moderation, stock/orders/payments/shipping, AI approvals, commissions/payouts, returns/refunds, privacy export/deletion, settings) is recorded append-only with correlation IDs. Public view shows ONLY redacted metadata — never PII, messages, amounts, TrxIDs, tokens, or notes.'}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#FFF7E9] border border-[#E8D7BE]">
              <strong className="text-[#8A2E1C] block mb-1">{lang === 'bn' ? 'অ্যাপেন্ড-অনলি ও রিভার্সাল' : 'Append-Only & Reversals'}</strong>
              <span>{lang === 'bn' ? 'payment_events, commission_entries, payout_events ও audit_logs এডিট বা ডিলিট করা নিষিদ্ধ (DB ট্রিগার); সংশোধন হয় লিংকড রিভার্সাল এন্ট্রির মাধ্যমে।' : 'Database triggers block UPDATE/DELETE on ledgers; corrections use linked negative reversal rows.'}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#FFF7E9] border border-[#E8D7BE]">
              <strong className="text-[#8A2E1C] block mb-1">{lang === 'bn' ? 'পাবলিক রিড্যাকশন সীমা' : 'Public Redaction Guarantee'}</strong>
              <span>{lang === 'bn' ? 'পাবলিক ভিউ (public_audit_summary_view) কেবল ইভেন্ট টাইপ, অ্যাক্টর রোল, শপ স্লাগ, স্ট্যাটাস ও সময় দেখায়।' : 'public_audit_summary_view exposes only event_type, actor_role, shop_slug, status, and timestamp.'}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#FFF7E9] border border-[#E8D7BE]">
              <strong className="text-[#8A2E1C] block mb-1">{lang === 'bn' ? 'সংরক্ষণকাল ও অ্যাডমিন অ্যাক্সেস' : 'Retention & Admin Access'}</strong>
              <span>{lang === 'bn' ? 'আর্থিক/অডিট রেকর্ড কমপক্ষে ৩৬৫ দিন সংরক্ষিত; পূর্ণ ফিল্টার ও কোরিলেশন আইডি কেবল ভেরিফায়েড অ্যাডমিনের জন্য।' : 'Audit & financial entries retained ≥365 days; full filterable logs restricted to verified Admin (/admin).'}</span>
            </div>
          </div>
          {currentUser?.role === 'admin' && (
            <Link to="/admin" className="inline-flex h-9 px-4 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold items-center">
              {lang === 'bn' ? 'পূর্ণ অ্যাডমিন অডিট ফিল্টারে যান →' : 'Open Full Admin Audit Filters →'}
            </Link>
          )}
        </div>

        {/* Strictly Redacted Public Table — ONLY 5 allowed fields! */}
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#3A2115]">
              {lang === 'bn' ? 'পাবলিক রিড্যাক্টেড অডিট সারসংক্ষেপ' : 'Public Redacted Audit Summary'}
            </h2>
            <span className="text-[11px] font-mono text-[#1B5E4B]">NO PII · NO AMOUNTS · NO TRXIDS</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E8D7BE] text-[#6E5041]">
                  <th className="py-2.5 pr-4">{lang === 'bn' ? 'ইভেন্ট টাইপ' : 'Event Type'}</th>
                  <th className="py-2.5 pr-4">{lang === 'bn' ? 'অ্যাক্টর রোল' : 'Actor Role'}</th>
                  <th className="py-2.5 pr-4">{lang === 'bn' ? 'দোকান স্লাগ' : 'Shop Slug'}</th>
                  <th className="py-2.5 pr-4">{lang === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                  <th className="py-2.5">{lang === 'bn' ? 'সময়' : 'Timestamp'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4E9D6] font-mono text-xs">
                {auditLogs.slice(0, 30).map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 font-semibold text-[#8A2E1C]">{log.eventType}</td>
                    <td className="py-2.5 pr-4">{log.actorRole}</td>
                    <td className="py-2.5 pr-4">{log.shopSlug ?? 'platform'}</td>
                    <td className="py-2.5 pr-4 text-[#1B5E4B]">{log.status}</td>
                    <td className="py-2.5 text-[#6E5041]">{formatDateShort(log.createdAt, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}

// 11. /prompt — Exact verbatim prompt
export function PromptPage() {
  const { lang } = useKutiro();
  const [copied, setCopied] = useState(false);

  return (
    <StorefrontLayout>
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-5">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display font-bold text-2xl text-[#3A2115] flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#8A2E1C]" />
              <span>{lang === 'bn' ? 'মূল বিল্ড প্রম্পট (অবিকল / Verbatim)' : 'Original Build Prompt (Verbatim)'}</span>
            </h1>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(VERBATIM_PROMPT);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="h-9 px-4 rounded-full bg-[#FFF7E9] border border-[#DFC9A8] text-xs font-semibold text-[#8A2E1C] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#1B5E4B]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Verbatim Prompt'}</span>
            </button>
          </div>
          <pre className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8D7BE] text-xs leading-relaxed whitespace-pre-wrap font-mono text-[#3A2115] overflow-x-auto">
            {VERBATIM_PROMPT}
          </pre>
        </div>
      </div>
    </StorefrontLayout>
  );
}
