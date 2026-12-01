import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Download,
  Plus,
  Radio,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ShareButtonRow } from '../components/ShareButtonRow';
import { invokeKutiroAi } from '../lib/aiEngine';
import { BD_DISTRICTS, districtLabel, formatDateShort, formatNumber, formatTaka } from '../lib/i18n';
import { useKutiro } from '../lib/store';
import { AiAgentKind, Seller } from '../types/kutiro';
import { SellerSection } from './SellerWorkspacePage';

interface Props {
  section: SellerSection;
  seller: Seller;
  onToast: (msg: string) => void;
}

export function SellerAdvancedSection({ section, seller, onToast }: Props) {
  const {
    lang,
    currentUser,
    products,
    orders,
    liveSessions,
    resellerInvites,
    resellers,
    commissions,
    settlementPayouts,
    knowledgeEntries,
    agentMemory,
    marketingContent,
    createLiveSession,
    captureLiveComment,
    createResellerInvite,
    approveReseller,
    addKnowledgeEntry,
    toggleKnowledgeApproval,
    saveAgentMemory,
    clearOwnerMemory,
    saveMarketingDraft,
    approveMarketingDraft,
    createSettlementOrPayoutAttempt,
    getSellerSettlementProjection,
    updateSellerProfile,
    exportCurrentUserDataJson,
  } = useKutiro();

  const shopProducts = products.filter((p) => p.sellerId === seller.id);
  const shopOrders = orders.filter((o) => o.sellerId === seller.id);
  const shopLive = liveSessions.filter((ls) => ls.sellerId === seller.id);
  const shopInvites = resellerInvites.filter((i) => i.sellerId === seller.id);
  const shopResellers = resellers.filter((r) => r.sellerId === seller.id);
  const shopKb = knowledgeEntries.filter((k) => k.sellerId === seller.id);
  const myMemory = agentMemory.filter((m) => m.ownerId === currentUser?.id);
  const shopMarketing = marketingContent.filter((m) => m.sellerId === seller.id);
  const shopComms = commissions.filter((c) => c.entryKind === 'platform_commission' && c.sellerId === seller.id);
  const shopSettlements = settlementPayouts.filter((sp) => sp.direction === 'seller_to_platform' && sp.sellerId === seller.id);
  const settlementProj = getSellerSettlementProjection(seller.id);

  // Live form
  const [liveTitleBn, setLiveTitleBn] = useState('');
  const [liveUrl, setLiveUrl] = useState('https://www.facebook.com/live');
  const [viewerName, setViewerName] = useState('');
  const [viewerComment, setViewerComment] = useState('');

  // Reseller invite form
  const [inviteRate, setInviteRate] = useState('8');

  // KB & Memory & AI Studio
  const [kbTopic, setKbTopic] = useState('');
  const [kbQ, setKbQ] = useState('');
  const [kbABn, setKbABn] = useState('');
  const [memKey, setMemKey] = useState('brand_tone');
  const [memVal, setMemVal] = useState('');
  const [aiAgent, setAiAgent] = useState<AiAgentKind>('seller_assistant');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiOut, setAiOut] = useState<{ text: string; meta: string; requiresApproval: boolean } | null>(null);

  // Marketing Copy form
  const [copyChannel, setCopyChannel] = useState<'facebook_post' | 'whatsapp_draft' | 'story_caption'>('facebook_post');
  const [copyProdId, setCopyProdId] = useState(shopProducts[0]?.id || '');

  // Settlement attempt
  const [settleAmt, setSettleAmt] = useState('');
  const [settleRef, setSettleRef] = useState('');

  // Analytics timeframe
  const [daysWindow, setDaysWindow] = useState<7 | 30>(30);

  // Settings 4-step Bangla onboarding
  const [shopNameBn, setShopNameBn] = useState(seller.shopNameBn);
  const [shopNameEn, setShopNameEn] = useState(seller.shopNameEn);
  const [district, setDistrict] = useState(seller.district);
  const [bkash, setBkash] = useState(seller.bkashNumber);
  const [nagad, setNagad] = useState(seller.nagadNumber);
  const [storyBn, setStoryBn] = useState(seller.storyBn);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(seller.onboardingStep);
  const [exportJson, setExportJson] = useState<string | null>(null);

  // 1. FACEBOOK LIVE COMPANION
  if (section === 'live') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-4">
          <div>
            <h2 className="font-display font-bold text-xl flex items-center gap-2">
              <Radio className="w-5 h-5 text-[#8A2E1C]" />
              <span>{lang === 'bn' ? 'ফেসবুক লাইভ শিডিউল ও কমেন্ট ক্যাপচার' : 'Facebook Live Schedule & Manual Comment Capture'}</span>
            </h2>
            <p className="text-xs text-[#6E5041] mt-0.5">
              {lang === 'bn'
                ? 'কোনো ভিডিও হোস্টিং বা অটো-ফেসবুক স্ক্র্যাপিং নয় — লাইভ লিংক শেয়ার, পণ্য পিন ও ম্যানুয়ালি ক্রেতার কমেন্ট নোট রাখুন।'
                : 'No hosted stream or auto-ingestion — schedule/share your Facebook Live link, pin items, and capture viewer comments manually.'}
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!liveTitleBn.trim()) return;
              createLiveSession({
                sellerId: seller.id,
                titleBn: liveTitleBn,
                titleEn: liveTitleBn,
                facebookLiveUrl: liveUrl,
                scheduledAt: new Date(Date.now() + 86400_000).toISOString(),
                pinnedProductIds: shopProducts.slice(0, 3).map((p) => p.id),
              });
              setLiveTitleBn('');
              onToast(lang === 'bn' ? 'নতুন ফেসবুক লাইভ সেশন তৈরি হয়েছে!' : 'Live session scheduled!');
            }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            <input required value={liveTitleBn} onChange={(e) => setLiveTitleBn(e.target.value)} placeholder={lang === 'bn' ? 'লাইভের শিরোনাম *' : 'Live Session Title *'} className="h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
            <input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="Facebook Live URL" className="h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
            <button type="submit" className="h-10 px-4 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer">
              {lang === 'bn' ? 'লাইভ সেশন তৈরি করুন' : 'Schedule Live Companion'}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          {shopLive.map((ls) => (
            <div key={ls.id} className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-base">{lang === 'bn' ? ls.titleBn : ls.titleEn}</h3>
                  <div className="text-xs text-[#6E5041]">{ls.status} · {formatDateShort(ls.scheduledAt, lang)}</div>
                </div>
                <Link to={`/live/${ls.id}`} className="h-9 px-4 rounded-full bg-[#FFF7E9] border border-[#DFC9A8] text-xs font-semibold text-[#8A2E1C] inline-flex items-center">
                  {lang === 'bn' ? 'পাবলিক লাইভ পেজ' : 'Open Public Live Page'}
                </Link>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const r = captureLiveComment(ls.id, viewerName, viewerComment);
                  if (r.ok) {
                    setViewerName('');
                    setViewerComment('');
                    onToast(lang === 'bn' ? 'কমেন্ট সংরক্ষিত হয়েছে — অর্ডার ট্যাবে কনভার্ট করুন।' : 'Comment captured!');
                  }
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input value={viewerName} onChange={(e) => setViewerName(e.target.value)} placeholder={lang === 'bn' ? 'ভিউয়ারের নাম' : 'Viewer Name'} className="h-9 px-3 rounded-xl border border-neutral-200 text-xs sm:w-44" />
                <input value={viewerComment} onChange={(e) => setViewerComment(e.target.value)} placeholder={lang === 'bn' ? 'লাইভ কমেন্ট (যেমন: লাল শাড়ি ১ পিস, উত্তরা, 017...)' : 'Manual captured comment...'} className="flex-1 h-9 px-3 rounded-xl border border-neutral-200 text-xs" />
                <button type="submit" className="h-9 px-4 rounded-full bg-[#1B5E4B] text-white text-xs font-semibold cursor-pointer">
                  {lang === 'bn' ? 'কমেন্ট সংরক্ষণ' : 'Capture Note'}
                </button>
              </form>
              {ls.capturedNotes.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  {ls.capturedNotes.map((n) => (
                    <div key={n.id} className="p-2.5 rounded-xl bg-[#FAF8F5] flex justify-between gap-2">
                      <span><strong>{n.viewerName}:</strong> {n.comment}</span>
                      <Link to="/seller/orders" className="text-[#8A2E1C] font-semibold underline shrink-0">
                        {lang === 'bn' ? 'অর্ডারে নিন' : 'To Order'}
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 2. RESELLERS & ONE-TIME INVITES
  if (section === 'resellers') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-4">
          <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'রিসেলার আমন্ত্রণ লিংক (এককালীন ও মেয়াদযুক্ত)' : 'One-Time Expiring Reseller Invites'}</h2>
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-semibold">{lang === 'bn' ? 'কমিশন রেট (%):' : 'Commission Rate (%):'}</label>
            <input type="number" min={1} max={35} value={inviteRate} onChange={(e) => setInviteRate(e.target.value)} className="w-20 h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
            <button
              type="button"
              onClick={() => {
                const r = createResellerInvite(seller.id, Number(inviteRate) / 100, 7);
                if (r.ok && r.data) {
                  onToast(lang === 'bn' ? `নতুন আমন্ত্রণ টোকেন তৈরি: ${r.data.token}` : `Created invite token: ${r.data.token}`);
                }
              }}
              className="h-10 px-5 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'bn' ? 'নতুন আমন্ত্রণ লিংক তৈরি করুন' : 'Generate One-Time Invite'}</span>
            </button>
          </div>
          <div className="space-y-2 text-xs">
            {shopInvites.map((inv) => (
              <div key={inv.id} className="p-3 rounded-xl bg-[#FAF8F5] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-[#8A2E1C]">{inv.token}</span>
                  <span className="ml-2 text-[#6E5041]">
                    {Math.round(inv.commissionRate * 100)}% · {inv.usedBy ? 'Used' : new Date(inv.expiresAt).getTime() < Date.now() ? 'Expired' : 'Active'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(`${window.location.origin}/invite/${inv.token}`);
                    onToast(lang === 'bn' ? 'আমন্ত্রণ লিংক কপি হয়েছে!' : 'Invite URL copied!');
                  }}
                  className="h-8 px-3 rounded-full border border-neutral-200 bg-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> {lang === 'bn' ? 'লিংক কপি' : 'Copy URL'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
          <h3 className="font-display font-bold text-lg">{lang === 'bn' ? 'যুক্ত রিসেলার ও অনুমোদন' : 'Linked Resellers & Approval'}</h3>
          {shopResellers.length === 0 ? (
            <p className="text-xs text-[#6E5041]">{lang === 'bn' ? 'এখনও কোনো রিসেলার যুক্ত হয়নি।' : 'No resellers linked yet.'}</p>
          ) : (
            <div className="space-y-2.5">
              {shopResellers.map((r) => (
                <div key={r.id} className="p-3.5 rounded-xl border border-neutral-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs space-y-0.5">
                    <div className="font-semibold text-sm">{r.resellerName} ({r.resellerEmail})</div>
                    <div className="font-mono text-[#6E5041]">Code: {r.referralCode} · Rate: {Math.round(r.commissionRate * 100)}%</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      approveReseller(r.id, !r.isApproved);
                      onToast(r.isApproved ? 'Reseller suspended.' : 'Reseller approved!');
                    }}
                    className={`h-9 px-4 rounded-full text-xs font-semibold cursor-pointer ${
                      r.isApproved ? 'border border-[#991B1B] text-[#991B1B]' : 'bg-[#1B5E4B] text-white'
                    }`}
                  >
                    {r.isApproved ? (lang === 'bn' ? 'স্থগিত করুন' : 'Suspend') : lang === 'bn' ? 'অনুমোদন দিন' : 'Approve Reseller'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. AI STUDIO + KNOWLEDGE BASE + OWNER MEMORY
  if (section === 'knowledge') {
    return (
      <div className="space-y-6">
        {/* Interactive 3-Agent Scoped AI Console */}
        <div className="bg-white rounded-2xl border border-[#DFC9A8] p-5 space-y-4">
          <div>
            <h2 className="font-display font-bold text-xl flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#8A2E1C]" />
              <span>{lang === 'bn' ? 'কুটিরো ৩-এজেন্ট এআই রাউটার (Groq → OpenRouter → Gemini → Non-AI)' : 'Kutiro 3-Agent AI Router (Edge Function + Non-AI Fallback)'}</span>
            </h2>
            <p className="text-xs text-[#6E5041]">
              {lang === 'bn'
                ? 'তিনটি আলাদা স্কোপড এজেন্ট পরীক্ষা করুন। কোনো এআই চাবি না থাকলে লেবেলযুক্ত নন-এআই ডেটার্মিনিস্টিক টেমপ্লেটে কাজ চলে।'
                : 'Test all three isolated agents. Without LLM secrets configured, deterministic non-AI templates run transparently.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {([
              ['seller_assistant', lang === 'bn' ? '১. সেলার অ্যাসিস্ট্যান্ট' : '1. Seller Assistant'],
              ['shop_support', lang === 'bn' ? '২. শপ সাপোর্ট (ক্রেতা)' : '2. Shop Support (Buyer)'],
              ['copy_subagent', lang === 'bn' ? '৩. কপি সাব-এজেন্ট' : '3. Copy Sub-Agent'],
            ] as [AiAgentKind, string][]).map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                onClick={() => setAiAgent(kind)}
                className={`h-9 px-4 rounded-full text-xs font-semibold cursor-pointer ${
                  aiAgent === kind ? 'bg-[#8A2E1C] text-white' : 'bg-[#FFF7E9] text-[#3A2115] border border-[#DFC9A8]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!aiPrompt.trim()) return;
              const res = await invokeKutiroAi({
                agent: aiAgent,
                prompt: aiPrompt,
                language: lang,
                seller,
                shopProducts,
                shopOrders,
                knowledgeEntries: shopKb,
                memoryItems: myMemory,
              });
              setAiOut({
                text: res.text,
                meta: `${res.isFallback ? 'Non-AI Fallback' : res.provider} · ${res.model}`,
                requiresApproval: res.requiresSellerApproval,
              });
            }}
            className="flex gap-2"
          >
            <input
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder={lang === 'bn' ? 'প্রশ্ন বা নির্দেশনা লিখুন (যেমন: আমার স্টক সারাংশ দাও / ডেলিভারি চার্জ কত?)' : 'Enter prompt for selected agent...'}
              className="flex-1 h-11 px-4 rounded-full border border-neutral-200 text-sm"
            />
            <button type="submit" className="h-11 px-5 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer">
              {lang === 'bn' ? 'চালান' : 'Invoke'}
            </button>
          </form>

          {aiOut && (
            <div className="p-4 rounded-2xl bg-[#FFF7E9] border border-[#E8D7BE] space-y-2 text-sm">
              <div className="whitespace-pre-line">{aiOut.text}</div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#6E5041] pt-2 border-t border-[#E8D7BE]">
                <span>{aiOut.meta}</span>
                {aiOut.requiresApproval && (
                  <button
                    type="button"
                    onClick={() => {
                      const saved = saveMarketingDraft({
                        sellerId: seller.id,
                        productId: shopProducts[0]?.id ?? null,
                        channel: 'facebook_post',
                        language: lang,
                        draftText: aiOut.text,
                        providerLabel: aiOut.meta,
                      });
                      if (saved.ok && saved.data) {
                        approveMarketingDraft(saved.data.id);
                        onToast(lang === 'bn' ? 'খসড়া অনুমোদিত ও অডিট লগে সংরক্ষিত হয়েছে।' : 'Draft approved & audited.');
                      }
                    }}
                    className="h-7 px-3 rounded-full bg-[#1B5E4B] text-white font-sans font-semibold cursor-pointer"
                  >
                    {lang === 'bn' ? 'অনুমোদন করে সংরক্ষণ' : 'Approve & Save'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Seller-Approved Knowledge Base */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
            <h3 className="font-display font-bold text-base">{lang === 'bn' ? 'অনুমোদিত শপ নলেজ বেস (FAQ)' : 'Seller-Approved Knowledge Base (FAQ)'}</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!kbQ.trim() || !kbABn.trim()) return;
                addKnowledgeEntry({ sellerId: seller.id, topic: kbTopic || 'General', questionBn: kbQ, answerBn: kbABn, answerEn: kbABn });
                setKbTopic('');
                setKbQ('');
                setKbABn('');
                onToast(lang === 'bn' ? 'FAQ যুক্ত হয়েছে!' : 'FAQ entry added!');
              }}
              className="space-y-2"
            >
              <input value={kbTopic} onChange={(e) => setKbTopic(e.target.value)} placeholder={lang === 'bn' ? 'বিষয় (যেমন: রিটার্ন নীতিমালা)' : 'Topic (e.g. Return Policy)'} className="w-full h-9 px-3 rounded-xl border border-neutral-200 text-xs" />
              <input required value={kbQ} onChange={(e) => setKbQ(e.target.value)} placeholder={lang === 'bn' ? 'প্রশ্ন *' : 'Question *'} className="w-full h-9 px-3 rounded-xl border border-neutral-200 text-xs" />
              <textarea required rows={2} value={kbABn} onChange={(e) => setKbABn(e.target.value)} placeholder={lang === 'bn' ? 'অনুমোদিত উত্তর *' : 'Approved Answer *'} className="w-full p-2.5 rounded-xl border border-neutral-200 text-xs" />
              <button type="submit" className="h-9 px-4 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer">
                {lang === 'bn' ? 'FAQ যোগ করুন' : 'Add Approved FAQ'}
              </button>
            </form>
            <div className="space-y-2 pt-2">
              {shopKb.map((k) => (
                <div key={k.id} className="p-3 rounded-xl bg-[#FAF8F5] text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#8A2E1C]">{k.topic}: {k.questionBn}</span>
                    <button type="button" onClick={() => toggleKnowledgeApproval(k.id)} className="underline text-[11px] cursor-pointer">
                      {k.isApproved ? 'Approved' : 'Hidden'}
                    </button>
                  </div>
                  <p className="text-[#4B362A]">{k.answerBn}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Owner-Isolated Agent Memory */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base">{lang === 'bn' ? 'মালিক-বিচ্ছিন্ন এআই মেমরি' : 'Owner-Isolated AI Memory'}</h3>
              <button
                type="button"
                onClick={() => {
                  clearOwnerMemory();
                  onToast(lang === 'bn' ? 'আপনার এআই মেমরি মুছে ফেলা হয়েছে।' : 'Owner AI memory cleared.');
                }}
                className="text-xs text-[#991B1B] inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> {lang === 'bn' ? 'মেমরি মুছুন' : 'Clear All'}
              </button>
            </div>
            <p className="text-xs text-[#6E5041]">
              {lang === 'bn'
                ? 'শুধুমাত্র অনুমোদিত পছন্দ সংরক্ষণ করে — কখনো ক্রেতার চ্যাট, ফোন বা TrxID সংরক্ষণ করে না।'
                : 'Stores only owner-approved preferences (blocks phone numbers and payment TrxIDs).'}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!memVal.trim()) return;
                const r = saveAgentMemory('copy_subagent', memKey, memVal);
                if (!r.ok) {
                  onToast(r.error || 'Blocked');
                  return;
                }
                setMemVal('');
                onToast(lang === 'bn' ? 'মেমরি সংরক্ষিত হয়েছে।' : 'Preference saved to owner memory.');
              }}
              className="flex gap-2"
            >
              <input value={memKey} onChange={(e) => setMemKey(e.target.value)} className="w-28 h-9 px-2.5 rounded-xl border border-neutral-200 text-xs font-mono" />
              <input value={memVal} onChange={(e) => setMemVal(e.target.value)} placeholder={lang === 'bn' ? 'পছন্দ (যেমন: আন্তরিক বাংলা টোন)' : 'Preference value...'} className="flex-1 h-9 px-3 rounded-xl border border-neutral-200 text-xs" />
              <button type="submit" className="h-9 px-3.5 rounded-full bg-[#1B5E4B] text-white text-xs font-semibold cursor-pointer">Save</button>
            </form>
            <div className="space-y-2">
              {myMemory.map((m) => (
                <div key={m.id} className="p-2.5 rounded-xl bg-[#FAF8F5] text-xs flex justify-between">
                  <span className="font-mono font-semibold text-[#8A2E1C]">{m.memoryKey}</span>
                  <span>{m.memoryValue}</span>
                </div>
              ))}
              {myMemory.length === 0 && <p className="text-xs text-[#6E5041]">{lang === 'bn' ? 'মেমরি খালি।' : 'Memory empty.'}</p>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. MARKETING COPY SUB-AGENT (Approval Required)
  if (section === 'marketing') {
    return (
      <div className="space-y-5">
        <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-4">
          <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'কপি সাব-এজেন্ট — ফেসবুক ও হোয়াটসঅ্যাপ মার্কেটিং' : 'Copy Sub-Agent — Facebook & WhatsApp Drafts'}</h2>
          <p className="text-xs text-[#6E5041]">
            {lang === 'bn'
              ? 'দোকানের অনুমোদিত পণ্যের তথ্য থেকেই খসড়া তৈরি হয়। প্রকাশ বা শেয়ারের আগে বিক্রেতার অনুমোদন বাধ্যতামূলক।'
              : 'Drafted strictly from approved catalog facts. Seller approval is required before publishing or sending.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <select value={copyProdId} onChange={(e) => setCopyProdId(e.target.value)} className="h-10 px-3 rounded-xl border border-neutral-200 bg-white text-sm">
              {shopProducts.map((p) => <option key={p.id} value={p.id}>{lang === 'bn' ? p.nameBn : p.nameEn}</option>)}
            </select>
            <select value={copyChannel} onChange={(e) => setCopyChannel(e.target.value as 'facebook_post' | 'whatsapp_draft' | 'story_caption')} className="h-10 px-3 rounded-xl border border-neutral-200 bg-white text-sm">
              <option value="facebook_post">Facebook Post Caption</option>
              <option value="whatsapp_draft">WhatsApp Broadcast Draft</option>
              <option value="story_caption">Story / Reel Caption</option>
            </select>
            <button
              type="button"
              onClick={async () => {
                const prod = shopProducts.find((p) => p.id === copyProdId) ?? shopProducts[0];
                const res = await invokeKutiroAi({
                  agent: 'copy_subagent',
                  prompt: `Create a ${copyChannel} for ${prod?.nameEn || 'our product'}`,
                  language: lang,
                  seller,
                  shopProducts: prod ? [prod] : shopProducts,
                  memoryItems: myMemory,
                });
                saveMarketingDraft({
                  sellerId: seller.id,
                  productId: prod?.id ?? null,
                  channel: copyChannel,
                  language: lang,
                  draftText: res.text,
                  providerLabel: res.isFallback ? 'non-ai-template' : res.provider,
                });
                onToast(lang === 'bn' ? 'নতুন খসড়া তৈরি হয়েছে — অনুমোদন করুন!' : 'Draft created — review and approve below.');
              }}
              className="h-10 px-5 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer"
            >
              {lang === 'bn' ? 'কপি খসড়া তৈরি করুন' : 'Generate Draft'}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {shopMarketing.map((m) => (
            <div key={m.id} className="bg-white rounded-2xl border border-neutral-200 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[#6E5041]">{m.channel} · {m.providerLabel}</span>
                <span className={`px-2.5 py-0.5 rounded-full font-semibold ${m.isApproved ? 'bg-[#E5F3EE] text-[#1B5E4B]' : 'bg-[#FDF0CD] text-[#7C4D03]'}`}>
                  {m.isApproved ? (lang === 'bn' ? 'অনুমোদিত' : 'Approved') : lang === 'bn' ? 'অনুমোদন বাকি' : 'Pending Approval'}
                </span>
              </div>
              <p className="text-sm whitespace-pre-line text-[#3A2115]">{m.draftText}</p>
              <div className="flex gap-2">
                {!m.isApproved && (
                  <button
                    type="button"
                    onClick={() => {
                      approveMarketingDraft(m.id);
                      onToast(lang === 'bn' ? 'কপি অনুমোদিত হয়েছে!' : 'Copy approved!');
                    }}
                    className="h-8 px-3.5 rounded-full bg-[#1B5E4B] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> {lang === 'bn' ? 'অনুমোদন দিন' : 'Approve Draft'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(m.draftText);
                    onToast(lang === 'bn' ? 'কপি হয়েছে!' : 'Copied!');
                  }}
                  className="h-8 px-3.5 rounded-full border border-neutral-200 text-xs font-semibold cursor-pointer"
                >
                  {lang === 'bn' ? 'টেক্সট কপি' : 'Copy Text'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 5. PLATFORM COMMISSIONS & SELLER -> PLATFORM SETTLEMENTS
  if (section === 'commissions') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-2xl border border-neutral-200 p-4">
            <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'প্ল্যাটফর্ম কমিশন (৫%)' : 'Accrued (5% Delivered)'}</div>
            <div className="text-2xl font-display font-bold tabular-nums mt-1">{formatTaka(settlementProj.earned, lang)}</div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-4">
            <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'রিভার্সড (রিটার্ন)' : 'Reversed'}</div>
            <div className="text-2xl font-display font-bold text-[#991B1B] tabular-nums mt-1">{formatTaka(settlementProj.reversed, lang)}</div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-4">
            <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'পরিশোধিত সেটেলমেন্ট' : 'Settled'}</div>
            <div className="text-2xl font-display font-bold text-[#1B5E4B] tabular-nums mt-1">{formatTaka(settlementProj.settled, lang)}</div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-4">
            <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'বকেয়া প্রদেয়' : 'Outstanding Due'}</div>
            <div className="text-2xl font-display font-bold text-[#8A2E1C] tabular-nums mt-1">{formatTaka(settlementProj.outstanding, lang)}</div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const r = createSettlementOrPayoutAttempt({
              direction: 'seller_to_platform',
              sellerId: seller.id,
              amount: Number(settleAmt),
              referenceNote: settleRef || 'Manual demo settlement submission',
            });
            if (!r.ok) {
              onToast(r.error || 'Error');
              return;
            }
            setSettleAmt('');
            setSettleRef('');
            onToast(lang === 'bn' ? 'সেটেলমেন্ট রিকোয়েস্ট জমা হয়েছে (অ্যাডমিন যাচাইয়ের অপেক্ষায়)।' : 'Settlement attempt submitted for Admin confirmation.');
          }}
          className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3"
        >
          <h3 className="font-display font-bold text-base">
            {lang === 'bn' ? 'বিক্রেতা → প্ল্যাটফর্ম সেটেলমেন্ট জমা (ম্যানুয়াল / ডেমো)' : 'Submit Seller → Platform Settlement (Manual / Demo)'}
          </h3>
          <div className="flex flex-wrap gap-2">
            <input type="number" min={1} max={Math.max(1, settlementProj.outstanding)} required value={settleAmt} onChange={(e) => setSettleAmt(e.target.value)} placeholder={`Max ৳${settlementProj.outstanding}`} className="w-40 h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
            <input value={settleRef} onChange={(e) => setSettleRef(e.target.value)} placeholder={lang === 'bn' ? 'রেফারেন্স নোট / ডেমো TrxID' : 'Reference note / Demo TrxID'} className="flex-1 min-w-[200px] h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
            <button type="submit" disabled={settlementProj.outstanding <= 0} className="h-10 px-5 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer disabled:opacity-50">
              {lang === 'bn' ? 'সেটেলমেন্ট জমা দিন' : 'Submit Settlement'}
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-2.5">
            <h3 className="font-semibold text-sm">{lang === 'bn' ? 'অ্যাপেন্ড-অনলি কমিশন এন্ট্রি' : 'Append-Only Commission Entries'}</h3>
            {shopComms.map((c) => (
              <div key={c.id} className="p-2.5 rounded-xl bg-[#FAF8F5] text-xs flex justify-between tabular-nums">
                <div>
                  <div className="font-mono font-semibold">{c.orderNumber}</div>
                  <div className="text-[#6E5041]">{c.platformStatus} · base {formatTaka(c.baseItemSubtotal, lang)} × {Math.round(c.rateSnapshot * 100)}%</div>
                </div>
                <span className={`font-bold ${c.amount < 0 ? 'text-[#991B1B]' : 'text-[#8A2E1C]'}`}>{c.amount > 0 ? '+' : ''}{formatTaka(c.amount, lang)}</span>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-2.5">
            <h3 className="font-semibold text-sm">{lang === 'bn' ? 'সেটেলমেন্ট অ্যাটেম্পট তালিকা' : 'Settlement Attempts'}</h3>
            {shopSettlements.map((sp) => (
              <div key={sp.id} className="p-2.5 rounded-xl bg-[#FAF8F5] text-xs flex justify-between tabular-nums">
                <div>
                  <div className="font-semibold">{sp.referenceNote}</div>
                  <div className="text-[#6E5041]">Attempt #{sp.attemptNumber} · {sp.status}</div>
                </div>
                <span className="font-bold">{formatTaka(sp.amount, lang)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 6. 7/30-DAY ANALYTICS
  if (section === 'analytics') {
    const cutoff = Date.now() - daysWindow * 86400_000;
    const windowOrders = shopOrders.filter((o) => new Date(o.createdAt).getTime() >= cutoff);
    const rev = windowOrders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.itemSubtotal, 0);
    const avg = windowOrders.length ? Math.round(rev / windowOrders.length) : 0;

    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'বিক্রয় অ্যানালিটিক্স' : 'Shop Analytics'}</h2>
          <div className="flex gap-1 p-1 rounded-full bg-neutral-100">
            {[7, 30].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDaysWindow(d as 7 | 30)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  daysWindow === d ? 'bg-white text-[#8A2E1C] shadow-xs' : 'text-[#6E5041]'
                }`}
              >
                {lang === 'bn' ? `${formatNumber(d, lang)} দিন` : `${d} Days`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
          <div className="bg-white rounded-2xl border border-neutral-200 p-5">
            <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'মোট অর্ডার' : 'Orders in Window'}</div>
            <div className="text-3xl font-display font-bold mt-1">{formatNumber(windowOrders.length, lang)}</div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-5">
            <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'মোট পণ্য বিক্রয়' : 'Gross Item Sales'}</div>
            <div className="text-3xl font-display font-bold text-[#1B5E4B] mt-1">{formatTaka(rev, lang)}</div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-5">
            <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'গড় অর্ডার মূল্য' : 'Average Order Value'}</div>
            <div className="text-3xl font-display font-bold text-[#8A2E1C] mt-1">{formatTaka(avg, lang)}</div>
          </div>
        </div>
      </div>
    );
  }

  // 7. SETTINGS & 4-STEP BANGLA SELLER ONBOARDING
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-white rounded-2xl border border-[#DFC9A8] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl">{lang === 'bn' ? '৪ ধাপে বাংলা বিক্রেতা অনবোর্ডিং ও সেটিংস' : '4-Step Bangla Seller Onboarding & Settings'}</h2>
          <span className="text-xs font-mono text-[#1B5E4B] font-bold">{step}/4</span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[
            { n: 1 as const, bn: '১. পরিচিতি', en: '1. Identity' },
            { n: 2 as const, bn: '২. জেলা', en: '2. District' },
            { n: 3 as const, bn: '৩. পেমেন্ট', en: '3. Payments' },
            { n: 4 as const, bn: '৪. শেয়ার', en: '4. Share' },
          ].map((st) => (
            <button
              key={st.n}
              type="button"
              onClick={() => setStep(st.n)}
              className={`py-2 px-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                step === st.n ? 'bg-[#FFF7E9] border-[#8A2E1C] text-[#8A2E1C]' : 'border-neutral-200 text-[#6E5041]'
              }`}
            >
              {lang === 'bn' ? st.bn : st.en}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateSellerProfile(seller.id, {
              shopNameBn,
              shopNameEn,
              district,
              bkashNumber: bkash,
              nagadNumber: nagad,
              storyBn,
              onboardingStep: step,
            });
            onToast(lang === 'bn' ? 'দোকানের তথ্য সংরক্ষিত হয়েছে!' : 'Shop settings saved!');
          }}
          className="space-y-3"
        >
          {step === 1 && (
            <>
              <input value={shopNameBn} onChange={(e) => setShopNameBn(e.target.value)} placeholder="দোকানের নাম (বাংলা)" className="w-full h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
              <input value={shopNameEn} onChange={(e) => setShopNameEn(e.target.value)} placeholder="Shop Name (English)" className="w-full h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
              <textarea rows={3} value={storyBn} onChange={(e) => setStoryBn(e.target.value)} placeholder="আপনার কুটির শিল্পের গল্প (বাংলা)" className="w-full p-3 rounded-xl border border-neutral-200 text-sm" />
            </>
          )}
          {step === 2 && (
            <select value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-neutral-200 bg-white text-sm">
              {BD_DISTRICTS.map((d) => <option key={d} value={d}>{districtLabel(d, lang)}</option>)}
            </select>
          )}
          {step === 3 && (
            <>
              <input value={bkash} onChange={(e) => setBkash(e.target.value)} placeholder="bKash Personal/Merchant Number" className="w-full h-10 px-3 rounded-xl border border-neutral-200 text-sm font-mono" />
              <input value={nagad} onChange={(e) => setNagad(e.target.value)} placeholder="Nagad Number" className="w-full h-10 px-3 rounded-xl border border-neutral-200 text-sm font-mono" />
            </>
          )}
          {step === 4 && (
            <div className="space-y-3">
              <p className="text-xs text-[#6E5041]">{lang === 'bn' ? 'আপনার দোকান প্রস্তুত! নিচের লিংক ফেসবুক ও হোয়াটসঅ্যাপে শেয়ার করুন:' : 'Your shop is ready! Share your direct link:'}</p>
              <ShareButtonRow path={`/shop/${seller.slug}`} titleBn={seller.shopNameBn} />
            </div>
          )}
          <div className="flex items-center justify-between pt-2">
            <button type="submit" className="h-10 px-5 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer">
              {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Settings'}
            </button>
            {step < 4 && (
              <button type="button" onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)} className="text-xs font-semibold text-[#8A2E1C] underline cursor-pointer">
                {lang === 'bn' ? 'পরবর্তী ধাপ →' : 'Next Step →'}
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
        <h3 className="font-semibold text-sm">{lang === 'bn' ? 'ব্যক্তিগত ডেটা এক্সপোর্ট' : 'Data Export'}</h3>
        <button
          type="button"
          onClick={() => setExportJson(exportCurrentUserDataJson())}
          className="h-9 px-4 rounded-full bg-[#1B5E4B] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" /> {lang === 'bn' ? 'JSON ডাউনলোড প্রিভিউ' : 'Export JSON Preview'}
        </button>
        {exportJson && <pre className="p-3 rounded-xl bg-neutral-900 text-neutral-100 text-[11px] max-h-48 overflow-auto font-mono">{exportJson}</pre>}
      </div>
    </div>
  );
}
