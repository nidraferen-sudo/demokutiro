import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useKutiro } from '../lib/store';
import { formatNumber } from '../lib/i18n';

const DELIVERABLE_LINKS = [
  { to: '/app', bn: 'অ্যাপ হাব', en: 'App Hub' },
  { to: '/demo-user', bn: 'ডেমো ইউজার', en: 'Demo Users' },
  { to: '/demo-admin', bn: 'ডেমো অ্যাডমিন', en: 'Demo Admin' },
  { to: '/admin', bn: 'অ্যাডমিন প্যানেল', en: 'Admin Overview' },
  { to: '/data', bn: 'ডেটা ও গোপনীয়তা', en: 'Data & Privacy' },
  { to: '/security', bn: 'নিরাপত্তা', en: 'Security' },
  { to: '/architecture', bn: 'আর্কিটেকচার', en: 'Architecture' },
  { to: '/presentation', bn: 'প্রেজেন্টেশন', en: 'Presentation' },
  { to: '/pitchdeck', bn: 'পিচ ডেক', en: 'Pitch Deck' },
  { to: '/audit', bn: 'অডিট লগ', en: 'Audit Log' },
  { to: '/prompt', bn: 'মূল প্রম্পট', en: 'Prompt' },
  { to: '/documentation', bn: 'ডকুমেন্টেশন', en: 'Documentation' },
];

export function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const { lang, toggleLang, isDemoMode, cart, currentUser, logout } = useKutiro();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
    setMobileMenuOpen(false);
  };

  const roleHomePath =
    currentUser?.role === 'seller'
      ? '/seller/dashboard'
      : currentUser?.role === 'admin'
        ? '/admin'
        : currentUser?.role === 'reseller'
          ? '/reseller/dashboard'
          : '/account/orders';

  const handleLoginClick = () => {
    // Navbar login for buyer goes to `/` hero after auth unless currently inside checkout
    const isCheckout = location.pathname.startsWith('/checkout/');
    const target = isCheckout ? `/login?returnTo=${encodeURIComponent(location.pathname)}` : '/login';
    navigate(target);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF7E9] text-[#3A2115] overflow-x-hidden">
      {/* Demo isolation notice — strictly hidden in configured production */}
      {isDemoMode && (
        <div className="bg-[#3A2115] text-[#FFF7E9] text-[11px] sm:text-xs py-1.5 px-3 text-center">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
            <span className="font-mono font-semibold text-[#EFAE1A]">DEMO · SYNTHETIC DATA</span>
            <span className="opacity-90">
              {lang === 'bn'
                ? 'সকল দোকান, রিভিউ ও লেনদেন নমুনা। এটি প্রোডাকশন Auth/RLS নয়।'
                : 'All shops, reviews & payments are synthetic samples — not live production Auth/RLS.'}
            </span>
            <Link to="/data" className="underline text-[#EFAE1A] hover:text-white whitespace-nowrap">
              {lang === 'bn' ? 'বিস্তারিত (/data)' : 'Details (/data)'}
            </Link>
          </div>
        </div>
      )}

      {/* Cream Storefront Navbar */}
      <header className="sticky top-0 z-40 bg-[#FFF7E9]/95 backdrop-blur border-b border-[#E8D7BE]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-5">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <span className="w-8 h-8 rounded-full bg-[#8A2E1C] text-[#FFF7E9] flex items-center justify-center font-display font-bold text-base shadow-sm group-hover:bg-[#6D2214] transition-colors">
              কু
            </span>
            <span className="font-display font-bold text-lg sm:text-xl tracking-tight text-[#8A2E1C] whitespace-nowrap">
              {lang === 'bn' ? 'কুটিরো' : 'Kutiro'}
            </span>
          </Link>

          {/* Desktop Search */}
          <form onSubmit={handleSearchSubmit} className="hidden lg:flex flex-1 max-w-xs relative">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={lang === 'bn' ? 'জামদানি, আচার, মধু খুঁজুন...' : 'Search jamdani, achar, honey...'}
              className="w-full h-9 pl-9 pr-3 rounded-full bg-white border border-[#DFC9A8] text-sm text-[#3A2115] placeholder:text-[#8E7363] focus:outline-none focus:border-[#8A2E1C]"
            />
            <Search className="w-4 h-4 text-[#8A2E1C] absolute left-3 top-2.5 pointer-events-none" />
          </form>

          {/* Primary Navigation Links */}
          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-[#3A2115]">
            <Link to="/sellers" className="hover:text-[#8A2E1C] transition-colors whitespace-nowrap shrink-0">
              {lang === 'bn' ? 'দোকানসমূহ' : 'Shops'}
            </Link>
            <Link to="/search" className="hover:text-[#8A2E1C] transition-colors whitespace-nowrap shrink-0">
              {lang === 'bn' ? 'পণ্য' : 'Products'}
            </Link>
            <Link to="/orders/track" className="hover:text-[#8A2E1C] transition-colors whitespace-nowrap shrink-0">
              {lang === 'bn' ? 'অর্ডার ট্র্যাকিং' : 'Track Order'}
            </Link>
          </nav>

          {/* Right Controls: EN toggle, Cart, Login/Account */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              className="h-9 px-2.5 sm:px-3 rounded-full border border-[#DFC9A8] bg-white hover:bg-[#F6E9D2] text-xs font-semibold text-[#3A2115] transition-colors whitespace-nowrap cursor-pointer"
              aria-label="Toggle language"
            >
              {lang === 'bn' ? 'EN' : 'বাংলা'}
            </button>

            <Link
              to="/cart"
              className="relative h-9 px-2.5 sm:px-3 rounded-full border border-[#DFC9A8] bg-white hover:bg-[#F6E9D2] flex items-center gap-1.5 text-xs font-semibold text-[#3A2115] transition-colors whitespace-nowrap"
              aria-label={lang === 'bn' ? 'কার্ট' : 'Cart'}
            >
              <ShoppingBag className="w-4 h-4 text-[#8A2E1C]" />
              <span className="hidden sm:inline">{lang === 'bn' ? 'কার্ট' : 'Cart'}</span>
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#8A2E1C] text-[#FFF7E9] text-[11px] font-bold flex items-center justify-center tabular-nums">
                {formatNumber(totalCartItems, lang)}
              </span>
            </Link>

            {currentUser ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link
                  to={roleHomePath}
                  className="h-9 px-3 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-[#FFF7E9] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="max-w-[100px] truncate">
                    {lang === 'bn' ? currentUser.fullNameBn : currentUser.fullName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="h-9 w-9 rounded-full border border-[#DFC9A8] bg-white hover:bg-[#F6E9D2] flex items-center justify-center text-[#8A2E1C] cursor-pointer"
                  title={lang === 'bn' ? 'লগআউট' : 'Sign out'}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleLoginClick}
                className="h-9 px-3.5 sm:px-4 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-[#FFF7E9] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                {lang === 'bn' ? 'লগইন' : 'Login'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden h-9 w-9 rounded-full border border-[#DFC9A8] bg-white flex items-center justify-center text-[#3A2115] cursor-pointer"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E8D7BE] bg-[#FFF7E9] px-4 py-3 space-y-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={lang === 'bn' ? 'পণ্য বা দোকান খুঁজুন...' : 'Search products or shops...'}
                className="w-full h-10 pl-9 pr-3 rounded-full bg-white border border-[#DFC9A8] text-sm"
              />
              <Search className="w-4 h-4 text-[#8A2E1C] absolute left-3 top-3" />
            </form>
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              <Link to="/sellers" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-white border border-[#E8D7BE]">
                {lang === 'bn' ? 'দোকানসমূহ' : 'Shops'}
              </Link>
              <Link to="/search" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-white border border-[#E8D7BE]">
                {lang === 'bn' ? 'সব পণ্য' : 'All Products'}
              </Link>
              <Link to="/orders/track" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-white border border-[#E8D7BE]">
                {lang === 'bn' ? 'অর্ডার ট্র্যাকিং' : 'Track Order'}
              </Link>
              <Link to="/app" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-white border border-[#E8D7BE]">
                {lang === 'bn' ? 'অ্যাপ হাব' : 'App Hub'}
              </Link>
            </div>
            {currentUser && (
              <div className="flex items-center justify-between pt-2 border-t border-[#E8D7BE]">
                <Link
                  to={roleHomePath}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-[#8A2E1C] underline"
                >
                  {lang === 'bn' ? `${currentUser.fullNameBn} (${currentUser.role})` : `${currentUser.fullName} (${currentUser.role})`}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                    navigate('/');
                  }}
                  className="text-xs font-semibold text-[#8A2E1C] px-3 py-1.5 rounded-full border border-[#8A2E1C]"
                >
                  {lang === 'bn' ? 'লগআউট' : 'Sign out'}
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Warm Folk Footer linking ALL 12 Public Deliverables */}
      <footer className="bg-[#3A2115] text-[#FFF7E9] mt-12">
        <div className="alpana-border w-full" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#EFAE1A] text-[#3A2115] font-display font-bold flex items-center justify-center">
                কু
              </span>
              <span className="font-display font-bold text-xl">
                {lang === 'bn' ? 'কুটিরো (Kutiro)' : 'Kutiro (কুটিরো)'}
              </span>
            </div>
            <p className="text-sm text-[#EAD7C3] leading-relaxed">
              {lang === 'bn'
                ? 'বাংলার কুটির শিল্প, ঘরোয়া ও ফেসবুক উদ্যোক্তাদের জন্য বাংলা-প্রথম এআই সোশ্যাল-কমার্স প্ল্যাটফর্ম। প্রতিটি দোকানের আলাদা চেকআউট, ম্যানুয়াল পেমেন্ট লেজার ও শেয়ারেবল লিংক।'
                : 'Bangla-first AI social-commerce platform for Bangladeshi home-based and Facebook sellers, inspired by cottage crafts (কুটির শিল্প).'}
            </p>
            <p className="text-xs text-[#D4BBA3]">
              {lang === 'bn'
                ? 'দ্রষ্টব্য: কুটিরো ফেসবুক ও হোয়াটসঅ্যাপের সহায়ক প্ল্যাটফর্ম; কোনো অফিশিয়াল মেটা API বা ব্যাংক গেটওয়ে সংযোগ দাবি করে না।'
                : 'Disclosure: Complements Facebook & WhatsApp via shareable links and manual workflows; does not claim official Meta APIs or payment gateways.'}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#EFAE1A]">
              {lang === 'bn' ? 'কেনাকাটা ও উদ্যোক্তা' : 'Marketplace & Sellers'}
            </h3>
            <ul className="space-y-1.5 text-sm text-[#EAD7C3]">
              <li><Link to="/" className="hover:text-[#EFAE1A]">{lang === 'bn' ? 'মূল স্টোরফ্রন্ট' : 'Storefront Home'}</Link></li>
              <li><Link to="/sellers" className="hover:text-[#EFAE1A]">{lang === 'bn' ? 'সকল দোকান' : 'All Shops'}</Link></li>
              <li><Link to="/search" className="hover:text-[#EFAE1A]">{lang === 'bn' ? 'পণ্য অনুসন্ধান' : 'Search Catalog'}</Link></li>
              <li><Link to="/orders/track" className="hover:text-[#EFAE1A]">{lang === 'bn' ? 'অর্ডার ট্র্যাকিং' : 'Guest Order Tracking'}</Link></li>
              <li><Link to="/login" className="hover:text-[#EFAE1A]">{lang === 'bn' ? 'লগইন / ভূমিকা নির্বাচন' : 'Login / Role Chooser'}</Link></li>
              <li><Link to="/reseller/login" className="hover:text-[#EFAE1A]">{lang === 'bn' ? 'রিসেলার প্রবেশ' : 'Reseller Access'}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-5 space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#EFAE1A]">
              {lang === 'bn' ? '১২টি পাবলিক ডেলিভারেবল ও স্বচ্ছতা পাতা' : 'All 12 Public Deliverables & Governance'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 text-sm text-[#EAD7C3]">
              {DELIVERABLE_LINKS.map((item) => (
                <Link key={item.to} to={item.to} className="hover:text-[#EFAE1A] transition-colors truncate">
                  {lang === 'bn' ? item.bn : item.en}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-[#533322] py-4 px-4 sm:px-6 text-xs text-[#CBB29A] flex flex-col sm:flex-row items-center justify-between gap-2 max-w-7xl mx-auto">
          <span>© 2026 Kutiro (কুটিরো) — {lang === 'bn' ? 'বাংলার কুটির শিল্পের ডিজিটাল সঙ্গী' : 'Bangladeshi Social Commerce'}</span>
          <span>{isDemoMode ? 'DEMO · SYNTHETIC DATA' : 'Supabase + Static Vite SPA'}</span>
        </div>
      </footer>
    </div>
  );
}
