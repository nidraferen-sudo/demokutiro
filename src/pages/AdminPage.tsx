import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  FileSearch,
  Percent,
  RotateCcw,
  Shield,
  Store,
  Wallet,
} from 'lucide-react';
import { DashboardShell, NavGroup } from '../components/DashboardShell';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { districtLabel, formatDateShort, formatNumber, formatTaka } from '../lib/i18n';
import { useKutiro } from '../lib/store';
import { PayoutAttemptStatus } from '../types/kutiro';

export function AdminPage() {
  const {
    lang,
    currentUser,
    settings,
    sellers,
    products,
    orders,
    resellers,
    commissions,
    settlementPayouts,
    returns,
    reports,
    auditLogs,
    updatePlatformCommissionRate,
    toggleSellerApproval,
    resolveReport,
    decideReturn,
    createSettlementOrPayoutAttempt,
    updatePayoutAttemptStatus,
    getResellerPayoutProjection,
  } = useKutiro();

  const [tab, setTab] = useState<'overview' | 'moderation' | 'finance' | 'audit'>('overview');
  const [rateInput, setRateInput] = useState(String(Math.round(settings.platformCommissionRate * 100)));
  const [auditRoleFilter, setAuditRoleFilter] = useState<string>('all');
  const [auditEventFilter, setAuditEventFilter] = useState('');
  const [payoutResellerId, setPayoutResellerId] = useState(resellers[0]?.id || '');
  const [payoutAmount, setPayoutAmount] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3200);
  };

  // Safe Public Overview when NOT authenticated as verified Admin (no controls, no finance figures, no PII!)
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <StorefrontLayout>
        <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
          <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#8A2E1C]">
              <Shield className="w-4 h-4" />
              <span>{lang === 'bn' ? 'অ্যাডমিন প্যানেল — নিরাপদ পাবলিক পরিচিতি' : 'Admin Panel — Safe Public Overview'}</span>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
              {lang === 'bn' ? 'কুটিরো অ্যাডমিন ও গভর্ন্যান্স কাঠামো' : 'Kutiro Admin & Governance Capabilities'}
            </h1>
            <p className="text-sm text-[#5C4033] leading-relaxed">
              {lang === 'bn'
                ? 'এই পাতাটি অ্যাডমিনের দায়িত্বের সারসংক্ষেপ দেখায়। নিরাপত্তা নীতি অনুযায়ী কোনো মডারেশন কন্ট্রোল, আর্থিক লেজার, পেআউট বা পূর্ণ অডিট লগ অ্যাডমিন লগইন ছাড়া দেখানো হয় না।'
                : 'This public overview describes admin responsibilities. Moderation controls, financial ledgers, payout actions, and unredacted audit logs are strictly restricted to verified Admin sessions.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-[#FFF7E9] border border-[#E8D7BE] space-y-1">
                <div className="font-bold text-[#8A2E1C]">{lang === 'bn' ? 'মডারেশন ও অনুমোদন' : 'Moderation & Approvals'}</div>
                <p className="text-[#5C4033]">{lang === 'bn' ? 'দোকান অনুমোদন/স্থগিত, রিপোর্ট নিষ্পত্তি ও রিটার্ন হস্তক্ষেপ।' : 'Approve/suspend shops, resolve moderation reports, intervene on returns.'}</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FFF7E9] border border-[#E8D7BE] space-y-1">
                <div className="font-bold text-[#8A2E1C]">{lang === 'bn' ? 'কমিশন ও পেআউট লেজার' : 'Commissions & Payouts'}</div>
                <p className="text-[#5C4033]">{lang === 'bn' ? 'ভবিষ্যৎ অর্ডারের ৫% কমিশন রেট ও বিক্রেতা/রিসেলার সেটেলমেন্ট।' : 'Configure future platform commission rate and reconcile seller settlements & reseller payouts.'}</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FFF7E9] border border-[#E8D7BE] space-y-1">
                <div className="font-bold text-[#8A2E1C]">{lang === 'bn' ? 'পূর্ণ অডিট ফিল্টার' : 'Full Audit Filtering'}</div>
                <p className="text-[#5C4033]">{lang === 'bn' ? 'কোরিলেশন আইডি, অ্যাক্টর ও ইভেন্ট অনুযায়ী অপরিবর্তনীয় লগ বিশ্লেষণ।' : 'Filter append-only audit trails by correlation ID, actor role, and shop.'}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/demo-admin" className="h-11 px-6 rounded-full bg-[#8A2E1C] text-white text-sm font-semibold inline-flex items-center">
                {lang === 'bn' ? 'ডেমো অ্যাডমিন স্যান্ডবক্সে প্রবেশ করুন' : 'Launch Demo Admin Sandbox'}
              </Link>
              <Link to="/audit" className="h-11 px-5 rounded-full border border-[#8A2E1C] text-[#8A2E1C] text-sm font-semibold inline-flex items-center">
                {lang === 'bn' ? 'পাবলিক রিড্যাক্টেড অডিট দেখুন' : 'View Public Redacted Audit'}
              </Link>
            </div>
          </div>
        </div>
      </StorefrontLayout>
    );
  }

  const navGroups: NavGroup[] = [
    {
      labelBn: 'অ্যাডমিন কন্ট্রোল',
      labelEn: 'Admin Console',
      items: [
        { to: '/admin', labelBn: 'সারাংশ ও সেটিংস', labelEn: 'Overview & Settings', icon: <Shield className="w-4 h-4" /> },
        { to: '/audit', labelBn: 'পাবলিক অডিট পাতা', labelEn: 'Public Audit View', icon: <FileSearch className="w-4 h-4" /> },
      ],
    },
  ];

  const totalPlatformEarned = commissions
    .filter((c) => c.entryKind === 'platform_commission' && c.amount > 0)
    .reduce((s, c) => s + c.amount, 0);
  const totalResellerEarned = commissions
    .filter((c) => c.entryKind === 'reseller_commission' && c.amount > 0)
    .reduce((s, c) => s + c.amount, 0);

  const filteredAudit = auditLogs.filter(
    (a) =>
      (auditRoleFilter === 'all' || a.actorRole === auditRoleFilter) &&
      (!auditEventFilter.trim() || `${a.eventType} ${a.shopSlug ?? ''} ${a.action}`.toLowerCase().includes(auditEventFilter.toLowerCase())),
  );

  return (
    <DashboardShell
      titleBn="অ্যাডমিন স্যান্ডবক্স প্যানেল"
      titleEn="Admin Sandbox Console"
      subtitleBn="ভেরিফায়েড অ্যাডমিন সেশন — মডারেশন, কমিশন লেজার ও পূর্ণ অডিট"
      subtitleEn="Verified Admin session — moderation, financial ledgers & full audit"
      groups={navGroups}
    >
      <div className="space-y-6">
        {notice && (
          <div className="p-3 rounded-xl bg-[#E5F3EE] text-xs sm:text-sm font-medium text-[#1B5E4B] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {notice}
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2">
          {([
            ['overview', lang === 'bn' ? 'সারাংশ ও কমিশন রেট' : 'Overview & Settings'],
            ['moderation', lang === 'bn' ? 'দোকান, রিপোর্ট ও রিটার্ন' : 'Shops, Reports & Returns'],
            ['finance', lang === 'bn' ? 'সেটেলমেন্ট ও রিসেলার পেআউট' : 'Settlements & Payouts'],
            ['audit', lang === 'bn' ? 'পূর্ণ অডিট লগ (ফিল্টার)' : 'Full Audit Logs'],
          ] as const).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`h-10 px-4 rounded-full text-xs sm:text-sm font-semibold cursor-pointer ${
                tab === k ? 'bg-[#8A2E1C] text-white' : 'bg-white border border-neutral-200 text-[#3A2115]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
              <div className="bg-white rounded-2xl border border-neutral-200 p-4">
                <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'মোট দোকান' : 'Total Shops'}</div>
                <div className="text-2xl font-display font-bold mt-1">{formatNumber(sellers.length, lang)}</div>
              </div>
              <div className="bg-white rounded-2xl border border-neutral-200 p-4">
                <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'মোট পণ্য / অর্ডার' : 'Products / Orders'}</div>
                <div className="text-2xl font-display font-bold mt-1">{formatNumber(products.length, lang)} / {formatNumber(orders.length, lang)}</div>
              </div>
              <div className="bg-white rounded-2xl border border-neutral-200 p-4">
                <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'প্ল্যাটফর্ম কমিশন (ডেমো)' : 'Platform Accrued (Demo)'}</div>
                <div className="text-2xl font-display font-bold text-[#1B5E4B] mt-1">{formatTaka(totalPlatformEarned, lang)}</div>
              </div>
              <div className="bg-white rounded-2xl border border-neutral-200 p-4">
                <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'রিসেলার প্রদেয় (ডেমো)' : 'Reseller Accrued (Demo)'}</div>
                <div className="text-2xl font-display font-bold text-[#8A2E1C] mt-1">{formatTaka(totalResellerEarned, lang)}</div>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const r = updatePlatformCommissionRate(Number(rateInput) / 100);
                showToast(r.ok ? (lang === 'bn' ? 'ভবিষ্যৎ অর্ডারের কমিশন রেট হালনাগাদ হয়েছে।' : 'Platform commission rate updated for future orders.') : r.error || 'Error');
              }}
              className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3 max-w-lg"
            >
              <h2 className="font-display font-bold text-base flex items-center gap-2">
                <Percent className="w-4 h-4 text-[#8A2E1C]" />
                <span>{lang === 'bn' ? 'প্ল্যাটফর্ম কমিশন রেট (শুধু ভবিষ্যৎ অর্ডারে প্রযোজ্য)' : 'Platform Commission Rate (Future Orders Only)'}</span>
              </h2>
              <p className="text-xs text-[#6E5041]">
                {lang === 'bn'
                  ? 'ডেলিভারি ফি বাদে ডেলিভারড পণ্য সাবটোটালের ওপর হিসাব হয়। বর্তমান রেট:'
                  : 'Calculated strictly on delivered item subtotal (excluding delivery). Current:'}{' '}
                <strong>{Math.round(settings.platformCommissionRate * 100)}%</strong>
              </p>
              <div className="flex gap-2">
                <input type="number" min={0} max={30} value={rateInput} onChange={(e) => setRateInput(e.target.value)} className="w-24 h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
                <button type="submit" className="h-10 px-5 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer">
                  {lang === 'bn' ? 'রেট আপডেট করুন' : 'Update Rate'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MODERATION & RETURNS */}
        {tab === 'moderation' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
              <h2 className="font-display font-bold text-lg flex items-center gap-2">
                <Store className="w-4 h-4 text-[#8A2E1C]" />
                <span>{lang === 'bn' ? 'দোকান অনুমোদন ও মডারেশন' : 'Shop Approval & Moderation'}</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sellers.map((s) => (
                  <div key={s.id} className="p-3.5 rounded-xl border border-neutral-200 flex items-center justify-between gap-2">
                    <div className="text-xs">
                      <div className="font-bold text-sm">{lang === 'bn' ? s.shopNameBn : s.shopNameEn}</div>
                      <div className="text-[#6E5041]">{districtLabel(s.district, lang)} · {s.isDemo ? 'is_demo=true' : 'live'}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        toggleSellerApproval(s.id);
                        showToast(`${s.shopNameEn}: ${s.isApproved ? 'Suspended' : 'Approved'}`);
                      }}
                      className={`h-8 px-3 rounded-full text-xs font-semibold cursor-pointer ${
                        s.isApproved ? 'bg-[#E5F3EE] text-[#1B5E4B]' : 'bg-[#FDECEC] text-[#991B1B]'
                      }`}
                    >
                      {s.isApproved ? (lang === 'bn' ? 'অনুমোদিত' : 'Approved') : lang === 'bn' ? 'স্থগিত' : 'Suspended'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
                <h3 className="font-display font-bold text-base flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-[#8A2E1C]" />
                  <span>{lang === 'bn' ? 'রিটার্ন হস্তক্ষেপ (স্টক ও কমিশন রিভার্স)' : 'Admin Return Intervention'}</span>
                </h3>
                {returns.map((ret) => (
                  <div key={ret.id} className="p-3 rounded-xl bg-[#FAF8F5] text-xs space-y-2">
                    <div className="flex justify-between font-mono font-bold">
                      <span>{ret.orderNumber}</span>
                      <span>{ret.status}</span>
                    </div>
                    <p>{ret.reason}</p>
                    {ret.status !== 'restocked' && ret.status !== 'rejected' && (
                      <div className="flex gap-2">
                        <button type="button" onClick={() => { decideReturn(ret.id, 'restocked', 'Admin approved & restocked'); showToast('Restocked & reversed once.'); }} className="h-8 px-3 rounded-full bg-[#1B5E4B] text-white font-semibold cursor-pointer">
                          Approve & Restock
                        </button>
                        <button type="button" onClick={() => decideReturn(ret.id, 'rejected', 'Admin rejected')} className="h-8 px-3 rounded-full border border-[#991B1B] text-[#991B1B] font-semibold cursor-pointer">
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
                <h3 className="font-display font-bold text-base">{lang === 'bn' ? 'রিপোর্ট কিউ' : 'Moderation Reports'}</h3>
                {reports.map((rep) => (
                  <div key={rep.id} className="p-3 rounded-xl bg-[#FAF8F5] text-xs space-y-2">
                    <div className="flex justify-between font-semibold">
                      <span>{rep.targetType} · {rep.status}</span>
                      <span>{formatDateShort(rep.createdAt, lang)}</span>
                    </div>
                    <p>{rep.reason}</p>
                    {rep.status === 'open' && (
                      <div className="flex gap-2">
                        <button type="button" onClick={() => resolveReport(rep.id, 'resolved', 'Verified by admin')} className="h-8 px-3 rounded-full bg-[#8A2E1C] text-white font-semibold cursor-pointer">Resolve</button>
                        <button type="button" onClick={() => resolveReport(rep.id, 'dismissed', 'No action needed')} className="h-8 px-3 rounded-full border border-neutral-300 font-semibold cursor-pointer">Dismiss</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FINANCE: SELLER SETTLEMENTS & RESELLER PAYOUTS */}
        {tab === 'finance' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const r = createSettlementOrPayoutAttempt({
                  direction: 'platform_to_reseller',
                  resellerId: payoutResellerId,
                  amount: Number(payoutAmount),
                  referenceNote: 'Admin initiated demo reseller payout',
                });
                if (!r.ok) {
                  showToast(r.error || 'Error');
                  return;
                }
                setPayoutAmount('');
                showToast(lang === 'bn' ? 'রিসেলার পেআউট অ্যাটেম্পট তৈরি হয়েছে।' : 'Reseller payout attempt initiated.');
              }}
              className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3"
            >
              <h2 className="font-display font-bold text-base flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#1B5E4B]" />
                <span>{lang === 'bn' ? 'প্ল্যাটফর্ম → রিসেলার পেআউট তৈরি করুন (ওভারপেমেন্ট প্রোটেক্টেড)' : 'Create Platform → Reseller Payout (Overpayment Guarded)'}</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                <select value={payoutResellerId} onChange={(e) => setPayoutResellerId(e.target.value)} className="h-10 px-3 rounded-xl border border-neutral-200 bg-white text-xs">
                  {resellers.map((r) => {
                    const proj = getResellerPayoutProjection(r.id);
                    return <option key={r.id} value={r.id}>{r.resellerName} ({r.referralCode}) — Due ৳{proj.outstanding}</option>;
                  })}
                </select>
                <input type="number" min={1} required value={payoutAmount} onChange={(e) => setPayoutAmount(e.target.value)} placeholder="Amount (BDT)" className="w-36 h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
                <button type="submit" className="h-10 px-5 rounded-full bg-[#1B5E4B] text-white text-xs font-semibold cursor-pointer">
                  {lang === 'bn' ? 'পেআউট তৈরি করুন' : 'Initiate Payout'}
                </button>
              </div>
            </form>

            <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
              <h3 className="font-display font-bold text-lg">{lang === 'bn' ? 'সকল সেটেলমেন্ট ও পেআউট অ্যাটেম্পট (সম্পন্ন হলে অপরিবর্তনীয়)' : 'All Settlement & Payout Attempts (Completed Immutable)'}</h3>
              <div className="space-y-2.5">
                {settlementPayouts.map((sp) => (
                  <div key={sp.id} className="p-3.5 rounded-xl border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-semibold text-sm">
                        {sp.direction === 'seller_to_platform' ? 'Seller → Platform (Receivable)' : 'Platform → Reseller (Payable)'} · {formatTaka(sp.amount, lang)}
                      </div>
                      <div className="text-[#6E5041] font-mono">
                        Attempt #{sp.attemptNumber} · status: <strong>{sp.status}</strong> · {sp.referenceNote}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {sp.status !== 'completed' && sp.status !== 'cancelled' && (
                        <>
                          {(['processing', 'completed', 'failed'] as PayoutAttemptStatus[]).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => {
                                const r = updatePayoutAttemptStatus(sp.id, st, `Admin marked ${st}`);
                                showToast(r.ok ? `Attempt marked ${st}` : r.error || 'Error');
                              }}
                              className={`h-8 px-3 rounded-full font-semibold cursor-pointer ${
                                st === 'completed' ? 'bg-[#1B5E4B] text-white' : st === 'failed' ? 'border border-[#991B1B] text-[#991B1B]' : 'border border-neutral-300'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </>
                      )}
                      {sp.status === 'failed' && (
                        <button
                          type="button"
                          onClick={() => {
                            const r = createSettlementOrPayoutAttempt({
                              direction: sp.direction,
                              sellerId: sp.sellerId,
                              resellerId: sp.resellerId,
                              amount: sp.amount,
                              referenceNote: `Retry of attempt #${sp.attemptNumber}`,
                              previousAttemptId: sp.id,
                            });
                            showToast(r.ok ? 'Created new retry attempt!' : r.error || 'Error');
                          }}
                          className="h-8 px-3 rounded-full bg-[#8A2E1C] text-white font-semibold cursor-pointer"
                        >
                          Retry (New Attempt)
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FULL AUDIT LOGS (ADMIN ONLY) */}
        {tab === 'audit' && (
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-lg">{lang === 'bn' ? 'পূর্ণ অডিট লগ (অ্যাডমিন ফিল্টার)' : 'Full Audit Logs (Admin Only)'}</h2>
              <div className="flex gap-2">
                <select value={auditRoleFilter} onChange={(e) => setAuditRoleFilter(e.target.value)} className="h-9 px-3 rounded-full border border-neutral-200 text-xs bg-white">
                  <option value="all">All Roles</option>
                  <option value="buyer">buyer</option>
                  <option value="seller">seller</option>
                  <option value="reseller">reseller</option>
                  <option value="admin">admin</option>
                </select>
                <input value={auditEventFilter} onChange={(e) => setAuditEventFilter(e.target.value)} placeholder="Filter event / shop..." className="h-9 px-3 rounded-full border border-neutral-200 text-xs" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-neutral-200 text-[#6E5041]">
                    <th className="py-2 pr-3">Correlation</th>
                    <th className="py-2 pr-3">Event</th>
                    <th className="py-2 pr-3">Actor Role</th>
                    <th className="py-2 pr-3">Entity</th>
                    <th className="py-2 pr-3">Shop</th>
                    <th className="py-2 pr-3">Action</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredAudit.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2 pr-3 text-[#6E5041]">{a.correlationId}</td>
                      <td className="py-2 pr-3 font-semibold text-[#8A2E1C]">{a.eventType}</td>
                      <td className="py-2 pr-3">{a.actorRole}</td>
                      <td className="py-2 pr-3">{a.entityType}:{a.entityId.slice(0, 8)}</td>
                      <td className="py-2 pr-3">{a.shopSlug ?? '—'}</td>
                      <td className="py-2 pr-3">{a.action}</td>
                      <td className="py-2 pr-3">{a.status}</td>
                      <td className="py-2">{formatDateShort(a.createdAt, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
