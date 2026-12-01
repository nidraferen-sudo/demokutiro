import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Search, Store, X } from 'lucide-react';
import { useKutiro } from '../lib/store';

export interface NavGroup {
  labelBn: string;
  labelEn: string;
  items: { to: string; labelBn: string; labelEn: string; icon: React.ReactNode; badge?: number }[];
}

interface DashboardShellProps {
  titleBn: string;
  titleEn: string;
  subtitleBn?: string;
  subtitleEn?: string;
  groups: NavGroup[];
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  children: React.ReactNode;
}

export function DashboardShell({
  titleBn,
  titleEn,
  subtitleBn,
  subtitleEn,
  groups,
  searchValue,
  onSearchChange,
  children,
}: DashboardShellProps) {
  const { lang, toggleLang, currentUser, logout, isDemoMode } = useKutiro();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const renderNav = (onNavigate?: () => void) => (
    <div className="space-y-5">
      {groups.map((g) => (
        <div key={g.labelEn} className="space-y-1">
          <div className="px-3 text-[11px] font-semibold text-[#8E7363]">
            {lang === 'bn' ? g.labelBn : g.labelEn}
          </div>
          {g.items.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-full text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#FFF7E9] text-[#8A2E1C] font-semibold border border-[#E8D7BE]'
                    : 'text-[#4B362A] hover:bg-[#FAF6F0]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{lang === 'bn' ? item.labelBn : item.labelEn}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#8A2E1C] text-white text-[11px] font-bold tabular-nums">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-[#3A2115] flex flex-col overflow-x-hidden">
      {isDemoMode && (
        <div className="bg-[#3A2115] text-[#FFF7E9] text-[11px] py-1 px-3 text-center">
          <span className="font-mono font-semibold text-[#EFAE1A] mr-2">DEMO · SYNTHETIC DATA</span>
          <span>{lang === 'bn' ? 'স্যান্ডবক্স ওয়ার্কস্পেস — বাস্তব লেনদেন নয়' : 'Sandbox workspace — synthetic records only'}</span>
        </div>
      )}

      {/* Top Workspace Bar */}
      <header className="sticky top-0 z-30 h-14 bg-white border-b border-neutral-200 px-3 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="lg:hidden h-10 w-10 rounded-full border border-neutral-200 flex items-center justify-center text-[#3A2115] cursor-pointer shrink-0"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="w-7 h-7 rounded-full bg-[#8A2E1C] text-[#FFF7E9] font-display font-bold text-sm flex items-center justify-center">
              কু
            </span>
            <span className="font-display font-bold text-base text-[#8A2E1C] hidden sm:inline">
              {lang === 'bn' ? 'কুটিরো' : 'Kutiro'}
            </span>
          </Link>
          <span className="text-neutral-300 hidden sm:inline">/</span>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-sm sm:text-base text-[#3A2115] truncate">
              {lang === 'bn' ? titleBn : titleEn}
            </h1>
            {(subtitleBn || subtitleEn) && (
              <p className="text-[11px] text-[#6E5041] truncate hidden md:block">
                {lang === 'bn' ? subtitleBn : subtitleEn}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onSearchChange && (
            <div className="hidden md:block relative w-52">
              <input
                type="search"
                value={searchValue ?? ''}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={lang === 'bn' ? 'খুঁজুন...' : 'Filter...'}
                className="w-full h-9 pl-8 pr-3 rounded-full bg-[#FAF8F5] border border-neutral-200 text-xs focus:outline-none focus:border-[#8A2E1C]"
              />
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-2.5" />
            </div>
          )}

          <button
            type="button"
            onClick={toggleLang}
            className="h-9 px-3 rounded-full border border-neutral-200 text-xs font-semibold hover:bg-[#FFF7E9] cursor-pointer"
          >
            {lang === 'bn' ? 'EN' : 'বাংলা'}
          </button>

          <Link
            to="/"
            className="hidden sm:inline-flex h-9 px-3 rounded-full border border-neutral-200 text-xs font-medium items-center gap-1.5 hover:bg-[#FFF7E9]"
          >
            <Store className="w-3.5 h-3.5 text-[#8A2E1C]" />
            <span>{lang === 'bn' ? 'স্টোরফ্রন্ট' : 'Storefront'}</span>
          </Link>

          {currentUser && (
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="h-9 px-3 rounded-full bg-[#FFF7E9] border border-[#E8D7BE] text-xs font-semibold text-[#8A2E1C] flex items-center gap-1.5 cursor-pointer"
              title={lang === 'bn' ? 'সাইন আউট / ভূমিকা বদল' : 'Sign out / Switch role'}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'bn' ? 'লগআউট' : 'Sign out'}</span>
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 border-r border-neutral-200 bg-white p-4 overflow-y-auto">
          {currentUser && (
            <div className="mb-5 pb-4 border-b border-neutral-100 px-2">
              <div className="text-sm font-semibold text-[#3A2115] truncate">
                {lang === 'bn' ? currentUser.fullNameBn : currentUser.fullName}
              </div>
              <div className="text-xs text-[#6E5041] truncate">{currentUser.email}</div>
              <div className="text-[11px] font-mono text-[#8A2E1C] mt-1">
                role: {currentUser.role}
              </div>
            </div>
          )}
          {renderNav()}
        </aside>

        {/* Mobile Slide-Over Sidebar */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
            <div className="relative w-72 max-w-[85vw] bg-white h-full p-4 overflow-y-auto shadow-xl">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-200">
                <span className="font-display font-bold text-[#8A2E1C]">
                  {lang === 'bn' ? titleBn : titleEn}
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="h-9 w-9 rounded-full border border-neutral-200 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderNav(() => setDrawerOpen(false))}
            </div>
          </div>
        )}

        {/* Main Clean White Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 bg-[#FCFBFA]">
          {children}
        </main>
      </div>
    </div>
  );
}
