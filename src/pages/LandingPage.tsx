import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Radio, Search, ShieldCheck, Store, Truck } from 'lucide-react';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { ProductCard } from '../components/ProductCard';
import { IMAGES } from '../data/seedData';
import { CATEGORY_LABELS, districtLabel, formatNumber } from '../lib/i18n';
import { useKutiro } from '../lib/store';
import { ShopCategory } from '../types/kutiro';

const ALL_CATEGORIES: ShopCategory[] = [
  'food',
  'pickles_spices',
  'jamdani_clothing',
  'crafts',
  'tailoring',
  'honey_farm',
  'bakery',
  'home_accessories',
];

export function LandingPage() {
  const { lang, sellers, products, reviews, liveSessions, isDemoMode } = useKutiro();
  const [heroSearch, setHeroSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ShopCategory | 'all'>('all');
  const navigate = useNavigate();

  // Always show real approved non-demo sellers first; fall back to clearly labelled demo shops
  const approvedSellers = useMemo(() => {
    const approved = sellers.filter((s) => s.isApproved);
    const real = approved.filter((s) => !s.isDemo);
    const demo = approved.filter((s) => s.isDemo);
    return real.length > 0 ? [...real, ...demo] : demo;
  }, [sellers]);

  const approvedProducts = useMemo(() => {
    const approvedSellerIds = new Set(approvedSellers.map((s) => s.id));
    return products.filter((p) => p.isPublished && p.isApproved && approvedSellerIds.has(p.sellerId));
  }, [products, approvedSellers]);

  const sellerMap = useMemo(() => new Map(approvedSellers.map((s) => [s.id, s])), [approvedSellers]);

  const flashSaleProducts = useMemo(() => {
    const base =
      selectedCategory === 'all'
        ? approvedProducts.filter((p) => p.isFlashSale)
        : approvedProducts.filter((p) => p.category === selectedCategory);
    return (base.length >= 4 ? base : approvedProducts).slice(0, 4);
  }, [approvedProducts, selectedCategory]);

  const popularProducts = useMemo(() => {
    const filtered =
      selectedCategory === 'all'
        ? approvedProducts
        : approvedProducts.filter((p) => p.category === selectedCategory);
    return filtered.slice(0, 8);
  }, [approvedProducts, selectedCategory]);

  const featuredSellers = approvedSellers.slice(0, 5);
  const activeLive = liveSessions.find((ls) => ls.status === 'live') ?? liveSessions[0];

  const hasOnlyDemo = approvedSellers.length > 0 && approvedSellers.every((s) => s.isDemo);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <StorefrontLayout>
      {/* Compact Hero on 360px mobile so 2x2 Flash Sale cards appear near/above fold; full two-column split on desktop */}
      <section className="alpana-bg border-b border-[#E8D7BE]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-10 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-stretch">
            {/* Left: Bangla Copy, Search, Two CTAs */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-3 sm:space-y-5">
              <div className="text-xs sm:text-sm font-medium text-[#8A2E1C] flex items-center gap-2">
                <span>{lang === 'bn' ? 'বাংলার কুটির শিল্প · ঘরোয়া ও ফেসবুক উদ্যোক্তা' : 'Bangladeshi Cottage Crafts · Home & Facebook Sellers'}</span>
                {hasOnlyDemo && (
                  <span className="text-[#6E5041]">· {lang === 'bn' ? 'নমুনা ক্যাটালগ' : 'Demo Catalog'}</span>
                )}
              </div>

              <h1 className="font-display font-bold text-2xl sm:text-4xl lg:text-[2.85rem] leading-[1.2] text-[#3A2115]">
                {lang === 'bn'
                  ? 'ঘরোয়া উদ্যোক্তার হাতে গড়া পণ্য, সরাসরি নিজের শপ লিংকে।'
                  : 'Handcrafted Bangladeshi goods, ordered directly from each maker’s own shop.'}
              </h1>

              <p className="text-xs sm:text-base text-[#5C4033] max-w-xl leading-relaxed hidden sm:block">
                {lang === 'bn'
                  ? 'ফেসবুক পেজ, হোয়াটসঅ্যাপ ও লাইভ বিক্রেতাদের জন্য আলাদা শপ চেকআউট, ম্যানুয়াল বিকাশ/নগদ/সিওডি যাচাই ও বাংলা এআই সহায়তা।'
                  : 'Independent per-shop checkout, manual bKash/Nagad/COD verification ledgers, shareable Facebook/WhatsApp links, and Bangla AI tools.'}
              </p>

              {/* Hero Search */}
              <form onSubmit={handleHeroSearch} className="flex gap-2 max-w-xl">
                <div className="relative flex-1">
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder={
                      lang === 'bn'
                        ? 'জামদানি, আমের আচার, মধু বা দোকানের নাম...'
                        : 'Search jamdani, mango achar, honey, shops...'
                    }
                    className="w-full h-10 sm:h-12 pl-10 pr-4 rounded-full bg-white border border-[#DFC9A8] text-sm text-[#3A2115] shadow-xs focus:outline-none focus:border-[#8A2E1C]"
                  />
                  <Search className="w-4 h-4 text-[#8A2E1C] absolute left-3.5 top-3 sm:top-4" />
                </div>
                <button
                  type="submit"
                  className="h-10 sm:h-12 px-4 sm:px-6 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-[#FFF7E9] text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors"
                >
                  {lang === 'bn' ? 'খুঁজুন' : 'Search'}
                </button>
              </form>

              {/* Two CTAs */}
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/sellers"
                  className="h-10 sm:h-11 px-4 sm:px-6 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-[#FFF7E9] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>{lang === 'bn' ? 'সব দোকান দেখুন' : 'Explore Shops'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register?role=seller"
                  className="h-10 sm:h-11 px-4 sm:px-6 rounded-full bg-white hover:bg-[#F6E9D2] border border-[#8A2E1C] text-[#8A2E1C] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Store className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'নিজের দোকান খুলুন' : 'Open Your Shop'}</span>
                </Link>
              </div>
            </div>

            {/* Right: Handmade Goods Editorial Image (hidden on tiny 360px hero so 2x2 product area appears immediately above fold!) */}
            <div className="hidden sm:block lg:col-span-5">
              <div className="h-full min-h-[260px] rounded-3xl overflow-hidden border border-[#DFC9A8] bg-[#F6E9D2] shadow-sm relative">
                <img
                  src={IMAGES.hero}
                  alt={lang === 'bn' ? 'বাংলার হাতে তৈরি জামদানি, মধু, আচার ও মাটির পাত্র' : 'Authentic Bangladeshi handmade Jamdani, honey, pickle, and clay crafts'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 bg-[#3A2115]/85 backdrop-blur-xs text-[#FFF7E9] rounded-2xl px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <span>
                    {lang === 'bn'
                      ? 'প্রতিটি দোকানের আলাদা চেকআউট ও ডেলিভারি হিসাব'
                      : 'Independent per-shop checkout & delivery fee'}
                  </span>
                  <span className="font-mono text-[#EFAE1A] shrink-0">
                    {isDemoMode ? (lang === 'bn' ? 'নমুনা' : 'Demo') : 'Live'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* First Product Area: Category Chips + 4-Card Flash Sale (2x2 on 360px mobile!) */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-4 sm:pt-8 pb-6 space-y-4">
        {/* Interactive Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`h-9 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#8A2E1C] text-[#FFF7E9] border-[#8A2E1C]'
                : 'bg-white text-[#3A2115] border-[#DFC9A8] hover:bg-[#F6E9D2]'
            }`}
          >
            {lang === 'bn' ? 'সকল ক্যাটাগরি' : 'All Categories'}
          </button>
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`h-9 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#8A2E1C] text-[#FFF7E9] border-[#8A2E1C]'
                  : 'bg-white text-[#3A2115] border-[#DFC9A8] hover:bg-[#F6E9D2]'
              }`}
            >
              {CATEGORY_LABELS[cat][lang]}
            </button>
          ))}
        </div>

        {/* 4-Card Flash Sale (2x2 on 360px, 4-col on lg) */}
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-2xl text-[#3A2115]">
              {lang === 'bn' ? 'আজকের বাছাইকৃত ফ্ল্যাশ অফার' : 'Featured Craft Offers'}
            </h2>
            <p className="text-xs text-[#6E5041]">
              {lang === 'bn'
                ? hasOnlyDemo
                  ? 'নমুনা (Demo) উদ্যোক্তাদের হাতে তৈরি জনপ্রিয় ৪টি পণ্য'
                  : 'অনুমোদিত উদ্যোক্তাদের বাছাইকৃত পণ্য'
                : hasOnlyDemo
                  ? '4 labelled synthetic demo products from local makers'
                  : 'Curated products from approved sellers'}
            </p>
          </div>
          <Link to="/search" className="text-xs sm:text-sm font-semibold text-[#8A2E1C] hover:underline whitespace-nowrap">
            {lang === 'bn' ? 'সব দেখুন →' : 'View all →'}
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {flashSaleProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} seller={sellerMap.get(prod.sellerId)} compact />
          ))}
        </div>
      </section>

      {/* Three Data-Backed Stats (Never invented traction) */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 py-4">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-5 bg-white rounded-2xl border border-[#E8D7BE] p-3.5 sm:p-6">
          <div className="text-center sm:text-left sm:flex sm:items-baseline sm:justify-between border-r border-[#F0E3CE] pr-2 sm:pr-5">
            <div className="text-xl sm:text-3xl font-display font-bold text-[#8A2E1C] tabular-nums">
              {formatNumber(approvedSellers.length, lang)}
            </div>
            <div className="text-[11px] sm:text-sm text-[#5C4033]">
              {lang === 'bn'
                ? hasOnlyDemo
                  ? 'নমুনা উদ্যোক্তা দোকান'
                  : 'অনুমোদিত দোকান'
                : hasOnlyDemo
                  ? 'Demo Artisan Shops'
                  : 'Approved Shops'}
            </div>
          </div>
          <div className="text-center sm:text-left sm:flex sm:items-baseline sm:justify-between border-r border-[#F0E3CE] pr-2 sm:pr-5">
            <div className="text-xl sm:text-3xl font-display font-bold text-[#1B5E4B] tabular-nums">
              {formatNumber(approvedProducts.length, lang)}
            </div>
            <div className="text-[11px] sm:text-sm text-[#5C4033]">
              {lang === 'bn' ? 'দ্বিভাষিক পণ্য' : 'Bilingual Products'}
            </div>
          </div>
          <div className="text-center sm:text-left sm:flex sm:items-baseline sm:justify-between">
            <div className="text-xl sm:text-3xl font-display font-bold text-[#3A2115] tabular-nums">
              {formatNumber(reviews.filter((r) => r.isApproved).length, lang)}
            </div>
            <div className="text-[11px] sm:text-sm text-[#5C4033]">
              {lang === 'bn'
                ? hasOnlyDemo
                  ? 'নমুনা ক্রেতা রিভিউ'
                  : 'যাচাইকৃত রিভিউ'
                : hasOnlyDemo
                  ? 'Sample Reviews'
                  : 'Verified Reviews'}
            </div>
          </div>
        </div>
      </section>

      {/* Maroon Artisan Ticker */}
      <section className="bg-[#8A2E1C] text-[#FFF7E9] py-2.5 overflow-hidden my-4" aria-label="Platform highlights">
        <div className="animate-kutiro-ticker gap-10 text-xs sm:text-sm font-medium whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10 pr-10">
              <span>✦ {lang === 'bn' ? 'প্রতিটি দোকানের আলাদা চেকআউট ও ডেলিভারি চার্জ' : 'Independent Per-Shop Checkout & Delivery Fee'}</span>
              <span className="text-[#EFAE1A]">✦ {lang === 'bn' ? 'পিকআপ ৳০ · একই জেলা ৳৭০ · অন্য জেলা কুরিয়ার ৳১২০ (ডেমো রেট)' : 'Pickup ৳0 · Same District ৳70 · Inter-District ৳120 (Demo Rates)'}</span>
              <span>✦ {lang === 'bn' ? 'বিকাশ / নগদ ম্যানুয়াল TrxID ও ক্যাশ অন ডেলিভারি লেজার' : 'Manual bKash / Nagad TrxID & COD Ledgers'}</span>
              <span className="text-[#EFAE1A]">✦ {lang === 'bn' ? 'ফেসবুক ও হোয়াটসঅ্যাপ শেয়ারেবল শপ লিংক' : 'Shareable Facebook & WhatsApp Shop Links'}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Five Featured Sellers */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#3A2115]">
              {lang === 'bn' ? 'বাছাইকৃত ৫টি উদ্যোক্তা দোকান' : '5 Featured Makers'}
            </h2>
            <p className="text-xs sm:text-sm text-[#6E5041]">
              {lang === 'bn'
                ? 'সরাসরি উদ্যোক্তার শপ পেজে গিয়ে পণ্য দেখুন ও শেয়ার করুন'
                : 'Visit each maker’s storefront directly with shareable links'}
            </p>
          </div>
          <Link to="/sellers" className="text-xs sm:text-sm font-semibold text-[#8A2E1C] hover:underline whitespace-nowrap">
            {lang === 'bn' ? 'সব ১০টি দোকান →' : 'All 10 shops →'}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {featuredSellers.map((seller) => {
            const count = approvedProducts.filter((p) => p.sellerId === seller.id).length;
            return (
              <Link
                key={seller.id}
                to={`/shop/${seller.slug}`}
                className="group bg-white rounded-2xl border border-[#E8D7BE] p-3.5 hover:shadow-md hover:border-[#8A2E1C]/40 transition-all flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#F6E9D2]">
                    <img
                      src={seller.coverImageUrl}
                      alt={lang === 'bn' ? seller.shopNameBn : seller.shopNameEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div>
                    <div className="text-[11px] text-[#6E5041] flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#8A2E1C]" />
                      <span>{districtLabel(seller.district, lang)}</span>
                      <span>·</span>
                      <span>{CATEGORY_LABELS[seller.category][lang]}</span>
                    </div>
                    <h3 className="font-display font-bold text-base text-[#3A2115] group-hover:text-[#8A2E1C] mt-0.5 line-clamp-1">
                      {lang === 'bn' ? seller.shopNameBn : seller.shopNameEn}
                    </h3>
                    <p className="text-xs text-[#6E5041] line-clamp-2 mt-1">
                      {lang === 'bn' ? seller.taglineBn : seller.taglineEn}
                    </p>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#F4E9D6] flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1B5E4B] tabular-nums">
                    {formatNumber(count, lang)} {lang === 'bn' ? 'টি পণ্য' : 'products'}
                  </span>
                  {seller.isDemo && (
                    <span className="text-[11px] text-[#8A2E1C]">{lang === 'bn' ? 'নমুনা / Demo' : 'Demo'}</span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Facebook Live Companion Banner */}
      {activeLive && (
        <section className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
          <div className="bg-white rounded-2xl border border-[#DFC9A8] p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#8A2E1C] flex items-center gap-1.5">
                <Radio className="w-4 h-4" />
                <span>{lang === 'bn' ? 'ফেসবুক লাইভ কম্প্যানিয়ন (কোনো হোস্টেড স্ট্রিম নয়)' : 'Facebook Live Companion (No Hosted Video Stream)'}</span>
              </div>
              <h3 className="font-display font-bold text-lg text-[#3A2115]">
                {lang === 'bn' ? activeLive.titleBn : activeLive.titleEn}
              </h3>
              <p className="text-xs text-[#6E5041]">
                {lang === 'bn'
                  ? 'লাইভ চলাকালীন পিন করা পণ্য সরাসরি কার্টে যোগ করুন অথবা বিক্রেতার শেয়ার করা ফেসবুক লাইভ দেখুন।'
                  : 'Shop pinned items from the scheduled Facebook Live session directly on Kutiro.'}
              </p>
            </div>
            <Link
              to={`/live/${activeLive.id}`}
              className="h-10 px-5 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0"
            >
              <span>{lang === 'bn' ? 'লাইভ পিন পণ্য দেখুন' : 'Open Live Companion'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}

      {/* Popular Product Grid */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#3A2115]">
              {lang === 'bn' ? 'জনপ্রিয় ঘরোয়া পণ্যসমূহ' : 'Popular Handcrafted Goods'}
            </h2>
            <p className="text-xs sm:text-sm text-[#6E5041]">
              {lang === 'bn' ? 'একাধিক দোকান থেকে কার্টে রাখুন, প্রতিটি দোকানের চেকআউট আলাদা' : 'Add from multiple makers; check out each shop independently'}
            </p>
          </div>
          <Link to="/search" className="text-xs sm:text-sm font-semibold text-[#8A2E1C] hover:underline">
            {lang === 'bn' ? 'খুঁজুন →' : 'Browse all →'}
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {popularProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} seller={sellerMap.get(prod.sellerId)} />
          ))}
        </div>
      </section>

      {/* Story / How-It-Works + Why-Buy Dotted Seller-Story Path */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 py-8">
        <div className="bg-white rounded-3xl border border-[#E8D7BE] p-5 sm:p-8 lg:p-10 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display font-bold text-xl sm:text-3xl text-[#3A2115]">
              {lang === 'bn' ? 'কুটিরো যেভাবে ঘরোয়া উদ্যোক্তা ও ক্রেতাকে যুক্ত করে' : 'How Kutiro Bridges Makers & Buyers'}
            </h2>
            <p className="text-sm text-[#5C4033]">
              {lang === 'bn'
                ? 'ফেসবুক ইনবক্স বা হোয়াটসঅ্যাপের পাশাপাশি প্রতিটি উদ্যোক্তার জন্য স্বচ্ছ অর্ডার টিকেট, ডেলিভারি হিসাব ও ম্যানুয়াল পেমেন্ট যাচাই।'
                : 'Clear per-shop order tickets, district-aware delivery fees, and transparent manual payment records alongside Facebook & WhatsApp.'}
            </p>
          </div>

          {/* Dotted Seller-Story Timeline */}
          <div className="relative grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="hidden md:block absolute top-6 left-8 right-8 border-t-2 border-dashed border-[#DFC9A8]" />
            {[
              {
                step: '০১',
                stepEn: '01',
                icon: <Store className="w-5 h-5 text-[#8A2E1C]" />,
                titleBn: 'শপ লিংক শেয়ার',
                titleEn: 'Share Shop Link',
                descBn: 'উদ্যোক্তা ৪ ধাপে বাংলায় দোকান খুলে ফেসবুক পেজ ও হোয়াটসঅ্যাপে লিংক শেয়ার করেন।',
                descEn: 'Makers onboard in 4 Bangla steps and share shop/product links on Facebook & WhatsApp.',
              },
              {
                step: '০২',
                stepEn: '02',
                icon: <Truck className="w-5 h-5 text-[#1B5E4B]" />,
                titleBn: 'দোকানভিত্তিক চেকআউট',
                titleEn: 'Per-Shop Checkout',
                descBn: 'একই কার্টে একাধিক দোকান থাকলেও প্রতিটি দোকানের অর্ডার, ডেলিভারি ফি ও নম্বর সম্পূর্ণ আলাদা।',
                descEn: 'Cart groups by shop; each shop gets its own order number, delivery fee, and payment instructions.',
              },
              {
                step: '০৩',
                stepEn: '03',
                icon: <ShieldCheck className="w-5 h-5 text-[#8A2E1C]" />,
                titleBn: 'ম্যানুয়াল বিকাশ/নগদ/COD',
                titleEn: 'Manual Payment Ledger',
                descBn: 'বিক্রেতার নম্বরে পেমেন্ট করে TrxID জমা দিন; বিক্রেতা যাচাই করলে অ্যাপেন্ড-অনলি লেজারে নথিভুক্ত হয়।',
                descEn: 'Submit bKash/Nagad TrxID or choose COD; seller verifies into an immutable append-only ledger.',
              },
              {
                step: '০৪',
                stepEn: '04',
                icon: <ArrowRight className="w-5 h-5 text-[#1B5E4B]" />,
                titleBn: 'নিরাপদ ট্র্যাকিং ও এআই',
                titleEn: 'Tracking & Scoped AI',
                descBn: 'অর্ডার নম্বর ও ফোনে গেস্ট ট্র্যাকিং এবং প্রতিটি দোকানের অনুমোদিত তথ্যে বাংলা এআই সহায়তা।',
                descEn: 'Guest tracking via order number + phone, plus role-isolated Bangla AI assistants with non-AI fallback.',
              },
            ].map((item) => (
              <div key={item.stepEn} className="relative flex flex-col gap-2.5">
                <div className="w-12 h-12 rounded-full bg-[#FFF7E9] border-2 border-[#E8D7BE] flex items-center justify-center font-display font-bold text-[#8A2E1C] z-10">
                  {lang === 'bn' ? item.step : item.stepEn}
                </div>
                <h3 className="font-display font-bold text-base text-[#3A2115]">
                  {lang === 'bn' ? item.titleBn : item.titleEn}
                </h3>
                <p className="text-xs sm:text-sm text-[#5C4033] leading-relaxed">
                  {lang === 'bn' ? item.descBn : item.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}
