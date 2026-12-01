import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, DollarSign, Link2, Package, Wallet } from 'lucide-react';
import { DashboardShell, NavGroup } from '../components/DashboardShell';
import { formatDateShort, formatNumber, formatTaka, ORDER_STATUS_LABELS, statusToneClasses } from '../lib/i18n';
import { useKutiro } from '../lib/store';

export function ResellerDashboardPage() {
  const {
    lang,
    currentUser,
    resellers,
    sellers,
    orders,
    commissions,
    settlementPayouts,
    getResellerPayoutProjection,
  } = useKutiro();

  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!currentUser || currentUser.role !== 'reseller') {
    return (
      <div className="min-h-screen bg-[#FFF7E9] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-8 max-w-md text-center space-y-4">
          <h1 className="font-display font-bold text-xl">{lang === 'bn' ? 'রিসেলার লগইন প্রয়োজন' : 'Reseller Access Required'}</h1>
          <Link to="/reseller/login" className="inline-flex h-10 px-6 rounded-full bg-[#8A2E1C] text-white text-sm font-semibold items-center">
            {lang === 'bn' ? 'রিসেলার লগইন' : 'Go to Reseller Login'}
          </Link>
        </div>
      </div>
    );
  }

  // Strictly attributed data ONLY
  const myLinks = resellers.filter((r) => r.profileId === currentUser.id);
  const myResellerIds = new Set(myLinks.map((r) => r.id));
  const attributedOrders = orders.filter((o) => o.resellerId && myResellerIds.has(o.resellerId));
  const myCommissions = commissions.filter((c) => c.entryKind === 'reseller_commission' && c.resellerId && myResellerIds.has(c.resellerId));
  const myPayouts = settlementPayouts.filter((sp) => sp.direction === 'platform_to_reseller' && sp.resellerId && myResellerIds.has(sp.resellerId));

  const totals = myLinks.reduce(
    (acc, r) => {
      const p = getResellerPayoutProjection(r.id);
      return {
        earned: acc.earned + p.earned,
        paid: acc.paid + p.paid,
        outstanding: acc.outstanding + p.outstanding,
        reversed: acc.reversed + p.reversed,
      };
    },
    { earned: 0, paid: 0, outstanding: 0, reversed: 0 },
  );

  const groups: NavGroup[] = [
    {
      labelBn: 'রিসেলার প্যানেল',
      labelEn: 'Reseller Workspace',
      items: [
        { to: '/reseller/dashboard', labelBn: 'অ্যাট্রিবিউশন ও পেআউট', labelEn: 'Attribution & Payouts', icon: <Wallet className="w-4 h-4" /> },
      ],
    },
  ];

  const handleCopy = (id: string, slug: string, code: string) => {
    const url = `${window.location.origin}/shop/${slug}?ref=${encodeURIComponent(code)}`;
    void navigator.clipboard?.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <DashboardShell
      titleBn="রিসেলার ড্যাশবোর্ড"
      titleEn="Reseller Dashboard"
      subtitleBn="শুধুমাত্র নিজস্ব অ্যাট্রিবিউটেড অর্ডার ও পেআউট (RLS স্কোপড)"
      subtitleEn="Strictly attributed orders & payouts only (RLS scoped)"
      groups={groups}
    >
      <div className="space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl border border-neutral-200 p-4">
            <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'অ্যাট্রিবিউটেড অর্ডার' : 'Attributed Orders'}</div>
            <div className="text-2xl font-display font-bold text-[#3A2115] tabular-nums mt-1">{formatNumber(attributedOrders.length, lang)}</div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-4">
            <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'অর্জিত কমিশন' : 'Earned Commission'}</div>
            <div className="text-2xl font-display font-bold text-[#1B5E4B] tabular-nums mt-1">{formatTaka(totals.earned, lang)}</div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-4">
            <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'প্রাপ্ত পেআউট' : 'Paid Out'}</div>
            <div className="text-2xl font-display font-bold text-[#3A2115] tabular-nums mt-1">{formatTaka(totals.paid, lang)}</div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-4">
            <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'বকেয়া পাওনা' : 'Outstanding Payable'}</div>
            <div className="text-2xl font-display font-bold text-[#8A2E1C] tabular-nums mt-1">{formatTaka(totals.outstanding, lang)}</div>
          </div>
        </div>

        {/* Linked Shops & Referral Links */}
        <section className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#8A2E1C]" />
            <span>{lang === 'bn' ? 'যুক্ত দোকান ও শেয়ারেবল রেফারেল লিংক' : 'Approved Shop Links & Referral Codes'}</span>
          </h2>
          <div className="space-y-2.5">
            {myLinks.map((r) => {
              const seller = sellers.find((s) => s.id === r.sellerId);
              return (
                <div key={r.id} className="p-3.5 rounded-xl border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm">
                      {lang === 'bn' ? seller?.shopNameBn : seller?.shopNameEn}
                      <span className={`ml-2 px-2 py-0.5 rounded-full text-[11px] ${r.isApproved ? 'bg-[#E5F3EE] text-[#1B5E4B]' : 'bg-[#FDF0CD] text-[#7C4D03]'}`}>
                        {r.isApproved ? (lang === 'bn' ? 'অনুমোদিত' : 'Approved') : lang === 'bn' ? 'অনুমোদনের অপেক্ষায়' : 'Pending Approval'}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-[#6E5041] mt-0.5">
                      Code: {r.referralCode} · Rate: {Math.round(r.commissionRate * 100)}% (item subtotal only)
                    </div>
                  </div>
                  {seller && r.isApproved && (
                    <button
                      type="button"
                      onClick={() => handleCopy(r.id, seller.slug, r.referralCode)}
                      className="h-9 px-4 rounded-full bg-[#FFF7E9] border border-[#DFC9A8] text-xs font-semibold text-[#8A2E1C] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      {copiedId === r.id ? <Check className="w-3.5 h-3.5 text-[#1B5E4B]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === r.id ? (lang === 'bn' ? 'কপি হয়েছে' : 'Copied') : lang === 'bn' ? 'রেফারেল লিংক কপি' : 'Copy Referral Link'}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Attributed Orders */}
        <section className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <Package className="w-4 h-4 text-[#8A2E1C]" />
            <span>{lang === 'bn' ? 'অ্যাট্রিবিউটেড অর্ডার' : 'Attributed Orders'}</span>
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-[#6E5041]">
                  <th className="py-2 pr-3">{lang === 'bn' ? 'অর্ডার' : 'Order'}</th>
                  <th className="py-2 pr-3">{lang === 'bn' ? 'দোকান' : 'Shop'}</th>
                  <th className="py-2 pr-3">{lang === 'bn' ? 'অবস্থা' : 'Status'}</th>
                  <th className="py-2 pr-3 text-right">{lang === 'bn' ? 'সাবটোটাল (কমিশন ভিত্তি)' : 'Item Subtotal'}</th>
                  <th className="py-2 text-right">{lang === 'bn' ? 'কমিশন রেট' : 'Rate'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 tabular-nums">
                {attributedOrders.map((o) => {
                  const seller = sellers.find((s) => s.id === o.sellerId);
                  return (
                    <tr key={o.id}>
                      <td className="py-2.5 pr-3 font-mono font-semibold text-[#8A2E1C]">{o.orderNumber}</td>
                      <td className="py-2.5 pr-3">{lang === 'bn' ? seller?.shopNameBn : seller?.shopNameEn}</td>
                      <td className="py-2.5 pr-3">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${statusToneClasses(ORDER_STATUS_LABELS[o.status].tone)}`}>
                          {ORDER_STATUS_LABELS[o.status][lang]}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-right">{formatTaka(o.itemSubtotal, lang)}</td>
                      <td className="py-2.5 text-right">{Math.round(o.resellerCommissionRateSnapshot * 100)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Commission Ledger & Payout History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
            <h3 className="font-display font-bold text-base flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#1B5E4B]" />
              <span>{lang === 'bn' ? 'কমিশন লেজার (অ্যাপেন্ড-অনলি)' : 'Commission Ledger (Append-Only)'}</span>
            </h3>
            <div className="space-y-2 text-xs">
              {myCommissions.map((c) => (
                <div key={c.id} className="p-2.5 rounded-xl bg-[#FAF8F5] flex items-center justify-between gap-2 tabular-nums">
                  <div>
                    <div className="font-mono font-semibold">{c.orderNumber}</div>
                    <div className="text-[#6E5041]">status: {c.resellerStatus} · {formatDateShort(c.createdAt, lang)}</div>
                  </div>
                  <span className={`font-bold ${c.amount < 0 ? 'text-[#991B1B]' : 'text-[#1B5E4B]'}`}>
                    {c.amount > 0 ? '+' : ''}{formatTaka(c.amount, lang)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
            <h3 className="font-display font-bold text-base">{lang === 'bn' ? 'প্ল্যাটফর্ম → রিসেলার পেআউট' : 'Platform → Reseller Payouts'}</h3>
            <div className="space-y-2 text-xs">
              {myPayouts.map((sp) => (
                <div key={sp.id} className="p-2.5 rounded-xl bg-[#FAF8F5] flex items-center justify-between gap-2 tabular-nums">
                  <div>
                    <div className="font-semibold">{sp.referenceNote}</div>
                    <div className="text-[#6E5041]">Attempt #{sp.attemptNumber} · {sp.status} · {formatDateShort(sp.createdAt, lang)}</div>
                  </div>
                  <span className="font-bold text-[#3A2115]">{formatTaka(sp.amount, lang)}</span>
                </div>
              ))}
              {myPayouts.length === 0 && <p className="text-[#6E5041]">{lang === 'bn' ? 'কোনো পেআউট রেকর্ড নেই।' : 'No payout attempts yet.'}</p>}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
