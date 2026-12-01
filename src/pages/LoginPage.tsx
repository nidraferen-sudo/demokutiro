import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Shield, ShoppingBag, Store, UserCheck } from 'lucide-react';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { districtLabel, getSafeReturnPath } from '../lib/i18n';
import { useKutiro } from '../lib/store';
import { Profile } from '../types/kutiro';

type PrimaryLoginRole = 'buyer' | 'seller' | 'admin';

export function LoginPage() {
  const { lang, profiles, loginAsDemoProfile, loginWithCredentials, isDemoMode, currentUser } = useKutiro();
  const [selectedRole, setSelectedRole] = useState<PrimaryLoginRole | null>(null);
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const rawReturn = searchParams.get('returnTo');

  const redirectAfterLogin = (profile: Profile) => {
    if (profile.role === 'seller') {
      navigate('/seller/dashboard', { replace: true });
      return;
    }
    if (profile.role === 'admin') {
      navigate('/admin', { replace: true });
      return;
    }
    if (profile.role === 'reseller') {
      navigate('/reseller/dashboard', { replace: true });
      return;
    }
    // Buyer redirect: checkout return path preserved; navbar login or no return path -> `/` hero
    const safeReturn = getSafeReturnPath(rawReturn, '/');
    if (safeReturn.startsWith('/checkout/') || safeReturn.startsWith('/account/')) {
      navigate(safeReturn, { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  };

  const handleDemoPick = (profileId: string) => {
    setError(null);
    const res = loginAsDemoProfile(profileId);
    if (!res.ok || !res.data) {
      setError(res.error || 'Login failed.');
      return;
    }
    redirectAfterLogin(res.data);
  };

  const handleCredentialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    setError(null);
    const res = loginWithCredentials(identifier, selectedRole);
    if (!res.ok || !res.data) {
      setError(res.error || 'Login failed.');
      return;
    }
    redirectAfterLogin(res.data);
  };

  const roleCards: {
    role: PrimaryLoginRole;
    titleBn: string;
    titleEn: string;
    descBn: string;
    descEn: string;
    icon: React.ReactNode;
  }[] = [
    {
      role: 'buyer',
      titleBn: 'ক্রেতা (Buyer)',
      titleEn: 'Buyer',
      descBn: 'দোকানভিত্তিক চেকআউট, অর্ডার ট্র্যাকিং ও রিভিউ',
      descEn: 'Per-shop checkout, order tracking & reviews',
      icon: <ShoppingBag className="w-7 h-7" />,
    },
    {
      role: 'seller',
      titleBn: 'বিক্রেতা (Seller)',
      titleEn: 'Seller',
      descBn: 'দোকান, পণ্য, স্টক, অর্ডার, ইনবক্স ও বাংলা এআই',
      descEn: 'Shop catalog, stock, orders, inbox & AI studio',
      icon: <Store className="w-7 h-7" />,
    },
    {
      role: 'admin',
      titleBn: 'অ্যাডমিন (Admin)',
      titleEn: 'Admin',
      descBn: 'মডারেশন, কমিশন সেটিংস, পেআউট ও পূর্ণ অডিট লগ',
      descEn: 'Moderation, commission settings, payouts & audit',
      icon: <Shield className="w-7 h-7" />,
    },
  ];

  const roleDemoAccounts = selectedRole
    ? profiles.filter((p) => p.role === selectedRole)
    : [];

  return (
    <StorefrontLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#3A2115]">
            {lang === 'bn' ? 'কুটিরোতে প্রবেশ করুন' : 'Sign in to Kutiro'}
          </h1>
          <p className="text-sm text-[#5C4033]">
            {lang === 'bn'
              ? 'প্রথমে আপনার ভূমিকা নির্বাচন করুন — তারপর শুধুমাত্র সেই ভূমিকার অ্যাকাউন্ট ও লগইন ফর্ম দেখাবে।'
              : 'First choose your role below. Accounts and sign-in options appear only after selecting a role.'}
          </p>
          {rawReturn && rawReturn.startsWith('/checkout/') && (
            <p className="text-xs font-semibold text-[#1B5E4B]">
              {lang === 'bn'
                ? 'ক্রেতা হিসেবে লগইন করলে আপনার নির্বাচিত দোকানের চেকআউটে ফিরে যাবেন।'
                : 'After Buyer sign-in you will return directly to your selected shop checkout.'}
            </p>
          )}
          {currentUser && (
            <p className="text-xs text-[#6E5041]">
              {lang === 'bn'
                ? `বর্তমান সেশন: ${currentUser.fullNameBn} (${currentUser.role}) — নতুন অ্যাকাউন্ট বাছাই করলে আগের সেশন সাইন-আউট ও ক্যাশ পরিষ্কার হবে।`
                : `Active session: ${currentUser.fullName} (${currentUser.role}) — switching signs out and clears scoped cache first.`}
            </p>
          )}
        </div>

        {/* EXACTLY THREE LARGE ROLE CARDS — always visible, with selected state & change-role */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {roleCards.map((card) => {
            const isSelected = selectedRole === card.role;
            return (
              <button
                key={card.role}
                type="button"
                onClick={() => {
                  setSelectedRole(card.role);
                  setError(null);
                }}
                className={`text-left p-6 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 min-h-[168px] ${
                  isSelected
                    ? 'bg-[#8A2E1C] text-[#FFF7E9] border-[#8A2E1C] shadow-md'
                    : 'bg-white text-[#3A2115] border-[#DFC9A8] hover:border-[#8A2E1C] hover:bg-[#FFFBF2]'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      isSelected ? 'bg-[#FFF7E9]/15 text-[#EFAE1A]' : 'bg-[#FFF7E9] text-[#8A2E1C]'
                    }`}
                  >
                    {card.icon}
                  </div>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#EFAE1A]">
                      <CheckCircle2 className="w-4 h-4" />
                      {lang === 'bn' ? 'নির্বাচিত' : 'Selected'}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="font-display font-bold text-xl">
                    {lang === 'bn' ? card.titleBn : card.titleEn}
                  </h2>
                  <p className={`text-xs sm:text-sm mt-1 ${isSelected ? 'text-[#F6E9D2]' : 'text-[#6E5041]'}`}>
                    {lang === 'bn' ? card.descBn : card.descEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected-Role Chooser ONLY (Nothing shown until a role is selected) */}
        {selectedRole && (
          <div className="bg-white rounded-3xl border border-[#DFC9A8] p-5 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E3CE] pb-4">
              <div>
                <h3 className="font-display font-bold text-lg sm:text-xl text-[#3A2115]">
                  {selectedRole === 'buyer'
                    ? lang === 'bn'
                      ? 'ক্রেতা হিসেবে প্রবেশ করুন (৫টি ডেমো অ্যাকাউন্ট)'
                      : 'Sign in as Buyer (5 Demo Accounts)'
                    : selectedRole === 'seller'
                      ? lang === 'bn'
                        ? 'বিক্রেতা হিসেবে প্রবেশ করুন (১০টি দোকান — প্রতি দোকানে ১টি)'
                        : 'Sign in as Seller (10 Shops — One per Shop)'
                      : lang === 'bn'
                        ? 'অ্যাডমিন স্যান্ডবক্স প্রবেশ (১টি ডেমো অ্যাকাউন্ট)'
                        : 'Admin Sandbox Sign-In (1 Demo Account)'}
                </h3>
                <p className="text-xs text-[#6E5041] mt-0.5">
                  {lang === 'bn'
                    ? 'কোনো পাসওয়ার্ড দেখানো হয় না। এক-ক্লিক ডেমো কার্ড বেছে নিন অথবা ইমেইল/ফোন দিয়ে লগইন করুন।'
                    : 'Passwords are never displayed. Choose a one-click sandbox card or sign in with email/phone.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRole(null)}
                className="text-xs font-semibold text-[#8A2E1C] underline cursor-pointer"
              >
                {lang === 'bn' ? 'ভূমিকা পরিবর্তন করুন' : 'Change role'}
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-[#FDECEC] border border-[#991B1B]/20 text-sm text-[#991B1B]">
                {error}
              </div>
            )}

            {/* Demo Account Cards strictly for the selected role (5 buyers / 10 sellers / 1 admin) */}
            {isDemoMode && (
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[#8A2E1C]">
                  {lang === 'bn'
                    ? 'এক-ক্লিক ডেমো অ্যাকাউন্ট (নমুনা / Demo · পাসওয়ার্ড ছাড়া)'
                    : 'One-Click Sandbox Accounts (Demo · No Passwords Shown)'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {roleDemoAccounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => handleDemoPick(acc.id)}
                      className="text-left p-4 rounded-2xl border border-[#E8D7BE] bg-[#FFFBF4] hover:border-[#8A2E1C] hover:bg-[#FFF7E9] transition-all cursor-pointer flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="font-semibold text-sm text-[#3A2115]">
                          {lang === 'bn' ? acc.fullNameBn : acc.fullName}
                        </div>
                        {acc.shopNameBn && (
                          <div className="text-xs font-semibold text-[#8A2E1C] mt-0.5">
                            {lang === 'bn' ? acc.shopNameBn : acc.shopNameEn}
                          </div>
                        )}
                        <div className="text-xs font-mono text-[#6E5041] mt-1 truncate">{acc.email}</div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[#6E5041] pt-2 border-t border-[#F0E3CE]">
                        <span>{districtLabel(acc.district, lang)}</span>
                        <span className="font-semibold text-[#8A2E1C] inline-flex items-center gap-0.5">
                          {lang === 'bn' ? 'প্রবেশ' : 'Enter'} <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Email / Phone Login Form */}
            <form onSubmit={handleCredentialSubmit} className="pt-4 border-t border-[#F0E3CE] space-y-3 max-w-md">
              <label className="block text-xs font-semibold text-[#3A2115]">
                {lang === 'bn' ? 'ইমেইল অথবা মোবাইল নম্বর দিয়ে লগইন' : 'Sign in with Email or Phone'}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    selectedRole === 'buyer'
                      ? 'buyer1@kutiro.demo / 01711000101'
                      : selectedRole === 'seller'
                        ? 'seller1@kutiro.demo / 01722000201'
                        : 'admin@kutiro.demo'
                  }
                  className="flex-1 h-11 px-4 rounded-full border border-[#DFC9A8] bg-white text-sm focus:outline-none focus:border-[#8A2E1C]"
                />
                <button
                  type="submit"
                  className="h-11 px-5 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  {lang === 'bn' ? 'লগইন' : 'Sign In'}
                </button>
              </div>
              {selectedRole !== 'admin' ? (
                <p className="text-xs text-[#6E5041]">
                  {lang === 'bn' ? 'নতুন অ্যাকাউন্ট খুলতে চান?' : 'New to Kutiro?'}{' '}
                  <Link to={`/register?role=${selectedRole}`} className="font-semibold text-[#8A2E1C] underline">
                    {lang === 'bn' ? 'এখানে রেজিস্টার করুন' : 'Register here'}
                  </Link>
                </p>
              ) : (
                <p className="text-xs text-[#6E5041]">
                  {lang === 'bn'
                    ? 'নিরাপত্তার কারণে অ্যাডমিন সেলফ-রেজিস্ট্রেশন বন্ধ। অ্যাডমিন ভূমিকা শুধুমাত্র সার্ভার-সাইড অনুমোদিত।'
                    : 'Admin self-registration is disabled. Admin privileges are provisioned strictly server-side.'}
                </p>
              )}
            </form>
          </div>
        )}

        {/* Subtle Reseller Access Link — NOT a 4th large card */}
        <div className="text-center pt-2">
          <Link
            to="/reseller/login"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#6E5041] hover:text-[#8A2E1C] underline underline-offset-4"
          >
            <UserCheck className="w-4 h-4 text-[#8A2E1C]" />
            <span>রিসেলার? আমন্ত্রণ লিংক দিয়ে প্রবেশ করুন / Reseller access</span>
          </Link>
        </div>
      </div>
    </StorefrontLayout>
  );
}
