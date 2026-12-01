import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { BD_DISTRICTS, CATEGORY_LABELS, districtLabel } from '../lib/i18n';
import { useKutiro } from '../lib/store';
import { ShopCategory } from '../types/kutiro';

export function RegisterPage() {
  const { lang, registerAccount } = useKutiro();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  // Strictly buyer or seller only — NO admin self-registration
  const initialRole = params.get('role') === 'seller' ? 'seller' : 'buyer';
  const [role, setRole] = useState<'buyer' | 'seller'>(initialRole);
  const [fullName, setFullName] = useState('');
  const [fullNameBn, setFullNameBn] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState<string>('Dhaka');
  const [shopNameBn, setShopNameBn] = useState('');
  const [shopNameEn, setShopNameEn] = useState('');
  const [category, setCategory] = useState<ShopCategory>('food');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = registerAccount({
      role,
      fullName,
      fullNameBn,
      email,
      phone,
      district,
      shopNameBn: role === 'seller' ? shopNameBn : undefined,
      shopNameEn: role === 'seller' ? shopNameEn : undefined,
      category: role === 'seller' ? category : undefined,
    });
    if (!res.ok) {
      setError(res.error || 'Registration failed.');
      return;
    }
    navigate(role === 'seller' ? '/seller/settings' : '/', { replace: true });
  };

  return (
    <StorefrontLayout>
      <div className="max-w-xl mx-auto px-4 py-8 sm:py-12">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="font-display font-bold text-2xl text-[#3A2115]">
              {lang === 'bn' ? 'নতুন অ্যাকাউন্ট তৈরি করুন' : 'Create a Kutiro Account'}
            </h1>
            <p className="text-xs sm:text-sm text-[#6E5041] mt-1">
              {lang === 'bn'
                ? 'ক্রেতা অথবা উদ্যোক্তা (বিক্রেতা) হিসেবে যোগ দিন। অ্যাডমিন অ্যাকাউন্ট সেলফ-রেজিস্ট্রেশন করা যায় না।'
                : 'Register as a Buyer or Seller. Admin self-registration is strictly disabled.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 bg-[#FFF7E9] rounded-full border border-[#E8D7BE]">
            <button
              type="button"
              onClick={() => setRole('buyer')}
              className={`h-10 rounded-full text-sm font-semibold cursor-pointer ${
                role === 'buyer' ? 'bg-[#8A2E1C] text-white' : 'text-[#3A2115]'
              }`}
            >
              {lang === 'bn' ? 'ক্রেতা (Buyer)' : 'Buyer'}
            </button>
            <button
              type="button"
              onClick={() => setRole('seller')}
              className={`h-10 rounded-full text-sm font-semibold cursor-pointer ${
                role === 'seller' ? 'bg-[#8A2E1C] text-white' : 'text-[#3A2115]'
              }`}
            >
              {lang === 'bn' ? 'বিক্রেতা (Seller)' : 'Seller'}
            </button>
          </div>

          {error && <div className="p-3 rounded-xl bg-[#FDECEC] text-sm text-[#991B1B]">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'পূর্ণ নাম (ইংরেজি)' : 'Full Name (English)'} *</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-[#DFC9A8] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'পূর্ণ নাম (বাংলা)' : 'Full Name (Bangla)'}</label>
                <input value={fullNameBn} onChange={(e) => setFullNameBn(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-[#DFC9A8] text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'ইমেইল' : 'Email'} *</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-[#DFC9A8] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'মোবাইল নম্বর' : 'Phone Number'} *</label>
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="017XXXXXXXX" className="w-full h-11 px-3.5 rounded-xl border border-[#DFC9A8] text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'জেলা' : 'District'}</label>
              <select value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-[#DFC9A8] bg-white text-sm">
                {BD_DISTRICTS.map((d) => (
                  <option key={d} value={d}>{districtLabel(d, lang)}</option>
                ))}
              </select>
            </div>

            {role === 'seller' && (
              <div className="p-4 rounded-2xl bg-[#FFF7E9] border border-[#E8D7BE] space-y-3">
                <div className="text-xs font-bold text-[#8A2E1C]">
                  {lang === 'bn' ? 'ধাপ ১/৪: আপনার দোকানের প্রাথমিক তথ্য' : 'Step 1/4: Initial Shop Details'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'দোকানের নাম (বাংলা)' : 'Shop Name (Bangla)'} *</label>
                    <input required value={shopNameBn} onChange={(e) => setShopNameBn(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#DFC9A8] bg-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'দোকানের নাম (ইংরেজি)' : 'Shop Name (English)'} *</label>
                    <input required value={shopNameEn} onChange={(e) => setShopNameEn(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#DFC9A8] bg-white text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as ShopCategory)} className="w-full h-10 px-3 rounded-xl border border-[#DFC9A8] bg-white text-sm">
                    {(Object.keys(CATEGORY_LABELS) as ShopCategory[]).map((cat) => (
                      <option key={cat} value={cat}>{CATEGORY_LABELS[cat][lang]}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <button type="submit" className="w-full h-12 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white font-semibold text-sm cursor-pointer">
              {role === 'seller'
                ? lang === 'bn'
                  ? 'দোকান তৈরি করে অনবোর্ডিং শুরু করুন'
                  : 'Create Shop & Continue Onboarding'
                : lang === 'bn'
                  ? 'ক্রেতা অ্যাকাউন্ট তৈরি করুন'
                  : 'Create Buyer Account'}
            </button>
          </form>

          <p className="text-xs text-center text-[#6E5041]">
            {lang === 'bn' ? 'ইতিমধ্যেই অ্যাকাউন্ট আছে?' : 'Already have an account?'}{' '}
            <Link to="/login" className="font-semibold text-[#8A2E1C] underline">{lang === 'bn' ? 'লগইন করুন' : 'Sign in'}</Link>
          </p>
        </div>
      </div>
    </StorefrontLayout>
  );
}
