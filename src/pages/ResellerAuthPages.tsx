import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, KeyRound, ShieldAlert, UserCheck } from 'lucide-react';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { districtLabel } from '../lib/i18n';
import { useKutiro } from '../lib/store';

export function ResellerLoginPage() {
  const { lang, profiles, loginAsDemoProfile, loginWithCredentials, isDemoMode } = useKutiro();
  const [identifier, setIdentifier] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const demoReseller = profiles.find((p) => p.role === 'reseller');

  const handleDemoReseller = () => {
    if (!demoReseller) return;
    const res = loginAsDemoProfile(demoReseller.id);
    if (!res.ok) {
      setError(res.error || 'Failed');
      return;
    }
    navigate('/reseller/dashboard', { replace: true });
  };

  const handleCreds = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithCredentials(identifier, 'reseller');
    if (!res.ok) {
      setError(res.error || 'Failed');
      return;
    }
    navigate('/reseller/dashboard', { replace: true });
  };

  const handleInviteGo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    navigate(`/invite/${encodeURIComponent(inviteCode.trim())}`);
  };

  return (
    <StorefrontLayout>
      <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#8A2E1C] flex items-center gap-1.5">
              <UserCheck className="w-4 h-4" />
              <span>{lang === 'bn' ? 'রিসেলার পোর্টাল (চতুর্থ সার্ভার ভূমিকা)' : 'Reseller Portal (Dedicated Server Role)'}</span>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
              {lang === 'bn' ? 'রিসেলার লগইন ও আমন্ত্রণ লিংক' : 'Reseller Sign-In & Invite Access'}
            </h1>
            <p className="text-sm text-[#5C4033]">
              {lang === 'bn'
                ? 'রিসেলাররা শুধুমাত্র নিজস্ব অ্যাট্রিবিউটেড অর্ডার ও কমিশন দেখতে পারেন। নতুন দোকানে যুক্ত হতে বিক্রেতার এককালীন আমন্ত্রণ লিংক ও অনুমোদন প্রয়োজন।'
                : 'Resellers see strictly attributed orders and commissions. Joining a shop requires a one-time expiring seller invite and seller approval.'}
            </p>
          </div>

          {error && <div className="p-3 rounded-xl bg-[#FDECEC] text-sm text-[#991B1B]">{error}</div>}

          {isDemoMode && demoReseller && (
            <div className="p-4 rounded-2xl bg-[#FFF7E9] border border-[#DFC9A8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#8A2E1C]">
                  {lang === 'bn' ? 'ডেমো রিসেলার অ্যাকাউন্ট (পাসওয়ার্ড ছাড়া)' : 'Demo Reseller Account (No Password)'}
                </div>
                <div className="font-bold text-[#3A2115] mt-0.5">
                  {lang === 'bn' ? demoReseller.fullNameBn : demoReseller.fullName}
                </div>
                <div className="text-xs font-mono text-[#6E5041]">
                  {demoReseller.email} · {districtLabel(demoReseller.district, lang)}
                </div>
              </div>
              <button
                type="button"
                onClick={handleDemoReseller}
                className="h-10 px-5 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <span>{lang === 'bn' ? 'ডেমো রিসেলার প্রবেশ' : 'Enter Demo Reseller'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <form onSubmit={handleCreds} className="space-y-2.5">
            <label className="block text-xs font-semibold">{lang === 'bn' ? 'রিসেলার ইমেইল বা ফোন' : 'Reseller Email or Phone'}</label>
            <div className="flex gap-2">
              <input
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="reseller1@kutiro.demo"
                className="flex-1 h-11 px-4 rounded-full border border-[#DFC9A8] text-sm"
              />
              <button type="submit" className="h-11 px-5 rounded-full bg-[#3A2115] text-white text-sm font-semibold cursor-pointer">
                {lang === 'bn' ? 'প্রবেশ' : 'Sign In'}
              </button>
            </div>
          </form>

          <form onSubmit={handleInviteGo} className="pt-5 border-t border-[#F0E3CE] space-y-2.5">
            <label className="block text-xs font-semibold flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-[#8A2E1C]" />
              <span>{lang === 'bn' ? 'আমন্ত্রণ টোকেন দিয়ে প্রবেশ করুন' : 'Have a One-Time Invite Token?'}</span>
            </label>
            <div className="flex gap-2">
              <input
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="KUTIRO-INV-2026-AYESHA"
                className="flex-1 h-11 px-4 rounded-full border border-[#DFC9A8] text-sm font-mono"
              />
              <button type="submit" className="h-11 px-5 rounded-full bg-[#1B5E4B] text-white text-sm font-semibold cursor-pointer">
                {lang === 'bn' ? 'যাচাই করুন' : 'Open Invite'}
              </button>
            </div>
            <div className="text-[11px] text-[#6E5041] flex flex-wrap gap-3">
              <span>{lang === 'bn' ? 'নমুনা সক্রিয় টোকেন:' : 'Sample active:'} <Link to="/invite/KUTIRO-INV-2026-AYESHA" className="font-mono underline text-[#8A2E1C]">KUTIRO-INV-2026-AYESHA</Link></span>
              <span>{lang === 'bn' ? 'মেয়াদোত্তীর্ণ পরীক্ষা:' : 'Expired test:'} <Link to="/invite/KUTIRO-INV-EXPIRED" className="font-mono underline text-[#8A2E1C]">KUTIRO-INV-EXPIRED</Link></span>
            </div>
          </form>
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function InviteAcceptPage() {
  const { token = '' } = useParams();
  const { lang, resellerInvites, sellers, currentUser, profiles, loginAsDemoProfile, acceptResellerInvite, isDemoMode } = useKutiro();
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const navigate = useNavigate();

  const invite = resellerInvites.find((i) => i.token.toLowerCase() === token.toLowerCase());
  const seller = invite ? sellers.find((s) => s.id === invite.sellerId) : undefined;
  const isExpired = invite ? new Date(invite.expiresAt).getTime() < Date.now() : false;
  const isUsed = Boolean(invite?.usedBy);

  const handleAccept = () => {
    const res = acceptResellerInvite(token);
    if (!res.ok) {
      setStatusMsg({ ok: false, text: res.error || 'Invite rejected.' });
      return;
    }
    setStatusMsg({
      ok: true,
      text:
        lang === 'bn'
          ? 'আমন্ত্রণ গৃহীত হয়েছে! বিক্রেতার অনুমোদনের পর আপনার রেফারেল কোড সক্রিয় হবে।'
          : 'Invite accepted! Your referral code becomes active once the seller approves your request.',
    });
  };

  return (
    <StorefrontLayout>
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-5">
          <div className="text-xs font-mono text-[#6E5041]">INVITE TOKEN: {token}</div>

          {!invite || invite.isRevoked ? (
            <div className="p-4 rounded-2xl bg-[#FDECEC] border border-[#991B1B]/20 space-y-2">
              <div className="font-bold text-[#991B1B] flex items-center gap-2">
                <ShieldAlert className="w-5 h-5" />
                <span>{lang === 'bn' ? 'অবৈধ বা বাতিলকৃত আমন্ত্রণ লিংক' : 'Invalid or Revoked Invite Link'}</span>
              </div>
              <p className="text-xs text-[#7F1D1D]">
                {lang === 'bn' ? 'এই আমন্ত্রণ টোকেনটি সার্ভার তালিকায় নেই।' : 'This token does not exist or has been revoked.'}
              </p>
            </div>
          ) : isExpired ? (
            <div className="p-4 rounded-2xl bg-[#FDF0CD] border border-[#EFAE1A] space-y-1">
              <div className="font-bold text-[#7C4D03]">{lang === 'bn' ? 'আমন্ত্রণ লিংকটির মেয়াদ শেষ' : 'Invite Expired'}</div>
              <p className="text-xs text-[#7C4D03]">
                {lang === 'bn' ? 'নতুন এককালীন আমন্ত্রণ লিংকের জন্য বিক্রেতার সাথে যোগাযোগ করুন।' : 'Request a fresh one-time invite from the shop owner.'}
              </p>
            </div>
          ) : isUsed ? (
            <div className="p-4 rounded-2xl bg-[#FDF0CD] border border-[#EFAE1A] space-y-1">
              <div className="font-bold text-[#7C4D03]">{lang === 'bn' ? 'এককালীন আমন্ত্রণ ইতিমধ্যেই ব্যবহৃত' : 'One-Time Invite Already Used'}</div>
              <p className="text-xs text-[#7C4D03]">
                {lang === 'bn' ? 'নিরাপত্তার কারণে প্রতিটি আমন্ত্রণ লিংক মাত্র একবার ব্যবহার করা যায়।' : 'Each invite token can only be claimed once.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <h1 className="font-display font-bold text-2xl text-[#3A2115]">
                {lang === 'bn'
                  ? `${seller?.shopNameBn ?? 'দোকান'} — রিসেলার আমন্ত্রণ`
                  : `${seller?.shopNameEn ?? 'Shop'} — Reseller Invite`}
              </h1>
              <div className="p-4 rounded-2xl bg-[#FFF7E9] border border-[#E8D7BE] text-sm space-y-1">
                <div>
                  {lang === 'bn' ? 'কমিশন রেট (ডেলিভারি বাদে পণ্য মূল্যে):' : 'Commission rate (on delivered item subtotal):'}{' '}
                  <strong className="text-[#8A2E1C]">{Math.round(invite.commissionRate * 100)}%</strong>
                </div>
                <div className="text-xs text-[#6E5041]">
                  {lang === 'bn' ? 'বিক্রেতার অনুমোদনের পর অ্যাট্রিবিউশন সার্ভার-সাইড লক হবে।' : 'Requires seller approval before attribution activates.'}
                </div>
              </div>

              {statusMsg && (
                <div className={`p-3.5 rounded-xl text-sm flex items-start gap-2 ${statusMsg.ok ? 'bg-[#E5F3EE] text-[#1B5E4B]' : 'bg-[#FDECEC] text-[#991B1B]'}`}>
                  {statusMsg.ok && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              {!currentUser ? (
                <div className="space-y-2">
                  <p className="text-xs text-[#6E5041]">
                    {lang === 'bn' ? 'আমন্ত্রণ গ্রহণ করতে রিসেলার অ্যাকাউন্টে লগইন করুন:' : 'Sign in as a Reseller to claim this invite:'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {isDemoMode && (
                      <button
                        type="button"
                        onClick={() => {
                          const r = profiles.find((p) => p.role === 'reseller');
                          if (r) loginAsDemoProfile(r.id);
                        }}
                        className="h-10 px-5 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer"
                      >
                        {lang === 'bn' ? 'ডেমো রিসেলার হিসেবে লগইন করুন' : 'Sign in as Demo Reseller'}
                      </button>
                    )}
                    <Link to="/reseller/login" className="h-10 px-5 rounded-full border border-[#8A2E1C] text-[#8A2E1C] text-xs font-semibold inline-flex items-center">
                      {lang === 'bn' ? 'রিসেলার লগইন পেজ' : 'Reseller Login Page'}
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleAccept}
                    className="h-11 px-6 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white text-sm font-semibold cursor-pointer"
                  >
                    {lang === 'bn' ? 'আমন্ত্রণ গ্রহণ করুন' : 'Accept Invite'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/reseller/dashboard')}
                    className="h-11 px-5 rounded-full border border-[#DFC9A8] text-sm font-semibold cursor-pointer"
                  >
                    {lang === 'bn' ? 'রিসেলার ড্যাশবোর্ড' : 'Reseller Dashboard'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </StorefrontLayout>
  );
}
