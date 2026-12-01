import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, MessageSquare, Package, Settings, ShieldAlert, Star } from 'lucide-react';
import { DashboardShell, NavGroup } from '../components/DashboardShell';
import { formatDateShort, formatTaka, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, statusToneClasses } from '../lib/i18n';
import { useKutiro } from '../lib/store';

type BuyerSection = 'orders' | 'messages' | 'reviews' | 'settings';

export function BuyerAccountPage({ section }: { section: BuyerSection }) {
  const {
    lang,
    currentUser,
    orders,
    sellers,
    payments,
    conversations,
    messages,
    reviews,
    sendMessage,
    exportCurrentUserDataJson,
    anonymizeCurrentUserPii,
  } = useKutiro();

  const [replyMap, setReplyMap] = useState<Record<string, string>>({});
  const [exportPreview, setExportPreview] = useState<string | null>(null);
  const [privacyMsg, setPrivacyMsg] = useState<string | null>(null);

  if (!currentUser || currentUser.role !== 'buyer') {
    return (
      <div className="min-h-screen bg-[#FFF7E9] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-8 max-w-md text-center space-y-4">
          <h1 className="font-display font-bold text-xl">{lang === 'bn' ? 'ক্রেতা লগইন প্রয়োজন' : 'Buyer Sign-In Required'}</h1>
          <Link to="/login" className="inline-flex h-10 px-6 rounded-full bg-[#8A2E1C] text-white text-sm font-semibold items-center">
            {lang === 'bn' ? 'লগইন করুন' : 'Sign In'}
          </Link>
        </div>
      </div>
    );
  }

  const myOrders = orders.filter((o) => o.buyerId === currentUser.id);
  const myConvs = conversations.filter((c) => c.buyerId === currentUser.id);
  const myReviews = reviews.filter((r) => r.buyerId === currentUser.id);

  const groups: NavGroup[] = [
    {
      labelBn: 'ক্রেতা অ্যাকাউন্ট',
      labelEn: 'Buyer Workspace',
      items: [
        { to: '/account/orders', labelBn: 'আমার অর্ডার', labelEn: 'My Orders', icon: <Package className="w-4 h-4" />, badge: myOrders.length },
        { to: '/account/messages', labelBn: 'দোকান ইনবক্স', labelEn: 'Messages', icon: <MessageSquare className="w-4 h-4" />, badge: myConvs.length },
        { to: '/account/reviews', labelBn: 'আমার রিভিউ', labelEn: 'My Reviews', icon: <Star className="w-4 h-4" /> },
        { to: '/account/settings', labelBn: 'সেটিংস ও গোপনীয়তা', labelEn: 'Settings & Privacy', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  return (
    <DashboardShell
      titleBn="ক্রেতা ড্যাশবোর্ড"
      titleEn="Buyer Account"
      subtitleBn={currentUser.fullNameBn}
      subtitleEn={currentUser.fullName}
      groups={groups}
    >
      {section === 'orders' && (
        <div className="space-y-4">
          <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'আমার অর্ডারসমূহ' : 'My Orders'}</h2>
          {myOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-neutral-200 p-8 text-center text-sm text-[#6E5041]">
              {lang === 'bn' ? 'এখনও কোনো অর্ডার করেননি।' : 'You have not placed any orders yet.'}
            </div>
          ) : (
            <div className="space-y-3">
              {myOrders.map((o) => {
                const seller = sellers.find((s) => s.id === o.sellerId);
                const pay = payments.find((p) => p.orderId === o.id);
                return (
                  <div key={o.id} className="ticket-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-[#8A2E1C]">{o.orderNumber}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusToneClasses(ORDER_STATUS_LABELS[o.status].tone)}`}>
                          {ORDER_STATUS_LABELS[o.status][lang]}
                        </span>
                        {pay && (
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusToneClasses(PAYMENT_STATUS_LABELS[pay.derivedStatus].tone)}`}>
                            {PAYMENT_STATUS_LABELS[pay.derivedStatus][lang]}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#6E5041]">
                        {lang === 'bn' ? seller?.shopNameBn : seller?.shopNameEn} · {formatDateShort(o.createdAt, lang)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold tabular-nums text-[#3A2115]">{formatTaka(o.grandTotal, lang)}</span>
                      <Link to={`/orders/${o.id}`} className="h-9 px-4 rounded-full bg-[#FFF7E9] border border-[#DFC9A8] text-xs font-semibold text-[#8A2E1C] inline-flex items-center">
                        {lang === 'bn' ? 'বিস্তারিত' : 'View Ticket'}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {section === 'messages' && (
        <div className="space-y-4">
          <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'বিক্রেতাদের সাথে মেসেজ' : 'Shop Conversations'}</h2>
          {myConvs.map((c) => {
            const seller = sellers.find((s) => s.id === c.sellerId);
            const thread = messages.filter((m) => m.conversationId === c.id);
            return (
              <div key={c.id} className="bg-white rounded-2xl border border-neutral-200 p-4 space-y-3">
                <div className="font-semibold text-sm text-[#8A2E1C]">
                  {lang === 'bn' ? seller?.shopNameBn : seller?.shopNameEn}
                </div>
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {thread.map((m) => (
                    <div
                      key={m.id}
                      className={`p-2.5 rounded-xl text-xs max-w-[85%] ${
                        m.senderId === currentUser.id ? 'ml-auto bg-[#FFF7E9] text-[#3A2115]' : 'bg-neutral-100 text-[#3A2115]'
                      }`}
                    >
                      {m.body}
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const text = replyMap[c.id] || '';
                    if (!text.trim()) return;
                    sendMessage(c.sellerId, currentUser.id, text);
                    setReplyMap((prev) => ({ ...prev, [c.id]: '' }));
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={replyMap[c.id] || ''}
                    onChange={(e) => setReplyMap((prev) => ({ ...prev, [c.id]: e.target.value }))}
                    placeholder={lang === 'bn' ? 'উত্তর লিখুন...' : 'Type a reply...'}
                    className="flex-1 h-10 px-3 rounded-full border border-neutral-200 text-sm"
                  />
                  <button type="submit" className="h-10 px-4 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer">
                    {lang === 'bn' ? 'পাঠান' : 'Send'}
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}

      {section === 'reviews' && (
        <div className="space-y-4">
          <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'আমার রিভিউসমূহ' : 'My Reviews'}</h2>
          <div className="space-y-3">
            {myReviews.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl border border-neutral-200 p-4 space-y-1">
                <div className="flex justify-between text-xs text-[#6E5041]">
                  <span>★ {r.rating}/5</span>
                  <span>{formatDateShort(r.createdAt, lang)}</span>
                </div>
                <p className="text-sm">{lang === 'bn' ? r.commentBn : r.commentEn}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'settings' && (
        <div className="space-y-5 max-w-2xl">
          <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'অ্যাকাউন্ট, ডেটা এক্সপোর্ট ও গোপনীয়তা' : 'Account, Data Export & Privacy'}</h2>
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-2 text-sm">
            <div><strong>{lang === 'bn' ? 'নাম:' : 'Name:'}</strong> {lang === 'bn' ? currentUser.fullNameBn : currentUser.fullName}</div>
            <div><strong>{lang === 'bn' ? 'ইমেইল:' : 'Email:'}</strong> {currentUser.email}</div>
            <div><strong>{lang === 'bn' ? 'ফোন:' : 'Phone:'}</strong> {currentUser.phone}</div>
            <div><strong>{lang === 'bn' ? 'জেলা:' : 'District:'}</strong> {currentUser.district}</div>
          </div>

          <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
            <h3 className="font-semibold text-base">{lang === 'bn' ? 'ডেটা এক্সপোর্ট ও PII অ্যানোনিমাইজেশন' : 'Verified Data Export & PII Anonymization'}</h3>
            <p className="text-xs text-[#6E5041]">
              {lang === 'bn'
                ? 'অ্যাকাউন্টিং লেজার অক্ষত রেখেই আপনি আপনার ব্যক্তিগত প্রোফাইল ডেটা JSON হিসেবে ডাউনলোড অথবা PII অ্যানোনিমাইজ করতে পারেন।'
                : 'Export your personal account records as JSON or anonymize eligible PII while preserving immutable financial ledgers.'}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setExportPreview(exportCurrentUserDataJson())}
                className="h-10 px-4 rounded-full bg-[#1B5E4B] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{lang === 'bn' ? 'ডেটা এক্সপোর্ট (JSON)' : 'Export My Data (JSON)'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const r = anonymizeCurrentUserPii();
                  setPrivacyMsg(r.ok ? (lang === 'bn' ? 'ব্যক্তিগত PII অ্যানোনিমাইজ সম্পন্ন হয়েছে।' : 'Eligible PII anonymized.') : r.error || 'Error');
                }}
                className="h-10 px-4 rounded-full border border-[#991B1B] text-[#991B1B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>{lang === 'bn' ? 'PII অ্যানোনিমাইজ করুন' : 'Anonymize My PII'}</span>
              </button>
            </div>
            {privacyMsg && <p className="text-xs text-[#1B5E4B] font-semibold">{privacyMsg}</p>}
            {exportPreview && (
              <pre className="p-3 rounded-xl bg-neutral-900 text-neutral-100 text-[11px] overflow-x-auto max-h-60 font-mono">
                {exportPreview}
              </pre>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
