import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Boxes,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  Radio,
  Receipt,
  RefreshCw,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { DashboardShell, NavGroup } from '../components/DashboardShell';
import { ShareButtonRow } from '../components/ShareButtonRow';
import { extractSocialOrderFromChat, invokeKutiroAi } from '../lib/aiEngine';
import {
  BD_DISTRICTS,
  CATEGORY_LABELS,
  districtLabel,
  formatDateShort,
  formatNumber,
  formatTaka,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  statusToneClasses,
} from '../lib/i18n';
import { useKutiro } from '../lib/store';
import { DeliveryMethod, OrderStatus, PaymentMethod, ShopCategory } from '../types/kutiro';
import { SellerAdvancedSection } from './SellerAdvancedPages';

export type SellerSection =
  | 'dashboard'
  | 'products'
  | 'orders'
  | 'customers'
  | 'inbox'
  | 'inventory'
  | 'live'
  | 'resellers'
  | 'payments'
  | 'knowledge'
  | 'commissions'
  | 'analytics'
  | 'marketing'
  | 'settings';

export function SellerWorkspacePage({ section }: { section: SellerSection }) {
  const {
    lang,
    currentUser,
    sellers,
    products,
    orders,
    customers,
    payments,
    paymentEvents,
    conversations,
    messages,
    returns,
    notifications,
    knowledgeEntries,
    agentMemory,
    saveProduct,
    toggleProductVisibility,
    deleteProduct,
    restockProduct,
    transitionOrderStatus,
    placeShopOrder,
    reviewManualPayment,
    recordCodCollection,
    sendMessage,
    decideReturn,
  } = useKutiro();

  const [searchTerm, setSearchTerm] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  // New Product form
  const [showAddProd, setShowAddProd] = useState(false);
  const [pNameBn, setPNameBn] = useState('');
  const [pNameEn, setPNameEn] = useState('');
  const [pDescBn, setPDescBn] = useState('');
  const [pPrice, setPPrice] = useState('450');
  const [pStock, setPStock] = useState('12');
  const [pCategory, setPCategory] = useState<ShopCategory>('food');

  // Social Chat-Paste Order Extractor state
  const [rawChat, setRawChat] = useState('');
  const [socialName, setSocialName] = useState('');
  const [socialPhone, setSocialPhone] = useState('');
  const [socialDistrict, setSocialDistrict] = useState('Dhaka');
  const [socialAddress, setSocialAddress] = useState('');
  const [socialProductId, setSocialProductId] = useState('');
  const [socialQty, setSocialQty] = useState(1);
  const [socialPayMethod, setSocialPayMethod] = useState<PaymentMethod>('cod');
  const [socialDeliveryMethod, setSocialDeliveryMethod] = useState<DeliveryMethod>('courier');
  const [socialSource, setSocialSource] = useState<'facebook_chat' | 'whatsapp' | 'facebook_live'>('facebook_chat');

  // Inbox state
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [aiDraftPendingApproval, setAiDraftPendingApproval] = useState(false);

  // Dashboard Seller Assistant Quick Prompt
  const [assistantOutput, setAssistantOutput] = useState<string | null>(null);

  const seller = useMemo(() => {
    if (!currentUser) return undefined;
    if (currentUser.role === 'seller') {
      return sellers.find((s) => s.ownerId === currentUser.id);
    }
    return undefined;
  }, [currentUser, sellers]);

  if (!currentUser || currentUser.role !== 'seller' || !seller) {
    return (
      <div className="min-h-screen bg-[#FFF7E9] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-8 max-w-md text-center space-y-4">
          <h1 className="font-display font-bold text-xl">
            {lang === 'bn' ? 'বিক্রেতা অ্যাকাউন্ট লগইন প্রয়োজন' : 'Seller Authentication Required'}
          </h1>
          <p className="text-xs text-[#6E5041]">
            {lang === 'bn' ? 'আপনার নিজস্ব দোকানের ড্যাশবোর্ডে প্রবেশ করতে বিক্রেতা হিসেবে লগইন করুন।' : 'Sign in with a Seller account to manage your shop.'}
          </p>
          <Link to="/login" className="inline-flex h-10 px-6 rounded-full bg-[#8A2E1C] text-white text-sm font-semibold items-center">
            {lang === 'bn' ? 'বিক্রেতা লগইন করুন' : 'Go to Login'}
          </Link>
        </div>
      </div>
    );
  }

  const shopProducts = products.filter((p) => p.sellerId === seller.id);
  const shopOrders = orders.filter((o) => o.sellerId === seller.id);
  const shopCustomers = customers.filter((c) => c.sellerId === seller.id);
  const shopPayments = payments.filter((p) => p.sellerId === seller.id);
  const shopConvs = conversations.filter((c) => c.sellerId === seller.id);
  const shopReturns = returns.filter((r) => r.sellerId === seller.id);
  const lowStockProducts = shopProducts.filter((p) => p.stock - p.reservedStock <= p.lowStockThreshold);
  const pendingPaymentsCount = shopPayments.filter((p) => p.derivedStatus === 'submitted').length;
  const unreadInbox = shopConvs.reduce((s, c) => s + c.unreadForSeller, 0);
  const shopNotifications = notifications.filter((n) => n.recipientId === currentUser.id);

  const navGroups: NavGroup[] = [
    {
      labelBn: 'মূল পরিচালনা',
      labelEn: 'Operations',
      items: [
        { to: '/seller/dashboard', labelBn: 'ড্যাশবোর্ড', labelEn: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { to: '/seller/orders', labelBn: 'অর্ডার ও সোশ্যাল এন্ট্রি', labelEn: 'Orders & Social', icon: <Package className="w-4 h-4" />, badge: shopOrders.filter((o) => o.status === 'placed').length },
        { to: '/seller/products', labelBn: 'পণ্য ক্যাটালগ', labelEn: 'Products', icon: <ShoppingBag className="w-4 h-4" /> },
        { to: '/seller/inventory', labelBn: 'ইনভেন্টরি ও স্টক', labelEn: 'Inventory', icon: <Boxes className="w-4 h-4" />, badge: lowStockProducts.length },
      ],
    },
    {
      labelBn: 'ক্রেতা ও চ্যানেল',
      labelEn: 'Customers & Social',
      items: [
        { to: '/seller/inbox', labelBn: 'ইনবক্স মেসেজ', labelEn: 'Inbox', icon: <MessageSquare className="w-4 h-4" />, badge: unreadInbox },
        { to: '/seller/customers', labelBn: 'ক্রেতা তালিকা', labelEn: 'Customers', icon: <Users className="w-4 h-4" /> },
        { to: '/seller/live', labelBn: 'ফেসবুক লাইভ', labelEn: 'Facebook Live', icon: <Radio className="w-4 h-4" /> },
        { to: '/seller/resellers', labelBn: 'রিসেলার ও আমন্ত্রণ', labelEn: 'Resellers', icon: <UserPlus className="w-4 h-4" /> },
      ],
    },
    {
      labelBn: 'আর্থিক ও এআই স্টুডিও',
      labelEn: 'Finance & AI Studio',
      items: [
        { to: '/seller/payments', labelBn: 'পেমেন্ট যাচাই (bKash/COD)', labelEn: 'Payments', icon: <CreditCard className="w-4 h-4" />, badge: pendingPaymentsCount },
        { to: '/seller/commissions', labelBn: 'কমিশন ও সেটেলমেন্ট', labelEn: 'Commissions', icon: <Receipt className="w-4 h-4" /> },
        { to: '/seller/knowledge', labelBn: 'এআই স্টুডিও ও নলেজ বেস', labelEn: 'AI & Knowledge', icon: <BookOpen className="w-4 h-4" /> },
        { to: '/seller/marketing', labelBn: 'মার্কেটিং কপি (AI)', labelEn: 'Marketing Copy', icon: <Megaphone className="w-4 h-4" /> },
        { to: '/seller/analytics', labelBn: '৭/৩০ দিন অ্যানালিটিক্স', labelEn: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
        { to: '/seller/settings', labelBn: 'দোকান সেটিংস (৪ ধাপ)', labelEn: 'Settings', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3200);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveProduct({
      sellerId: seller.id,
      nameBn: pNameBn,
      nameEn: pNameEn || pNameBn,
      descriptionBn: pDescBn,
      descriptionEn: pDescBn,
      price: Number(pPrice) || 100,
      stock: Number(pStock) || 5,
      category: pCategory,
    });
    if (res.ok) {
      setPNameBn('');
      setPNameEn('');
      setPDescBn('');
      setShowAddProd(false);
      showToast(lang === 'bn' ? 'নতুন পণ্য যুক্ত হয়েছে!' : 'Product added to catalog!');
    }
  };

  const handleExtractChat = () => {
    const ext = extractSocialOrderFromChat(rawChat, shopProducts);
    if (!ext) return;
    setSocialName(ext.customerName);
    setSocialPhone(ext.customerPhone);
    if (ext.buyerDistrict) setSocialDistrict(ext.buyerDistrict);
    setSocialAddress(ext.customerAddress);
    setSocialQty(ext.quantity);
    setSocialPayMethod(ext.paymentMethod);
    const matchedProd = shopProducts.find((p) => p.nameBn === ext.productHint) ?? shopProducts[0];
    if (matchedProd) setSocialProductId(matchedProd.id);
    showToast(
      lang === 'bn'
        ? 'চ্যাট থেকে সম্ভাব্য তথ্য বসানো হয়েছে (অজানা ঘর খালি)। যাচাই করে কনফার্ম করুন।'
        : 'Extracted editable draft (unknown fields left blank). Review before confirming.',
    );
  };

  const handleCreateSocialOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const prodId = socialProductId || shopProducts[0]?.id;
    if (!prodId) return;
    const res = await placeShopOrder({
      sellerId: seller.id,
      items: [{ productId: prodId, quantity: socialQty }],
      deliveryMethod: socialDeliveryMethod,
      buyerDistrict: socialDistrict,
      customerName: socialName,
      customerPhone: socialPhone,
      customerAddress: socialAddress,
      paymentMethod: socialPayMethod,
      source: socialSource,
      allowNullBuyer: true, // buyer_id=null allowed for seller-entered social orders!
    });
    if (!res.ok) {
      showToast(res.error || 'Failed');
      return;
    }
    setRawChat('');
    setSocialName('');
    setSocialPhone('');
    setSocialAddress('');
    showToast(
      lang === 'bn'
        ? `সোশ্যাল অর্ডার ${res.data?.orderNumber} তৈরি হয়েছে (buyer_id=null)।`
        : `Social order ${res.data?.orderNumber} created (buyer_id=null).`,
    );
  };

  const handleRunSellerSummary = async () => {
    const res = await invokeKutiroAi({
      agent: 'seller_assistant',
      prompt: 'Give me an operational summary of my low stock items, pending orders, and next actions.',
      language: lang,
      seller,
      shopProducts,
      shopOrders,
      knowledgeEntries: knowledgeEntries.filter((k) => k.sellerId === seller.id),
      memoryItems: agentMemory.filter((m) => m.ownerId === currentUser.id),
    });
    setAssistantOutput(`${res.text}\n\n[${res.isFallback ? 'Non-AI Fallback' : res.provider} · ${res.model}]`);
  };

  const handleDraftInboxReply = async (customerMsg: string) => {
    const res = await invokeKutiroAi({
      agent: 'copy_subagent',
      prompt: `Draft a polite WhatsApp/inbox reply to customer message: "${customerMsg}"`,
      language: lang,
      seller,
      shopProducts,
      memoryItems: agentMemory.filter((m) => m.ownerId === currentUser.id),
    });
    setReplyDraft(res.text);
    setAiDraftPendingApproval(true);
  };

  const deliveredRevenue = shopOrders
    .filter((o) => o.status === 'delivered')
    .reduce((sum, o) => sum + o.itemSubtotal, 0);

  const isAdvanced = ['live', 'resellers', 'knowledge', 'commissions', 'analytics', 'marketing', 'settings'].includes(section);

  return (
    <DashboardShell
      titleBn={seller.shopNameBn}
      titleEn={seller.shopNameEn}
      subtitleBn={`${districtLabel(seller.district, 'bn')} · বিক্রেতা ওয়ার্কস্পেস`}
      subtitleEn={`${seller.district} · Seller Workspace`}
      groups={navGroups}
      searchValue={searchTerm}
      onSearchChange={setSearchTerm}
    >
      {notice && (
        <div className="mb-4 p-3 rounded-xl bg-[#E5F3EE] border border-[#1B5E4B]/20 text-xs sm:text-sm font-medium text-[#1B5E4B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {isAdvanced ? (
        <SellerAdvancedSection section={section} seller={seller} onToast={showToast} />
      ) : (
        <>
          {/* DASHBOARD OVERVIEW */}
          {section === 'dashboard' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-neutral-200 p-4 sm:p-5">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#3A2115]">
                    {lang === 'bn' ? 'আপনার শেয়ারেবল শপ লিংক' : 'Your Shareable Shop Link'}
                  </h2>
                  <p className="text-xs text-[#6E5041]">
                    {lang === 'bn'
                      ? 'ফেসবুক পেজ, পোস্ট ও হোয়াটসঅ্যাপে শেয়ার করে সরাসরি অর্ডার নিন।'
                      : 'Share on Facebook & WhatsApp so buyers order directly with automatic stock reservation.'}
                  </p>
                </div>
                <ShareButtonRow path={`/shop/${seller.slug}`} titleBn={seller.shopNameBn} />
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white rounded-2xl border border-neutral-200 p-4">
                  <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'মোট অর্ডার' : 'Total Orders'}</div>
                  <div className="text-2xl font-display font-bold text-[#3A2115] tabular-nums mt-1">{formatNumber(shopOrders.length, lang)}</div>
                </div>
                <div className="bg-white rounded-2xl border border-neutral-200 p-4">
                  <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'ডেলিভারি বিক্রয়' : 'Delivered Sales'}</div>
                  <div className="text-2xl font-display font-bold text-[#1B5E4B] tabular-nums mt-1">{formatTaka(deliveredRevenue, lang)}</div>
                </div>
                <div className="bg-white rounded-2xl border border-neutral-200 p-4">
                  <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'কম স্টক সতর্কতা' : 'Low Stock Alerts'}</div>
                  <div className="text-2xl font-display font-bold text-[#B45309] tabular-nums mt-1">{formatNumber(lowStockProducts.length, lang)}</div>
                </div>
                <div className="bg-white rounded-2xl border border-neutral-200 p-4">
                  <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'TrxID যাচাই বাকি' : 'Pending TrxIDs'}</div>
                  <div className="text-2xl font-display font-bold text-[#8A2E1C] tabular-nums mt-1">{formatNumber(pendingPaymentsCount, lang)}</div>
                </div>
              </div>

              {/* Quick Seller Assistant AI */}
              <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-base flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#8A2E1C]" />
                      <span>{lang === 'bn' ? 'সেলার অ্যাসিস্ট্যান্ট এআই (নিজস্ব দোকান স্কোপ)' : 'Seller Assistant AI (Own-Shop Scoped)'}</span>
                    </h3>
                    <p className="text-xs text-[#6E5041]">
                      {lang === 'bn'
                        ? 'শুধুমাত্র আপনার দোকানের অর্ডার ও স্টক বিশ্লেষণ করে; কখনো নিজে থেকে ডেটা পরিবর্তন করে না।'
                        : 'Analyzes only your shop’s inventory and orders; never mutates commerce/ledger state.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRunSellerSummary()}
                    className="h-9 px-4 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer"
                  >
                    {lang === 'bn' ? 'দৈনিক সারাংশ তৈরি করুন' : 'Run Daily Insights'}
                  </button>
                </div>
                {assistantOutput && (
                  <pre className="p-3.5 rounded-xl bg-[#FFF7E9] border border-[#E8D7BE] text-xs text-[#3A2115] whitespace-pre-wrap font-sans">
                    {assistantOutput}
                  </pre>
                )}
              </div>

              {/* Bangla Alerts + Low Stock Quick Restock */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
                  <h3 className="font-display font-bold text-base flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                    <span>{lang === 'bn' ? 'কম স্টক পণ্য (এক-ট্যাপ রিস্টক +৫)' : 'Low Stock Items (One-Tap Restock)'}</span>
                  </h3>
                  {lowStockProducts.length === 0 ? (
                    <p className="text-xs text-[#1B5E4B]">{lang === 'bn' ? 'সকল পণ্যে পর্যাপ্ত স্টক আছে।' : 'All SKUs are above low-stock threshold.'}</p>
                  ) : (
                    <div className="space-y-2">
                      {lowStockProducts.map((p) => (
                        <div key={p.id} className="p-3 rounded-xl bg-[#FDF0CD]/50 border border-[#EFAE1A]/40 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-semibold">{lang === 'bn' ? p.nameBn : p.nameEn}</div>
                            <div className="text-xs text-[#7C4D03] tabular-nums">
                              {lang === 'bn' ? `উপলব্ধ: ${formatNumber(p.stock - p.reservedStock, lang)} (হাতে ${formatNumber(p.stock, lang)}, রিজার্ভড ${formatNumber(p.reservedStock, lang)})` : `Available: ${p.stock - p.reservedStock} (On-hand ${p.stock}, Reserved ${p.reservedStock})`}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              restockProduct(p.id);
                              showToast(lang === 'bn' ? `+${p.restockIncrement} স্টক যোগ ও অডিট লগ হয়েছে।` : `Restocked +${p.restockIncrement} and logged.`);
                            }}
                            className="h-9 px-3.5 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer shrink-0"
                          >
                            +{formatNumber(p.restockIncrement, lang)} {lang === 'bn' ? 'রিস্টক' : 'Restock'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
                  <h3 className="font-display font-bold text-base">{lang === 'bn' ? 'বাংলা নোটিফিকেশন অ্যালার্ট' : 'Shop Alerts'}</h3>
                  <div className="space-y-2 max-h-52 overflow-y-auto">
                    {shopNotifications.map((n) => (
                      <div key={n.id} className="p-3 rounded-xl bg-[#FAF8F5] border border-neutral-100 text-xs space-y-0.5">
                        <div className="font-semibold text-[#8A2E1C]">{lang === 'bn' ? n.titleBn : n.titleEn}</div>
                        <div className="text-[#4B362A]">{lang === 'bn' ? n.bodyBn : n.bodyEn}</div>
                      </div>
                    ))}
                    {shopNotifications.length === 0 && (
                      <p className="text-xs text-[#6E5041]">{lang === 'bn' ? 'কোনো নতুন অ্যালার্ট নেই।' : 'No new alerts.'}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS CATALOG */}
          {section === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'পণ্য ক্যাটালগ' : 'Product Catalog'}</h2>
                <button
                  type="button"
                  onClick={() => setShowAddProd((v) => !v)}
                  className="h-10 px-4 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'নতুন পণ্য যোগ করুন' : 'Add Product'}</span>
                </button>
              </div>

              {showAddProd && (
                <form onSubmit={handleCreateProduct} className="bg-white rounded-2xl border border-[#DFC9A8] p-5 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input required value={pNameBn} onChange={(e) => setPNameBn(e.target.value)} placeholder={lang === 'bn' ? 'পণ্যের নাম (বাংলা) *' : 'Product Name (Bangla) *'} className="h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
                    <input value={pNameEn} onChange={(e) => setPNameEn(e.target.value)} placeholder={lang === 'bn' ? 'পণ্যের নাম (ইংরেজি)' : 'Product Name (English)'} className="h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
                    <input required type="number" min={1} value={pPrice} onChange={(e) => setPPrice(e.target.value)} placeholder="Price (BDT)" className="h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
                    <input required type="number" min={0} value={pStock} onChange={(e) => setPStock(e.target.value)} placeholder="Initial Stock" className="h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
                    <select value={pCategory} onChange={(e) => setPCategory(e.target.value as ShopCategory)} className="h-10 px-3 rounded-xl border border-neutral-200 bg-white text-sm">
                      {(Object.keys(CATEGORY_LABELS) as ShopCategory[]).map((c) => (
                        <option key={c} value={c}>{CATEGORY_LABELS[c][lang]}</option>
                      ))}
                    </select>
                    <input value={pDescBn} onChange={(e) => setPDescBn(e.target.value)} placeholder={lang === 'bn' ? 'সংক্ষিপ্ত বিবরণ' : 'Short description'} className="h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="h-10 px-5 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer">
                      {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Product'}
                    </button>
                    <button type="button" onClick={() => setShowAddProd(false)} className="h-10 px-4 rounded-full border border-neutral-200 text-xs font-semibold cursor-pointer">
                      {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {shopProducts
                  .filter((p) => !searchTerm || `${p.nameBn} ${p.nameEn}`.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map((p) => (
                    <div key={p.id} className="bg-white rounded-2xl border border-neutral-200 p-4 flex gap-3.5 items-start">
                      <img src={p.photos[0]} alt={p.nameEn} referrerPolicy="no-referrer" className="w-20 h-20 rounded-xl object-cover bg-[#F6E9D2] shrink-0" />
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-semibold text-sm text-[#3A2115] truncate">{lang === 'bn' ? p.nameBn : p.nameEn}</div>
                          <span className="font-bold text-sm text-[#8A2E1C] tabular-nums shrink-0">{formatTaka(p.price, lang)}</span>
                        </div>
                        <div className="text-xs text-[#6E5041] tabular-nums">
                          {lang === 'bn'
                            ? `স্টক: ${formatNumber(p.stock, lang)} · রিজার্ভড: ${formatNumber(p.reservedStock, lang)} · উপলব্ধ: ${formatNumber(p.stock - p.reservedStock, lang)}`
                            : `On-hand: ${p.stock} · Reserved: ${p.reservedStock} · Avail: ${p.stock - p.reservedStock}`}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => toggleProductVisibility(p.id)}
                            className="h-8 px-3 rounded-full border border-neutral-200 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            {p.isPublished ? <Eye className="w-3.5 h-3.5 text-[#1B5E4B]" /> : <EyeOff className="w-3.5 h-3.5 text-neutral-400" />}
                            <span>{p.isPublished ? (lang === 'bn' ? 'দৃশ্যমান' : 'Visible') : lang === 'bn' ? 'লুকানো' : 'Hidden'}</span>
                          </button>
                          <Link to={`/product/${p.id}`} className="h-8 px-3 rounded-full bg-[#FFF7E9] text-[#8A2E1C] text-xs font-semibold inline-flex items-center">
                            {lang === 'bn' ? 'পণ্য লিংক' : 'View'}
                          </Link>
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            className="h-8 w-8 rounded-full hover:bg-[#FDECEC] text-[#991B1B] inline-flex items-center justify-center cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* INVENTORY & ONE-TAP RESTOCK */}
          {section === 'inventory' && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'ইনভেন্টরি ও স্টক কন্ট্রোল' : 'Inventory & Stock Control'}</h2>
                <p className="text-xs text-[#6E5041]">
                  {lang === 'bn'
                    ? 'উপলব্ধ স্টক = হাতে থাকা স্টক − রিজার্ভড স্টক। ৫ বা কম হলে কম-স্টক সতর্কতা দেখায়।'
                    : 'Available = On-Hand − Reserved. Alert triggers when available ≤ low_stock_threshold (5).'}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-neutral-200 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 text-[#6E5041] bg-[#FAF8F5]">
                      <th className="py-3 px-4">{lang === 'bn' ? 'পণ্য' : 'Product'}</th>
                      <th className="py-3 px-3 text-right">{lang === 'bn' ? 'হাতে আছে' : 'On-Hand'}</th>
                      <th className="py-3 px-3 text-right">{lang === 'bn' ? 'রিজার্ভড' : 'Reserved'}</th>
                      <th className="py-3 px-3 text-right">{lang === 'bn' ? 'উপলব্ধ' : 'Available'}</th>
                      <th className="py-3 px-3">{lang === 'bn' ? 'অবস্থা' : 'Status'}</th>
                      <th className="py-3 px-4 text-right">{lang === 'bn' ? 'এক-ট্যাপ রিস্টক' : 'Quick Restock'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 tabular-nums">
                    {shopProducts.map((p) => {
                      const avail = p.stock - p.reservedStock;
                      const isLow = avail <= p.lowStockThreshold;
                      return (
                        <tr key={p.id}>
                          <td className="py-3 px-4 font-medium">{lang === 'bn' ? p.nameBn : p.nameEn}</td>
                          <td className="py-3 px-3 text-right">{formatNumber(p.stock, lang)}</td>
                          <td className="py-3 px-3 text-right">{formatNumber(p.reservedStock, lang)}</td>
                          <td className="py-3 px-3 text-right font-bold">{formatNumber(avail, lang)}</td>
                          <td className="py-3 px-3">
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${isLow ? statusToneClasses('amber') : statusToneClasses('green')}`}>
                              {isLow ? (lang === 'bn' ? 'কম স্টক' : 'Low Stock') : lang === 'bn' ? 'স্বাভাবিক' : 'Healthy'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                restockProduct(p.id);
                                showToast(lang === 'bn' ? `${p.nameBn}: +${p.restockIncrement} স্টক যোগ হয়েছে।` : `Restocked +${p.restockIncrement}.`);
                              }}
                              className="h-8 px-3 rounded-full bg-[#FFF7E9] border border-[#DFC9A8] hover:bg-[#8A2E1C] hover:text-white text-[#8A2E1C] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" /> +{formatNumber(p.restockIncrement, lang)}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS + SOCIAL CHAT-PASTE EXTRACTOR + RETURNS */}
          {section === 'orders' && (
            <div className="space-y-6">
              {/* Social Chat-Paste Order Entry (buyer_id=null supported) */}
              <div className="bg-white rounded-2xl border border-[#DFC9A8] p-5 space-y-4">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#3A2115]">
                    {lang === 'bn' ? 'ফেসবুক / হোয়াটসঅ্যাপ চ্যাট থেকে অর্ডার এন্ট্রি (AI এক্সট্র্যাক্টর)' : 'Social Order Entry (Paste Facebook/WhatsApp Chat)'}
                  </h2>
                  <p className="text-xs text-[#6E5041]">
                    {lang === 'bn'
                      ? 'ক্রেতার চ্যাট পেস্ট করুন — অজানা ঘর খালি থাকবে। বিক্রেতা যাচাই করে কনফার্ম করলে buyer_id=null সহ অর্ডার ও ক্রেতা তৈরি হবে।'
                      : 'Paste a buyer chat to pre-fill editable fields (unknowns stay blank). Seller confirms to create a social order (buyer_id=null).'}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <textarea
                    rows={2}
                    value={rawChat}
                    onChange={(e) => setRawChat(e.target.value)}
                    placeholder={lang === 'bn' ? 'উদাহরণ: নাম: সাবিনা, ফোন 01712345678, ২ পিস নকশি পিঠা, ঠিকানা: উত্তরা সেক্টর ৭, ঢাকা, বিকাশ' : 'e.g. Name: Sabina, 01712345678, 2 pcs Pitha, Address: Uttara Sector 7, Dhaka, bKash'}
                    className="flex-1 p-3 rounded-xl border border-neutral-200 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleExtractChat}
                    className="h-11 px-4 rounded-full bg-[#FFF7E9] border border-[#8A2E1C] text-[#8A2E1C] text-xs font-semibold cursor-pointer shrink-0 self-start"
                  >
                    {lang === 'bn' ? 'চ্যাট থেকে তথ্য তুলুন' : 'Extract Fields'}
                  </button>
                </div>

                <form onSubmit={handleCreateSocialOrder} className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-neutral-100">
                  <input required value={socialName} onChange={(e) => setSocialName(e.target.value)} placeholder={lang === 'bn' ? 'ক্রেতার নাম *' : 'Customer Name *'} className="h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
                  <input required value={socialPhone} onChange={(e) => setSocialPhone(e.target.value)} placeholder={lang === 'bn' ? 'ফোন নম্বর *' : 'Phone *'} className="h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
                  <select value={socialDistrict} onChange={(e) => setSocialDistrict(e.target.value)} className="h-10 px-3 rounded-xl border border-neutral-200 bg-white text-sm">
                    {BD_DISTRICTS.map((d) => <option key={d} value={d}>{districtLabel(d, lang)}</option>)}
                  </select>
                  <input required value={socialAddress} onChange={(e) => setSocialAddress(e.target.value)} placeholder={lang === 'bn' ? 'পূর্ণ ঠিকানা *' : 'Address *'} className="sm:col-span-2 h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
                  <select value={socialSource} onChange={(e) => setSocialSource(e.target.value as 'facebook_chat' | 'whatsapp' | 'facebook_live')} className="h-10 px-3 rounded-xl border border-neutral-200 bg-white text-sm">
                    <option value="facebook_chat">Facebook Inbox</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="facebook_live">Facebook Live</option>
                  </select>
                  <select value={socialProductId || shopProducts[0]?.id || ''} onChange={(e) => setSocialProductId(e.target.value)} className="h-10 px-3 rounded-xl border border-neutral-200 bg-white text-sm">
                    {shopProducts.map((p) => <option key={p.id} value={p.id}>{lang === 'bn' ? p.nameBn : p.nameEn} ({formatTaka(p.price, lang)})</option>)}
                  </select>
                  <div className="flex gap-2">
                    <input type="number" min={1} value={socialQty} onChange={(e) => setSocialQty(Math.max(1, Number(e.target.value)))} className="w-20 h-10 px-3 rounded-xl border border-neutral-200 text-sm" />
                    <select value={socialPayMethod} onChange={(e) => setSocialPayMethod(e.target.value as PaymentMethod)} className="flex-1 h-10 px-2 rounded-xl border border-neutral-200 bg-white text-xs">
                      <option value="cod">COD</option>
                      <option value="bkash_manual">bKash</option>
                      <option value="nagad_manual">Nagad</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <select value={socialDeliveryMethod} onChange={(e) => setSocialDeliveryMethod(e.target.value as DeliveryMethod)} className="flex-1 h-10 px-2 rounded-xl border border-neutral-200 bg-white text-xs">
                      <option value="courier">Courier</option>
                      <option value="self_delivery">Self-Delivery</option>
                      <option value="pickup">Pickup</option>
                    </select>
                    <button type="submit" className="h-10 px-4 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer whitespace-nowrap">
                      {lang === 'bn' ? 'অর্ডার তৈরি' : 'Create Order'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Order Tickets List */}
              <div className="space-y-3">
                <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'দোকানের অর্ডারসমূহ' : 'Shop Orders'}</h2>
                {shopOrders.map((o) => {
                  const pay = shopPayments.find((p) => p.orderId === o.id);
                  const nextSteps: OrderStatus[] =
                    o.status === 'placed'
                      ? ['confirmed', 'cancelled']
                      : o.status === 'confirmed'
                        ? ['processing', 'cancelled']
                        : o.status === 'processing'
                          ? ['shipped', 'cancelled']
                          : o.status === 'shipped'
                            ? ['delivered']
                            : [];
                  return (
                    <div key={o.id} className="ticket-card rounded-2xl p-4 sm:p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-[#8A2E1C]">{o.orderNumber}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusToneClasses(ORDER_STATUS_LABELS[o.status].tone)}`}>
                            {ORDER_STATUS_LABELS[o.status][lang]}
                          </span>
                          {pay && (
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusToneClasses(PAYMENT_STATUS_LABELS[pay.derivedStatus].tone)}`}>
                              {PAYMENT_METHOD_LABELS[pay.method][lang]} · {PAYMENT_STATUS_LABELS[pay.derivedStatus][lang]}
                            </span>
                          )}
                          <span className="text-[11px] font-mono text-[#6E5041]">source:{o.source}{o.buyerId === null ? ' (buyer_id=null)' : ''}</span>
                        </div>
                        <span className="font-bold text-base tabular-nums">{formatTaka(o.grandTotal, lang)}</span>
                      </div>
                      <div className="text-xs text-[#5C4033]">
                        <strong>{o.customerName}</strong> · {o.customerPhone} · {districtLabel(o.buyerDistrict, lang)} — {o.customerAddress}
                      </div>
                      <div className="text-xs text-[#6E5041]">
                        {o.items.map((it) => `${lang === 'bn' ? it.productNameBn : it.productNameEn} ×${it.quantity}`).join(', ')}
                      </div>
                      {nextSteps.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2 border-t border-neutral-100">
                          {nextSteps.map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => {
                                const r = transitionOrderStatus(o.id, st);
                                showToast(r.ok ? `${o.orderNumber} → ${ORDER_STATUS_LABELS[st][lang]}` : r.error || 'Error');
                              }}
                              className={`h-8 px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                                st === 'cancelled'
                                  ? 'border border-[#991B1B] text-[#991B1B]'
                                  : 'bg-[#8A2E1C] text-white'
                              }`}
                            >
                              {lang === 'bn' ? `${ORDER_STATUS_LABELS[st].bn} করুন` : `Mark ${ORDER_STATUS_LABELS[st].en}`}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Returns Queue */}
              {shopReturns.length > 0 && (
                <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
                  <h3 className="font-display font-bold text-lg">{lang === 'bn' ? 'রিটার্ন অনুরোধসমূহ' : 'Return Requests'}</h3>
                  {shopReturns.map((ret) => (
                    <div key={ret.id} className="p-3.5 rounded-xl bg-[#FAF8F5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs space-y-0.5">
                        <div className="font-mono font-bold text-[#8A2E1C]">{ret.orderNumber} · {ret.status}</div>
                        <div className="text-[#4B362A]">{ret.reason}</div>
                      </div>
                      {ret.status !== 'restocked' && ret.status !== 'rejected' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              decideReturn(ret.id, 'restocked', 'Inspected, restocked & commission reversed once');
                              showToast(lang === 'bn' ? 'রিটার্ন গৃহীত, স্টক রিস্টক ও কমিশন রিভার্স হয়েছে।' : 'Return restocked & commission reversed once.');
                            }}
                            className="h-8 px-3 rounded-full bg-[#1B5E4B] text-white text-xs font-semibold cursor-pointer"
                          >
                            {lang === 'bn' ? 'যাচাই করে রিস্টক ও রিভার্স' : 'Inspect, Restock & Reverse'}
                          </button>
                          <button
                            type="button"
                            onClick={() => decideReturn(ret.id, 'rejected', 'Rejected by seller')}
                            className="h-8 px-3 rounded-full border border-[#991B1B] text-[#991B1B] text-xs font-semibold cursor-pointer"
                          >
                            {lang === 'bn' ? 'বাতিল' : 'Reject'}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CUSTOMERS CRM */}
          {section === 'customers' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'ক্রেতা তালিকা (অর্ডার থেকে স্বয়ংক্রিয়)' : 'Shop Customers (Auto-Created from Orders)'}</h2>
              <div className="bg-white rounded-2xl border border-neutral-200 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-[#FAF8F5] text-[#6E5041]">
                      <th className="py-3 px-4">{lang === 'bn' ? 'নাম' : 'Name'}</th>
                      <th className="py-3 px-3">{lang === 'bn' ? 'মোবাইল' : 'Phone'}</th>
                      <th className="py-3 px-3">{lang === 'bn' ? 'জেলা' : 'District'}</th>
                      <th className="py-3 px-3 text-right">{lang === 'bn' ? 'অর্ডার' : 'Orders'}</th>
                      <th className="py-3 px-4 text-right">{lang === 'bn' ? 'মোট ক্রয়' : 'Total Spent'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 tabular-nums">
                    {shopCustomers.map((c) => (
                      <tr key={c.id}>
                        <td className="py-3 px-4 font-semibold">{c.name}</td>
                        <td className="py-3 px-3 font-mono">{c.phone}</td>
                        <td className="py-3 px-3">{districtLabel(c.district, lang)}</td>
                        <td className="py-3 px-3 text-right">{formatNumber(c.totalOrders, lang)}</td>
                        <td className="py-3 px-4 text-right font-semibold text-[#8A2E1C]">{formatTaka(c.totalSpent, lang)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* INBOX WITH QUICK REPLIES & APPROVED AI DRAFTS */}
          {section === 'inbox' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-4 bg-white rounded-2xl border border-neutral-200 p-3 space-y-2">
                <h2 className="font-display font-bold text-base px-2 py-1">{lang === 'bn' ? 'ক্রেতা থ্রেড' : 'Buyer Threads'}</h2>
                {shopConvs.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveConvId(c.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      (activeConvId ?? shopConvs[0]?.id) === c.id ? 'bg-[#FFF7E9] border-[#DFC9A8]' : 'border-transparent hover:bg-neutral-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{c.buyerName}</span>
                      {c.unreadForSeller > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#8A2E1C] text-white text-[10px] font-bold">{c.unreadForSeller}</span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#6E5041]">{formatDateShort(c.updatedAt, lang)}</div>
                  </button>
                ))}
                {shopConvs.length === 0 && <p className="text-xs text-[#6E5041] p-2">{lang === 'bn' ? 'কোনো মেসেজ নেই।' : 'No messages yet.'}</p>}
              </div>

              <div className="lg:col-span-8 bg-white rounded-2xl border border-neutral-200 p-4 flex flex-col justify-between gap-4 min-h-[380px]">
                {(() => {
                  const active = shopConvs.find((c) => c.id === activeConvId) ?? shopConvs[0];
                  if (!active) return <p className="text-sm text-[#6E5041]">{lang === 'bn' ? 'বাম পাশ থেকে থ্রেড বেছে নিন।' : 'Select a thread.'}</p>;
                  const thread = messages.filter((m) => m.conversationId === active.id);
                  const latestBuyerMsg = [...thread].reverse().find((m) => m.senderRole === 'buyer')?.body ?? '';
                  return (
                    <>
                      <div className="space-y-2.5 overflow-y-auto max-h-72">
                        {thread.map((m) => (
                          <div key={m.id} className={`p-3 rounded-2xl text-xs sm:text-sm max-w-[85%] ${m.senderRole === 'seller' ? 'ml-auto bg-[#FFF7E9]' : 'bg-neutral-100'}`}>
                            <div>{m.body}</div>
                            {m.aiAssisted && <div className="text-[10px] text-[#8A2E1C] mt-1">AI-assisted · Seller Approved</div>}
                          </div>
                        ))}
                      </div>
                      <div className="space-y-2 border-t border-neutral-100 pt-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => setReplyDraft(lang === 'bn' ? 'আসসালামু আলাইকুম! অর্ডারটি আমরা প্রস্তুতি শুরু করেছি।' : 'Hello! We have started preparing your order.')}
                            className="text-[11px] px-2.5 py-1 rounded-full bg-neutral-100 hover:bg-[#FFF7E9] cursor-pointer"
                          >
                            {lang === 'bn' ? 'দ্রুত উত্তর: প্রস্তুতি শুরু' : 'Quick: Preparing'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDraftInboxReply(latestBuyerMsg)}
                            className="text-[11px] px-2.5 py-1 rounded-full bg-[#FFF7E9] border border-[#DFC9A8] text-[#8A2E1C] font-semibold cursor-pointer"
                          >
                            {lang === 'bn' ? 'এআই উত্তর খসড়া তৈরি (অনুমোদনসহ)' : 'Draft AI Reply (Requires Approval)'}
                          </button>
                        </div>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!replyDraft.trim()) return;
                            sendMessage(seller.id, active.buyerId, replyDraft, { aiAssisted: aiDraftPendingApproval, sellerApproved: true });
                            setReplyDraft('');
                            setAiDraftPendingApproval(false);
                          }}
                          className="flex gap-2"
                        >
                          <input
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder={lang === 'bn' ? 'উত্তর লিখুন বা এআই খসড়া অনুমোদন করে পাঠান...' : 'Type or review AI draft before sending...'}
                            className="flex-1 h-10 px-3.5 rounded-full border border-neutral-200 text-sm"
                          />
                          <button type="submit" className="h-10 px-4 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer">
                            {aiDraftPendingApproval ? (lang === 'bn' ? 'অনুমোদন ও পাঠান' : 'Approve & Send') : lang === 'bn' ? 'পাঠান' : 'Send'}
                          </button>
                        </form>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {/* MANUAL PAYMENTS & COD LEDGER */}
          {section === 'payments' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display font-bold text-xl">{lang === 'bn' ? 'ম্যানুয়াল বিকাশ/নগদ যাচাই ও COD সংগ্রহ' : 'Manual bKash/Nagad Review & COD Collection'}</h2>
                <p className="text-xs text-[#6E5041]">
                  {lang === 'bn'
                    ? 'প্রতিটি যাচাই বা COD সংগ্রহ অ্যাপেন্ড-অনলি payment_events লেজারে যুক্ত হয়। কোনো ক্লায়েন্ট-সাইড স্ট্যাটাস এডিট অনুমোদিত নয়।'
                    : 'Every verification or COD collection appends an immutable payment_events ledger record.'}
                </p>
              </div>
              <div className="space-y-3">
                {shopPayments.map((pay) => {
                  const ord = shopOrders.find((o) => o.id === pay.orderId);
                  return (
                    <div key={pay.id} className="bg-white rounded-2xl border border-neutral-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-[#8A2E1C]">{ord?.orderNumber}</span>
                          <span className="font-semibold">{PAYMENT_METHOD_LABELS[pay.method][lang]}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${statusToneClasses(PAYMENT_STATUS_LABELS[pay.derivedStatus].tone)}`}>
                            {PAYMENT_STATUS_LABELS[pay.derivedStatus][lang]}
                          </span>
                        </div>
                        <div className="text-[#6E5041] tabular-nums">
                          {lang === 'bn' ? 'পরিমাণ:' : 'Amount:'} <strong>{formatTaka(pay.amount, lang)}</strong>
                          {pay.trxId && <> · TrxID: <span className="font-mono font-semibold text-[#3A2115]">{pay.trxId}</span></>}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {pay.derivedStatus === 'submitted' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                const r = reviewManualPayment(pay.id, 'verify', 'Verified by shop owner');
                                showToast(r.ok ? (lang === 'bn' ? 'পেমেন্ট যাচাই সম্পন্ন!' : 'Payment verified!') : r.error || 'Error');
                              }}
                              className="h-9 px-3.5 rounded-full bg-[#1B5E4B] text-white text-xs font-semibold cursor-pointer"
                            >
                              {lang === 'bn' ? 'যাচাই (Verify)' : 'Verify TrxID'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const r = reviewManualPayment(pay.id, 'reject', 'TrxID not matched');
                                showToast(r.ok ? (lang === 'bn' ? 'TrxID বাতিল করা হয়েছে।' : 'Payment rejected.') : r.error || 'Error');
                              }}
                              className="h-9 px-3.5 rounded-full border border-[#991B1B] text-[#991B1B] text-xs font-semibold cursor-pointer"
                            >
                              {lang === 'bn' ? 'বাতিল (Reject)' : 'Reject'}
                            </button>
                          </>
                        )}
                        {pay.method === 'cod' && pay.derivedStatus === 'unpaid' && (
                          <button
                            type="button"
                            onClick={() => {
                              const r = recordCodCollection(pay.id, 'Collected on delivery');
                              showToast(r.ok ? (lang === 'bn' ? 'COD ক্যাশ সংগ্রহ রেকর্ড হয়েছে।' : 'COD collection recorded.') : r.error || 'Error');
                            }}
                            className="h-9 px-3.5 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer"
                          >
                            {lang === 'bn' ? 'COD সংগ্রহ রেকর্ড করুন' : 'Record COD Collection'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white rounded-2xl border border-neutral-200 p-4 space-y-2">
                <h3 className="font-semibold text-sm">{lang === 'bn' ? 'অ্যাপেন্ড-অনলি পেমেন্ট ইভেন্ট লগ' : 'Append-Only Payment Events'}</h3>
                <div className="space-y-1.5 text-xs font-mono max-h-48 overflow-y-auto">
                  {paymentEvents
                    .filter((pe) => shopPayments.some((sp) => sp.id === pe.paymentId))
                    .map((pe) => (
                      <div key={pe.id} className="flex justify-between gap-2 text-[#5C4033] border-b border-neutral-100 pb-1">
                        <span>{pe.eventType} · {pe.trxId || 'COD'} · {formatTaka(pe.amount, lang)}</span>
                        <span>{formatDateShort(pe.createdAt, lang)}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}
