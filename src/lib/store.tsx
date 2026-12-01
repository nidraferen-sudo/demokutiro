import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  DEMO_PROFILES,
  INITIAL_AGENT_MEMORY,
  INITIAL_AUDIT_LOGS,
  INITIAL_COMMISSIONS,
  INITIAL_CONVERSATIONS,
  INITIAL_CUSTOMERS,
  INITIAL_DELIVERIES,
  INITIAL_KNOWLEDGE,
  INITIAL_LIVE_SESSIONS,
  INITIAL_MARKETING,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PAYMENT_EVENTS,
  INITIAL_PAYMENTS,
  INITIAL_PAYOUT_EVENTS,
  INITIAL_PRODUCTS,
  INITIAL_REPORTS,
  INITIAL_RESELLER_INVITES,
  INITIAL_RESELLERS,
  INITIAL_RETURNS,
  INITIAL_REVIEWS,
  INITIAL_SELLERS,
  INITIAL_SETTINGS,
  INITIAL_SETTLEMENT_PAYOUTS,
} from '../data/seedData';
import { calculatePerShopDeliveryFee } from './i18n';
import { getSupabaseClient, isDemoMode, isSupabaseConfigured } from './supabase';
import {
  AgentMemoryItem,
  AuditLog,
  CartItem,
  CommissionEntry,
  Conversation,
  Customer,
  Delivery,
  DeliveryMethod,
  KnowledgeEntry,
  Language,
  LiveSession,
  MarketingContent,
  Message,
  ModerationReport,
  NotificationItem,
  Order,
  OrderSource,
  OrderStatus,
  Payment,
  PaymentEvent,
  PaymentMethod,
  PayoutAttemptStatus,
  PayoutDirection,
  PayoutEvent,
  PlatformSettings,
  Product,
  Profile,
  Reseller,
  ResellerInvite,
  ReturnRequest,
  Review,
  Seller,
  SettlementPayout,
  ShopCategory,
  UserRole,
} from '../types/kutiro';

export interface PlaceOrderInput {
  sellerId: string;
  items: { productId: string; quantity: number }[];
  deliveryMethod: DeliveryMethod;
  buyerDistrict: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  paymentMethod: PaymentMethod;
  trxId?: string;
  referralCode?: string;
  idempotencyKey?: string;
  source?: OrderSource;
  allowNullBuyer?: boolean; // true only for seller-entered social orders
}

export interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface KutiroContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  isDemoMode: boolean;
  isSupabaseConfigured: boolean;

  currentUser: Profile | null;
  profiles: Profile[];
  settings: PlatformSettings;
  sellers: Seller[];
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  customers: Customer[];
  payments: Payment[];
  paymentEvents: PaymentEvent[];
  deliveries: Delivery[];
  reviews: Review[];
  conversations: Conversation[];
  messages: Message[];
  marketingContent: MarketingContent[];
  liveSessions: LiveSession[];
  resellerInvites: ResellerInvite[];
  resellers: Reseller[];
  commissions: CommissionEntry[];
  settlementPayouts: SettlementPayout[];
  payoutEvents: PayoutEvent[];
  returns: ReturnRequest[];
  reports: ModerationReport[];
  auditLogs: AuditLog[];
  notifications: NotificationItem[];
  knowledgeEntries: KnowledgeEntry[];
  agentMemory: AgentMemoryItem[];

  // Auth & Role switching
  loginAsDemoProfile: (profileId: string) => ActionResult<Profile>;
  loginWithCredentials: (identifier: string, roleHint?: UserRole) => ActionResult<Profile>;
  registerAccount: (input: { role: 'buyer' | 'seller'; fullName: string; fullNameBn?: string; email: string; phone: string; district: string; shopNameEn?: string; shopNameBn?: string; category?: ShopCategory }) => ActionResult<Profile>;
  logout: () => void;

  // Cart (grouped strictly per seller)
  addToCart: (productId: string, quantity?: number) => ActionResult;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearSellerCart: (sellerId: string) => void;

  // Checkout & Orders
  placeShopOrder: (input: PlaceOrderInput) => Promise<ActionResult<Order>>;
  transitionOrderStatus: (orderId: string, nextStatus: OrderStatus, trackingCode?: string) => ActionResult;
  guestTrackOrder: (orderNumber: string, phone: string) => ActionResult<{
    orderNumber: string;
    status: OrderStatus;
    deliveryMethod: DeliveryMethod;
    district: string;
    grandTotal: number;
    createdAt: string;
    shopNameBn: string;
    shopNameEn: string;
    shopSlug: string;
    trackingCode: string | null;
    paymentStatus: Payment['derivedStatus'];
    paymentMethod: PaymentMethod;
  }>;

  // Payments (Manual bKash/Nagad & COD)
  submitManualTrxId: (orderId: string, trxId: string) => ActionResult;
  reviewManualPayment: (paymentId: string, decision: 'verify' | 'reject', note?: string) => ActionResult;
  recordCodCollection: (paymentId: string, note?: string) => ActionResult;

  // Seller Catalog & Inventory
  saveProduct: (product: Partial<Product> & { sellerId: string; nameEn: string; nameBn: string; price: number; category: ShopCategory }) => ActionResult<Product>;
  toggleProductVisibility: (productId: string) => void;
  deleteProduct: (productId: string) => void;
  restockProduct: (productId: string) => ActionResult;

  // Seller Settings, Inbox, Live, KB, Memory, Marketing
  updateSellerProfile: (sellerId: string, patch: Partial<Seller>) => ActionResult;
  sendMessage: (sellerId: string, buyerId: string, body: string, opts?: { orderId?: string | null; aiAssisted?: boolean; sellerApproved?: boolean }) => ActionResult;
  createLiveSession: (input: { sellerId: string; titleBn: string; titleEn: string; facebookLiveUrl: string; scheduledAt: string; pinnedProductIds: string[] }) => ActionResult<LiveSession>;
  captureLiveComment: (sessionId: string, viewerName: string, comment: string) => ActionResult;
  addKnowledgeEntry: (entry: { sellerId: string; topic: string; questionBn: string; answerBn: string; answerEn: string }) => ActionResult;
  toggleKnowledgeApproval: (entryId: string) => void;
  saveAgentMemory: (scope: 'seller_assistant' | 'copy_subagent', key: string, value: string) => ActionResult;
  clearOwnerMemory: () => void;
  saveMarketingDraft: (input: { sellerId: string; productId: string | null; channel: MarketingContent['channel']; language: MarketingContent['language']; draftText: string; providerLabel: string }) => ActionResult<MarketingContent>;
  approveMarketingDraft: (id: string) => void;

  // Reviews
  addReview: (input: { orderId: string | null; productId: string; sellerId: string; rating: number; commentBn: string; commentEn: string }) => ActionResult;
  replyToReview: (reviewId: string, reply: string) => ActionResult;

  // Resellers & Invites
  createResellerInvite: (sellerId: string, commissionRate: number, expiryDays?: number) => ActionResult<ResellerInvite>;
  acceptResellerInvite: (token: string) => ActionResult<Reseller>;
  approveReseller: (resellerId: string, approved: boolean) => ActionResult;

  // Settlements, Payouts & Reversals
  createSettlementOrPayoutAttempt: (input: { direction: PayoutDirection; sellerId?: string | null; resellerId?: string | null; amount: number; referenceNote: string; previousAttemptId?: string | null }) => ActionResult<SettlementPayout>;
  updatePayoutAttemptStatus: (attemptId: string, nextStatus: PayoutAttemptStatus, note?: string) => ActionResult;

  // Returns, Reports, Admin & Privacy
  requestReturn: (orderId: string, reason: string) => ActionResult;
  decideReturn: (returnId: string, decision: 'approved' | 'rejected' | 'restocked', note?: string) => ActionResult;
  updatePlatformCommissionRate: (newRate: number) => ActionResult;
  toggleSellerApproval: (sellerId: string) => ActionResult;
  resolveReport: (reportId: string, status: 'resolved' | 'dismissed', note: string) => ActionResult;
  anonymizeCurrentUserPii: () => ActionResult;
  exportCurrentUserDataJson: () => string;

  // Derived Balance Helpers (Always projected from append-only ledgers)
  getSellerSettlementProjection: (sellerId: string) => { earned: number; settled: number; outstanding: number; reversed: number };
  getResellerPayoutProjection: (resellerId: string) => { earned: number; paid: number; outstanding: number; reversed: number };
}

const KutiroContext = createContext<KutiroContextValue | null>(null);

const CART_STORAGE_KEY = 'kutiro_cart_v1';
const LANG_STORAGE_KEY = 'kutiro_lang_v1';

export function KutiroProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });

  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>(() => (isDemoMode ? DEMO_PROFILES : []));
  const [settings, setSettings] = useState<PlatformSettings>(INITIAL_SETTINGS);
  const [sellers, setSellers] = useState<Seller[]>(() => (isDemoMode ? INITIAL_SELLERS : []));
  const [products, setProducts] = useState<Product[]>(() => (isDemoMode ? INITIAL_PRODUCTS : []));
  const [orders, setOrders] = useState<Order[]>(() => (isDemoMode ? INITIAL_ORDERS : []));
  const [customers, setCustomers] = useState<Customer[]>(() => (isDemoMode ? INITIAL_CUSTOMERS : []));
  const [payments, setPayments] = useState<Payment[]>(() => (isDemoMode ? INITIAL_PAYMENTS : []));
  const [paymentEvents, setPaymentEvents] = useState<PaymentEvent[]>(() => (isDemoMode ? INITIAL_PAYMENT_EVENTS : []));
  const [deliveries, setDeliveries] = useState<Delivery[]>(() => (isDemoMode ? INITIAL_DELIVERIES : []));
  const [reviews, setReviews] = useState<Review[]>(() => (isDemoMode ? INITIAL_REVIEWS : []));
  const [conversations, setConversations] = useState<Conversation[]>(() => (isDemoMode ? INITIAL_CONVERSATIONS : []));
  const [messages, setMessages] = useState<Message[]>(() => (isDemoMode ? INITIAL_MESSAGES : []));
  const [marketingContent, setMarketingContent] = useState<MarketingContent[]>(() => (isDemoMode ? INITIAL_MARKETING : []));
  const [liveSessions, setLiveSessions] = useState<LiveSession[]>(() => (isDemoMode ? INITIAL_LIVE_SESSIONS : []));
  const [resellerInvites, setResellerInvites] = useState<ResellerInvite[]>(() => (isDemoMode ? INITIAL_RESELLER_INVITES : []));
  const [resellers, setResellers] = useState<Reseller[]>(() => (isDemoMode ? INITIAL_RESELLERS : []));
  const [commissions, setCommissions] = useState<CommissionEntry[]>(() => (isDemoMode ? INITIAL_COMMISSIONS : []));
  const [settlementPayouts, setSettlementPayouts] = useState<SettlementPayout[]>(() => (isDemoMode ? INITIAL_SETTLEMENT_PAYOUTS : []));
  const [payoutEvents, setPayoutEvents] = useState<PayoutEvent[]>(() => (isDemoMode ? INITIAL_PAYOUT_EVENTS : []));
  const [returns, setReturns] = useState<ReturnRequest[]>(() => (isDemoMode ? INITIAL_RETURNS : []));
  const [reports, setReports] = useState<ModerationReport[]>(() => (isDemoMode ? INITIAL_REPORTS : []));
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => (isDemoMode ? INITIAL_AUDIT_LOGS : []));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => (isDemoMode ? INITIAL_NOTIFICATIONS : []));
  const [knowledgeEntries, setKnowledgeEntries] = useState<KnowledgeEntry[]>(() => (isDemoMode ? INITIAL_KNOWLEDGE : []));
  const [agentMemory, setAgentMemory] = useState<AgentMemoryItem[]>(() => (isDemoMode ? INITIAL_AGENT_MEMORY : []));

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = sessionStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const persistCart = (next: CartItem[]) => {
    setCart(next);
    try {
      sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const toggleLang = () => setLang(lang === 'bn' ? 'en' : 'bn');

  const appendAudit = (entry: Omit<AuditLog, 'id' | 'createdAt' | 'correlationId'>) => {
    const log: AuditLog = {
      ...entry,
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      correlationId: `corr-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
    };
    setAuditLogs((prev) => [log, ...prev]);
  };

  const pushNotification = (n: Omit<NotificationItem, 'id' | 'createdAt' | 'isRead'>) => {
    setNotifications((prev) => [
      { ...n, id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, isRead: false, createdAt: new Date().toISOString() },
      ...prev,
    ]);
  };

  const clearRoleScopedCaches = () => {
    try {
      sessionStorage.removeItem('kutiro_scoped_cache');
    } catch {
      // ignore
    }
  };

  // --- AUTH ---
  const loginAsDemoProfile = (profileId: string): ActionResult<Profile> => {
    if (!isDemoMode) {
      return { ok: false, error: 'Demo one-click login is disabled when VITE_DEMO_MODE=false. Sign in via Supabase Auth.' };
    }
    const found = profiles.find((p) => p.id === profileId);
    if (!found) return { ok: false, error: 'Demo account not found.' };
    // Sign out previous session & clear scoped caches before re-authenticating
    clearRoleScopedCaches();
    setCurrentUser(found);
    appendAudit({
      eventType: 'auth_role_switch',
      actorId: found.id,
      actorRole: found.role,
      entityType: 'profile',
      entityId: found.id,
      shopSlug: found.sellerSlug ?? null,
      action: 'demo_signin',
      status: 'success',
      isDemo: true,
    });
    return { ok: true, data: found };
  };

  const loginWithCredentials = (identifier: string, roleHint?: UserRole): ActionResult<Profile> => {
    const clean = identifier.trim().toLowerCase();
    if (!clean) return { ok: false, error: lang === 'bn' ? 'ইমেইল বা ফোন নম্বর দিন।' : 'Enter email or phone number.' };
    if (!isDemoMode && !isSupabaseConfigured) {
      return { ok: false, error: 'Production Supabase credentials are not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.' };
    }
    const found = profiles.find(
      (p) =>
        (p.email.toLowerCase() === clean || p.phone.replace(/\D/g, '').endsWith(clean.replace(/\D/g, '') || '___')) &&
        (!roleHint || p.role === roleHint),
    );
    if (!found) {
      return {
        ok: false,
        error:
          lang === 'bn'
            ? 'এই ভূমিকার জন্য অ্যাকাউন্ট পাওয়া যায়নি। নিচের ডেমো কার্ড থেকে নির্বাচন করুন অথবা রেজিস্টার করুন।'
            : 'No matching account found for this role. Pick a demo card below or register.',
      };
    }
    clearRoleScopedCaches();
    setCurrentUser(found);
    appendAudit({
      eventType: 'auth_signin',
      actorId: found.id,
      actorRole: found.role,
      entityType: 'profile',
      entityId: found.id,
      shopSlug: found.sellerSlug ?? null,
      action: 'credential_signin',
      status: 'success',
      isDemo: found.isDemo,
    });
    return { ok: true, data: found };
  };

  const registerAccount: KutiroContextValue['registerAccount'] = (input) => {
    if (!isDemoMode && !isSupabaseConfigured) {
      return { ok: false, error: 'Production Supabase is not configured; cannot register locally.' };
    }
    const email = input.email.trim().toLowerCase();
    if (!email || !input.fullName.trim() || !input.phone.trim()) {
      return { ok: false, error: lang === 'bn' ? 'সব প্রয়োজনীয় তথ্য পূরণ করুন।' : 'Fill all required fields.' };
    }
    if (profiles.some((p) => p.email.toLowerCase() === email)) {
      return { ok: false, error: lang === 'bn' ? 'এই ইমেইলে অ্যাকাউন্ট ইতিমধ্যেই আছে।' : 'An account with this email already exists.' };
    }
    const newId = `u-${input.role}-${Date.now()}`;
    let sellerSlug: string | undefined;
    if (input.role === 'seller') {
      const baseSlug = (input.shopNameEn || input.fullName)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || `shop-${Date.now()}`;
      sellerSlug = sellers.some((s) => s.slug === baseSlug) ? `${baseSlug}-${Date.now().toString().slice(-3)}` : baseSlug;
      const newSeller: Seller = {
        id: `s-${Date.now()}`,
        ownerId: newId,
        slug: sellerSlug,
        shopNameEn: input.shopNameEn?.trim() || `${input.fullName}'s Shop`,
        shopNameBn: input.shopNameBn?.trim() || `${input.fullNameBn || input.fullName}-এর দোকান`,
        taglineEn: 'New home-based artisan shop on Kutiro',
        taglineBn: 'কুটিরোতে নতুন ঘরোয়া উদ্যোক্তার দোকান',
        storyEn: '',
        storyBn: '',
        category: input.category ?? 'crafts',
        district: input.district,
        addressLine: input.district,
        phone: input.phone.trim(),
        bkashNumber: `${input.phone.trim()} (Demo)`,
        nagadNumber: `${input.phone.trim()} (Demo)`,
        facebookPageUrl: '',
        whatsappNumber: input.phone.trim(),
        coverImageUrl: '/src/assets/images/hero_kutiro_crafts_1796132619959.jpg',
        isApproved: true,
        isDemo: isDemoMode,
        onboardingStep: 1,
        defaultResellerRate: 0.08,
        createdAt: new Date().toISOString(),
      };
      setSellers((prev) => [newSeller, ...prev]);
    }
    const newProfile: Profile = {
      id: newId,
      role: input.role,
      fullName: input.fullName.trim(),
      fullNameBn: input.fullNameBn?.trim() || input.fullName.trim(),
      email,
      phone: input.phone.trim(),
      district: input.district,
      sellerSlug,
      shopNameEn: input.shopNameEn,
      shopNameBn: input.shopNameBn,
      isDemo: isDemoMode,
      createdAt: new Date().toISOString(),
    };
    setProfiles((prev) => [newProfile, ...prev]);
    clearRoleScopedCaches();
    setCurrentUser(newProfile);
    appendAudit({
      eventType: 'auth_register',
      actorId: newProfile.id,
      actorRole: newProfile.role,
      entityType: 'profile',
      entityId: newProfile.id,
      shopSlug: sellerSlug ?? null,
      action: 'register',
      status: 'success',
      isDemo: isDemoMode,
    });
    return { ok: true, data: newProfile };
  };

  const logout = () => {
    if (currentUser) {
      appendAudit({
        eventType: 'auth_signout',
        actorId: currentUser.id,
        actorRole: currentUser.role,
        entityType: 'profile',
        entityId: currentUser.id,
        shopSlug: currentUser.sellerSlug ?? null,
        action: 'signout',
        status: 'success',
        isDemo: currentUser.isDemo,
      });
    }
    clearRoleScopedCaches();
    setCurrentUser(null);
    if (!isDemoMode) {
      const sb = getSupabaseClient();
      void sb?.auth.signOut();
    }
  };

  // --- CART ---
  const addToCart = (productId: string, quantity = 1): ActionResult => {
    if (currentUser?.role === 'seller') {
      return {
        ok: false,
        error:
          lang === 'bn'
            ? 'বিক্রেতা অ্যাকাউন্ট থেকে ক্রেতা হিসেবে কেনাকাটা করা যায় না। অনুগ্রহ করে ক্রেতা অ্যাকাউন্টে লগইন করুন।'
            : 'Seller sessions cannot shop as buyer. Please sign in with a Buyer account.',
      };
    }
    const prod = products.find((p) => p.id === productId);
    if (!prod) return { ok: false, error: 'Product not found.' };
    const available = Math.max(0, prod.stock - prod.reservedStock);
    const existing = cart.find((c) => c.productId === productId);
    const desired = (existing?.quantity ?? 0) + quantity;
    if (desired > available) {
      return {
        ok: false,
        error: lang === 'bn' ? `পর্যাপ্ত স্টক নেই (উপলব্ধ: ${available})।` : `Insufficient available stock (${available}).`,
      };
    }
    const next = existing
      ? cart.map((c) => (c.productId === productId ? { ...c, quantity: desired } : c))
      : [...cart, { productId: prod.id, sellerId: prod.sellerId, quantity }];
    persistCart(next);
    return { ok: true };
  };

  const updateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      persistCart(cart.filter((c) => c.productId !== productId));
      return;
    }
    const prod = products.find((p) => p.id === productId);
    const maxAvail = prod ? Math.max(1, prod.stock - prod.reservedStock) : quantity;
    persistCart(cart.map((c) => (c.productId === productId ? { ...c, quantity: Math.min(quantity, maxAvail) } : c)));
  };

  const removeFromCart = (productId: string) => {
    persistCart(cart.filter((c) => c.productId !== productId));
  };

  const clearSellerCart = (sellerId: string) => {
    persistCart(cart.filter((c) => c.sellerId !== sellerId));
  };

  // --- ATOMIC SINGLE-SHOP ORDER PLACEMENT ---
  const placeShopOrder = async (input: PlaceOrderInput): Promise<ActionResult<Order>> => {
    if (!isDemoMode) {
      const sb = getSupabaseClient();
      if (!sb) return { ok: false, error: 'Production Supabase is not configured; refusing fake write.' };
      const { data, error } = await sb.functions.invoke('place-shop-order', { body: input });
      if (error || !data) return { ok: false, error: error?.message || 'Order failed.' };
      clearSellerCart(input.sellerId);
      return { ok: true, data };
    }

    if (!currentUser) {
      return { ok: false, error: lang === 'bn' ? 'অর্ডার করতে লগইন করুন।' : 'Buyer authentication required.' };
    }
    if (currentUser.role === 'seller' && !input.allowNullBuyer) {
      return { ok: false, error: lang === 'bn' ? 'বিক্রেতা অ্যাকাউন্ট থেকে ক্রেতা হিসেবে অর্ডার করা যাবে না।' : 'Seller sessions cannot shop as buyer.' };
    }

    const seller = sellers.find((s) => s.id === input.sellerId && s.isApproved);
    if (!seller) return { ok: false, error: 'Approved shop not found.' };

    // Idempotency check
    const idemKey = input.idempotencyKey?.trim() || `idem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const existing = orders.find((o) => o.idempotencyKey === idemKey);
    if (existing) return { ok: true, data: existing };

    if (!input.items.length) return { ok: false, error: 'No items selected for this shop.' };

    // Reject mixed-seller items strictly
    let itemSubtotal = 0;
    const resolvedItems: { prod: Product; qty: number }[] = [];
    for (const item of input.items) {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod || prod.sellerId !== input.sellerId) {
        return {
          ok: false,
          error:
            lang === 'bn'
              ? 'মিশ্র দোকানের পণ্য একসাথে চেকআউট করা যাবে না। প্রতিটি দোকানের আলাদা চেকআউট করুন।'
              : 'Mixed-seller items rejected. Each shop checkout must contain only that seller’s items.',
        };
      }
      if (item.quantity <= 0 || prod.stock - prod.reservedStock < item.quantity) {
        return {
          ok: false,
          error:
            lang === 'bn'
              ? `"${prod.nameBn}"-এর পর্যাপ্ত স্টক নেই। কার্ট অপরিবর্তিত রাখা হয়েছে।`
              : `Insufficient available stock for "${prod.nameEn}". Cart preserved.`,
        };
      }
      itemSubtotal += prod.price * item.quantity;
      resolvedItems.push({ prod, qty: item.quantity });
    }

    // Recalculate delivery fee server-side
    const feeCheck = calculatePerShopDeliveryFee(input.deliveryMethod, seller.district, input.buyerDistrict);
    if (!feeCheck.eligible) {
      return { ok: false, error: lang === 'bn' ? feeCheck.reasonBn : feeCheck.reasonEn };
    }

    // Duplicate TrxID check per seller
    const cleanTrx = input.trxId?.trim() || '';
    if ((input.paymentMethod === 'bkash_manual' || input.paymentMethod === 'nagad_manual') && cleanTrx) {
      const dup = payments.some((p) => p.sellerId === seller.id && p.trxId?.toLowerCase() === cleanTrx.toLowerCase());
      if (dup) {
        return {
          ok: false,
          error: lang === 'bn' ? 'এই TrxID ইতিমধ্যেই ব্যবহার করা হয়েছে।' : 'Duplicate TrxID rejected for this shop.',
        };
      }
    }

    // Reseller attribution validation (approved reseller for THIS seller only, no self-referral)
    let matchedReseller: Reseller | undefined;
    if (input.referralCode?.trim()) {
      matchedReseller = resellers.find(
        (r) =>
          r.referralCode.toLowerCase() === input.referralCode!.trim().toLowerCase() &&
          r.sellerId === seller.id &&
          r.isApproved &&
          r.profileId !== currentUser.id,
      );
    }

    const now = new Date().toISOString();
    const orderId = `ord-${Date.now()}`;
    const orderNumber = `KT-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const grandTotal = itemSubtotal + feeCheck.fee;

    // Reserve stock atomically & trigger low-stock alert if available <= threshold
    setProducts((prev) =>
      prev.map((p) => {
        const match = resolvedItems.find((ri) => ri.prod.id === p.id);
        if (!match) return p;
        const nextReserved = p.reservedStock + match.qty;
        const nextAvail = p.stock - nextReserved;
        if (nextAvail <= p.lowStockThreshold) {
          pushNotification({
            recipientId: seller.ownerId,
            titleBn: 'কম স্টক সতর্কতা',
            titleEn: 'Low Stock Alert',
            bodyBn: `"${p.nameBn}"-এর উপলব্ধ স্টক ${nextAvail}টিতে নেমেছে। রিস্টক করুন।`,
            bodyEn: `"${p.nameEn}" available stock dropped to ${nextAvail}. Restock soon.`,
            category: 'stock',
          });
        }
        return { ...p, reservedStock: nextReserved };
      }),
    );

    // Upsert customer for this seller
    const existingCust = customers.find((c) => c.sellerId === seller.id && c.phone === input.customerPhone.trim());
    const customerId = existingCust?.id ?? `cust-${Date.now()}`;
    if (existingCust) {
      setCustomers((prev) =>
        prev.map((c) => (c.id === existingCust.id ? { ...c, totalOrders: c.totalOrders + 1, totalSpent: c.totalSpent + grandTotal } : c)),
      );
    } else {
      setCustomers((prev) => [
        {
          id: customerId,
          sellerId: seller.id,
          buyerId: input.allowNullBuyer ? null : currentUser.id,
          name: input.customerName.trim(),
          phone: input.customerPhone.trim(),
          district: input.buyerDistrict,
          address: input.customerAddress.trim(),
          notes: '',
          totalOrders: 1,
          totalSpent: grandTotal,
          isDemo: seller.isDemo,
          createdAt: now,
        },
        ...prev,
      ]);
    }

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      sellerId: seller.id,
      buyerId: input.allowNullBuyer ? null : currentUser.id,
      customerId,
      resellerId: matchedReseller?.id ?? null,
      status: 'placed',
      source: input.source ?? 'storefront',
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      customerAddress: input.customerAddress.trim(),
      buyerDistrict: input.buyerDistrict,
      sellerDistrictSnapshot: seller.district,
      deliveryMethod: input.deliveryMethod,
      deliveryRuleVersion: settings.deliveryRuleVersion,
      deliveryFee: feeCheck.fee,
      itemSubtotal,
      grandTotal,
      platformCommissionRateSnapshot: settings.platformCommissionRate,
      resellerCommissionRateSnapshot: matchedReseller?.commissionRate ?? 0,
      idempotencyKey: idemKey,
      stockDeducted: false,
      stockReleased: false,
      isDemo: seller.isDemo,
      items: resolvedItems.map((ri, i) => ({
        id: `oi-${Date.now()}-${i}`,
        orderId,
        productId: ri.prod.id,
        productNameEn: ri.prod.nameEn,
        productNameBn: ri.prod.nameBn,
        unitPrice: ri.prod.price,
        quantity: ri.qty,
        lineTotal: ri.prod.price * ri.qty,
      })),
      events: [
        {
          id: `oe-${Date.now()}`,
          orderId,
          actorId: currentUser.id,
          actorRole: currentUser.role,
          fromStatus: null,
          toStatus: 'placed',
          note: input.allowNullBuyer ? 'Seller-entered social order (buyer_id=null)' : 'Single-shop checkout completed',
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    const payStatus: Payment['derivedStatus'] =
      (input.paymentMethod === 'bkash_manual' || input.paymentMethod === 'nagad_manual') && cleanTrx ? 'submitted' : 'unpaid';
    const paymentId = `pay-${Date.now()}`;
    const newPayment: Payment = {
      id: paymentId,
      orderId,
      sellerId: seller.id,
      method: input.paymentMethod,
      derivedStatus: payStatus,
      amount: grandTotal,
      trxId: cleanTrx || null,
      sellerPaymentNumberSnapshot:
        input.paymentMethod === 'bkash_manual'
          ? seller.bkashNumber
          : input.paymentMethod === 'nagad_manual'
            ? seller.nagadNumber
            : null,
      isDemo: seller.isDemo,
      createdAt: now,
      updatedAt: now,
    };

    const newPayEvent: PaymentEvent = {
      id: `pe-${Date.now()}`,
      paymentId,
      orderId,
      eventType: payStatus === 'submitted' ? 'trx_submitted' : 'created',
      amount: grandTotal,
      trxId: cleanTrx || null,
      actorId: currentUser.id,
      actorRole: currentUser.role,
      note: 'Initial payment record created',
      idempotencyKey: `${idemKey}:pay`,
      createdAt: now,
    };

    const newDelivery: Delivery = {
      id: `del-${Date.now()}`,
      orderId,
      sellerId: seller.id,
      method: input.deliveryMethod,
      sellerDistrict: seller.district,
      buyerDistrict: input.buyerDistrict,
      ruleVersion: settings.deliveryRuleVersion,
      fee: feeCheck.fee,
      courierName: input.deliveryMethod === 'courier' ? 'Demo Courier Express' : input.deliveryMethod === 'self_delivery' ? 'Shop Rider' : null,
      trackingCode: null,
      shippedAt: null,
      deliveredAt: null,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setPayments((prev) => [newPayment, ...prev]);
    setPaymentEvents((prev) => [newPayEvent, ...prev]);
    setDeliveries((prev) => [newDelivery, ...prev]);

    // Clear ONLY this seller's items from buyer cart; preserve all other shops!
    if (!input.allowNullBuyer) {
      clearSellerCart(seller.id);
    }

    pushNotification({
      recipientId: seller.ownerId,
      titleBn: 'নতুন অর্ডার এসেছে',
      titleEn: 'New Order Received',
      bodyBn: `অর্ডার ${orderNumber} (${input.customerName}) — মোট ৳${grandTotal}।`,
      bodyEn: `Order ${orderNumber} (${input.customerName}) — Total ৳${grandTotal}.`,
      category: 'order',
    });

    appendAudit({
      eventType: 'order_placed',
      actorId: currentUser.id,
      actorRole: currentUser.role,
      entityType: 'order',
      entityId: orderId,
      shopSlug: seller.slug,
      action: 'place_shop_order',
      status: 'success',
      isDemo: seller.isDemo,
    });

    return { ok: true, data: newOrder };
  };

  // --- ORDER TRANSITIONS, ATOMIC STOCK & DELIVERED COMMISSIONS ---
  const transitionOrderStatus = (orderId: string, nextStatus: OrderStatus, trackingCode?: string): ActionResult => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return { ok: false, error: 'Order not found.' };
    const seller = sellers.find((s) => s.id === order.sellerId);
    if (!currentUser || (currentUser.role !== 'admin' && seller?.ownerId !== currentUser.id)) {
      return { ok: false, error: 'Only the shop owner or admin can update order status.' };
    }
    if (order.status === nextStatus) return { ok: true };

    const now = new Date().toISOString();
    let stockDeducted = order.stockDeducted;
    let stockReleased = order.stockReleased;

    // Fulfilment (delivered) decrements BOTH stock & reserved_stock ONCE
    if (nextStatus === 'delivered' && !stockDeducted) {
      setProducts((prev) =>
        prev.map((p) => {
          const oi = order.items.find((i) => i.productId === p.id);
          if (!oi) return p;
          return {
            ...p,
            stock: Math.max(0, p.stock - oi.quantity),
            reservedStock: Math.max(0, p.reservedStock - oi.quantity),
          };
        }),
      );
      stockDeducted = true;

      // Accrue 5% platform commission on delivered item subtotal (excluding delivery!) idempotently
      const platIdem = `comm-plat-${order.id}`;
      if (!commissions.some((c) => c.idempotencyKey === platIdem)) {
        const platAmount = Math.round(order.itemSubtotal * order.platformCommissionRateSnapshot);
        const newEntries: CommissionEntry[] = [
          {
            id: `ce-plat-${Date.now()}`,
            orderId: order.id,
            orderNumber: order.orderNumber,
            sellerId: order.sellerId,
            resellerId: null,
            entryKind: 'platform_commission',
            amount: platAmount,
            rateSnapshot: order.platformCommissionRateSnapshot,
            baseItemSubtotal: order.itemSubtotal,
            platformStatus: 'earned',
            reversalOfId: null,
            idempotencyKey: platIdem,
            isDemo: order.isDemo,
            createdAt: now,
          },
        ];

        // Accrue reseller commission if attributed (snapshotted rate on delivered item subtotal excluding delivery!)
        if (order.resellerId && order.resellerCommissionRateSnapshot > 0) {
          const resIdem = `comm-res-${order.id}`;
          const resAmount = Math.round(order.itemSubtotal * order.resellerCommissionRateSnapshot);
          newEntries.push({
            id: `ce-res-${Date.now() + 1}`,
            orderId: order.id,
            orderNumber: order.orderNumber,
            sellerId: order.sellerId,
            resellerId: order.resellerId,
            entryKind: 'reseller_commission',
            amount: resAmount,
            rateSnapshot: order.resellerCommissionRateSnapshot,
            baseItemSubtotal: order.itemSubtotal,
            resellerStatus: 'earned',
            reversalOfId: null,
            idempotencyKey: resIdem,
            isDemo: order.isDemo,
            createdAt: now,
          });
        }
        setCommissions((prev) => [...newEntries, ...prev]);
      }

      if (order.buyerId) {
        pushNotification({
          recipientId: order.buyerId,
          titleBn: 'ডেলিভারি সম্পন্ন হয়েছে',
          titleEn: 'Order Delivered',
          bodyBn: `আপনার অর্ডার ${order.orderNumber} ডেলিভারি হয়েছে। অভিজ্ঞতা জানিয়ে রিভিউ দিন!`,
          bodyEn: `Your order ${order.orderNumber} has been delivered. Leave a review!`,
          category: 'delivery',
        });
      }
    }

    // Cancellation releases reserved_stock ONCE
    if (nextStatus === 'cancelled' && !stockReleased && !stockDeducted) {
      setProducts((prev) =>
        prev.map((p) => {
          const oi = order.items.find((i) => i.productId === p.id);
          if (!oi) return p;
          return { ...p, reservedStock: Math.max(0, p.reservedStock - oi.quantity) };
        }),
      );
      stockReleased = true;
    }

    if (nextStatus === 'shipped' || nextStatus === 'delivered') {
      setDeliveries((prev) =>
        prev.map((d) =>
          d.orderId === order.id
            ? {
                ...d,
                trackingCode: trackingCode?.trim() || d.trackingCode || `KTRK-${order.orderNumber.slice(-5)}`,
                shippedAt: d.shippedAt ?? now,
                deliveredAt: nextStatus === 'delivered' ? now : d.deliveredAt,
              }
            : d,
        ),
      );
      if (nextStatus === 'shipped' && order.buyerId) {
        pushNotification({
          recipientId: order.buyerId,
          titleBn: 'পণ্য পাঠানো হয়েছে',
          titleEn: 'Order Dispatched',
          bodyBn: `অর্ডার ${order.orderNumber} কুরিয়ারে পাঠানো হয়েছে।`,
          bodyEn: `Order ${order.orderNumber} has been dispatched.`,
          category: 'shipping',
        });
      }
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: nextStatus,
              stockDeducted,
              stockReleased,
              updatedAt: now,
              events: [
                ...o.events,
                {
                  id: `oe-${Date.now()}`,
                  orderId: o.id,
                  actorId: currentUser.id,
                  actorRole: currentUser.role,
                  fromStatus: o.status,
                  toStatus: nextStatus,
                  note: trackingCode ? `Tracking: ${trackingCode}` : `Status updated to ${nextStatus}`,
                  createdAt: now,
                },
              ],
            }
          : o,
      ),
    );

    appendAudit({
      eventType: `order_${nextStatus}`,
      actorId: currentUser.id,
      actorRole: currentUser.role,
      entityType: 'order',
      entityId: order.id,
      shopSlug: seller?.slug ?? null,
      action: `transition_${nextStatus}`,
      status: 'success',
      isDemo: order.isDemo,
    });

    return { ok: true };
  };

  // --- GUEST TRACKING (Order number + phone verified, returns minimal non-PII data) ---
  const guestTrackOrder: KutiroContextValue['guestTrackOrder'] = (orderNumber, phone) => {
    const cleanNum = orderNumber.trim().toUpperCase();
    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanNum || cleanPhone.length < 10) {
      return { ok: false, error: lang === 'bn' ? 'সঠিক অর্ডার নম্বর ও মোবাইল নম্বর দিন।' : 'Enter valid order number and phone.' };
    }
    const order = orders.find((o) => o.orderNumber.toUpperCase() === cleanNum);
    if (!order || !order.customerPhone.replace(/\D/g, '').endsWith(cleanPhone.slice(-10))) {
      return { ok: false, error: lang === 'bn' ? 'অর্ডার নম্বর বা ফোন নম্বর মেলেনি।' : 'Order not found or phone mismatch.' };
    }
    const shop = sellers.find((s) => s.id === order.sellerId);
    const del = deliveries.find((d) => d.orderId === order.id);
    const pay = payments.find((p) => p.orderId === order.id);
    return {
      ok: true,
      data: {
        orderNumber: order.orderNumber,
        status: order.status,
        deliveryMethod: order.deliveryMethod,
        district: order.buyerDistrict,
        grandTotal: order.grandTotal,
        createdAt: order.createdAt,
        shopNameBn: shop?.shopNameBn ?? '',
        shopNameEn: shop?.shopNameEn ?? '',
        shopSlug: shop?.slug ?? '',
        trackingCode: del?.trackingCode ?? null,
        paymentStatus: pay?.derivedStatus ?? 'unpaid',
        paymentMethod: pay?.method ?? 'cod',
      },
    };
  };

  // --- MANUAL PAYMENTS & COD ---
  const submitManualTrxId = (orderId: string, trxId: string): ActionResult => {
    const clean = trxId.trim();
    if (clean.length < 5) return { ok: false, error: lang === 'bn' ? 'সঠিক TrxID দিন (কমপক্ষে ৫ অক্ষর)।' : 'Enter a valid TrxID (min 5 chars).' };
    const pay = payments.find((p) => p.orderId === orderId);
    if (!pay) return { ok: false, error: 'Payment record not found.' };
    if (pay.method === 'cod') return { ok: false, error: 'COD orders do not take TrxID.' };
    const dup = payments.some((p) => p.id !== pay.id && p.sellerId === pay.sellerId && p.trxId?.toLowerCase() === clean.toLowerCase());
    if (dup) return { ok: false, error: lang === 'bn' ? 'এই TrxID ইতিমধ্যেই ব্যবহৃত হয়েছে।' : 'Duplicate TrxID for this shop.' };

    const now = new Date().toISOString();
    setPayments((prev) => prev.map((p) => (p.id === pay.id ? { ...p, trxId: clean, derivedStatus: 'submitted', updatedAt: now } : p)));
    setPaymentEvents((prev) => [
      {
        id: `pe-${Date.now()}`,
        paymentId: pay.id,
        orderId,
        eventType: 'trx_submitted',
        amount: pay.amount,
        trxId: clean,
        actorId: currentUser?.id ?? null,
        actorRole: currentUser?.role ?? null,
        note: 'Buyer submitted manual payment TrxID',
        idempotencyKey: `trx-${pay.id}-${clean}`,
        createdAt: now,
      },
      ...prev,
    ]);
    return { ok: true };
  };

  const reviewManualPayment = (paymentId: string, decision: 'verify' | 'reject', note = ''): ActionResult => {
    const pay = payments.find((p) => p.id === paymentId);
    if (!pay) return { ok: false, error: 'Payment not found.' };
    const seller = sellers.find((s) => s.id === pay.sellerId);
    if (!currentUser || (currentUser.role !== 'admin' && seller?.ownerId !== currentUser.id)) {
      return { ok: false, error: 'Unauthorized payment review.' };
    }
    if (pay.derivedStatus !== 'submitted') {
      return { ok: false, error: `Only submitted payments can be reviewed (current: ${pay.derivedStatus}).` };
    }
    const nextStatus = decision === 'verify' ? 'verified' : 'rejected';
    const now = new Date().toISOString();
    setPayments((prev) => prev.map((p) => (p.id === pay.id ? { ...p, derivedStatus: nextStatus, updatedAt: now } : p)));
    setPaymentEvents((prev) => [
      {
        id: `pe-${Date.now()}`,
        paymentId: pay.id,
        orderId: pay.orderId,
        eventType: decision === 'verify' ? 'verified' : 'rejected',
        amount: pay.amount,
        trxId: pay.trxId,
        actorId: currentUser.id,
        actorRole: currentUser.role,
        note: note || `Manual payment ${nextStatus}`,
        idempotencyKey: `rev-${pay.id}-${decision}-${Date.now()}`,
        createdAt: now,
      },
      ...prev,
    ]);
    const order = orders.find((o) => o.id === pay.orderId);
    if (order?.buyerId && decision === 'verify') {
      pushNotification({
        recipientId: order.buyerId,
        titleBn: 'পেমেন্ট যাচাই সম্পন্ন',
        titleEn: 'Payment Verified',
        bodyBn: `অর্ডার ${order.orderNumber}-এর পেমেন্ট যাচাই হয়েছে।`,
        bodyEn: `Payment for order ${order.orderNumber} has been verified.`,
        category: 'payment',
      });
    }
    appendAudit({
      eventType: `payment_${nextStatus}`,
      actorId: currentUser.id,
      actorRole: currentUser.role,
      entityType: 'payment',
      entityId: pay.id,
      shopSlug: seller?.slug ?? null,
      action: 'review_manual_payment',
      status: 'success',
      isDemo: pay.isDemo,
    });
    return { ok: true };
  };

  const recordCodCollection = (paymentId: string, note = ''): ActionResult => {
    const pay = payments.find((p) => p.id === paymentId);
    if (!pay) return { ok: false, error: 'Payment not found.' };
    if (pay.method !== 'cod') return { ok: false, error: 'Not a COD payment.' };
    const seller = sellers.find((s) => s.id === pay.sellerId);
    if (!currentUser || (currentUser.role !== 'admin' && seller?.ownerId !== currentUser.id)) {
      return { ok: false, error: 'Unauthorized COD update.' };
    }
    if (pay.derivedStatus === 'cod_collected') return { ok: true };
    const now = new Date().toISOString();
    setPayments((prev) => prev.map((p) => (p.id === pay.id ? { ...p, derivedStatus: 'cod_collected', updatedAt: now } : p)));
    setPaymentEvents((prev) => [
      {
        id: `pe-${Date.now()}`,
        paymentId: pay.id,
        orderId: pay.orderId,
        eventType: 'cod_collected',
        amount: pay.amount,
        trxId: null,
        actorId: currentUser.id,
        actorRole: currentUser.role,
        note: note || 'Cash collected on delivery',
        idempotencyKey: `cod-${pay.id}`,
        createdAt: now,
      },
      ...prev,
    ]);
    appendAudit({
      eventType: 'cod_collected',
      actorId: currentUser.id,
      actorRole: currentUser.role,
      entityType: 'payment',
      entityId: pay.id,
      shopSlug: seller?.slug ?? null,
      action: 'record_cod_collection',
      status: 'success',
      isDemo: pay.isDemo,
    });
    return { ok: true };
  };

  // --- SELLER CATALOG & INVENTORY ---
  const saveProduct: KutiroContextValue['saveProduct'] = (input) => {
    const seller = sellers.find((s) => s.id === input.sellerId);
    if (!currentUser || (currentUser.role !== 'admin' && seller?.ownerId !== currentUser.id)) {
      return { ok: false, error: 'Unauthorized catalog write.' };
    }
    if (input.id) {
      let updated: Product | undefined;
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== input.id) return p;
          updated = { ...p, ...input };
          return updated;
        }),
      );
      return { ok: true, data: updated };
    }
    const created: Product = {
      id: `p-${Date.now()}`,
      sellerId: input.sellerId,
      nameEn: input.nameEn.trim(),
      nameBn: input.nameBn.trim(),
      descriptionEn: input.descriptionEn?.trim() || '',
      descriptionBn: input.descriptionBn?.trim() || '',
      category: input.category,
      price: Math.max(1, Math.round(input.price)),
      compareAtPrice: input.compareAtPrice,
      stock: Math.max(0, Math.round(input.stock ?? 10)),
      reservedStock: 0,
      lowStockThreshold: input.lowStockThreshold ?? 5,
      restockIncrement: input.restockIncrement ?? 5,
      photos: input.photos?.length ? input.photos : [seller?.coverImageUrl || '/src/assets/images/hero_kutiro_crafts_1796132619959.jpg'],
      tags: input.tags ?? [],
      isPublished: input.isPublished ?? true,
      isApproved: true,
      isFlashSale: input.isFlashSale ?? false,
      isDemo: seller?.isDemo ?? isDemoMode,
      createdAt: new Date().toISOString(),
    };
    setProducts((prev) => [created, ...prev]);
    appendAudit({
      eventType: 'product_created',
      actorId: currentUser.id,
      actorRole: currentUser.role,
      entityType: 'product',
      entityId: created.id,
      shopSlug: seller?.slug ?? null,
      action: 'create_product',
      status: 'success',
      isDemo: created.isDemo,
    });
    return { ok: true, data: created };
  };

  const toggleProductVisibility = (productId: string) => {
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, isPublished: !p.isPublished } : p)));
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const restockProduct = (productId: string): ActionResult => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return { ok: false, error: 'Product not found.' };
    const seller = sellers.find((s) => s.id === prod.sellerId);
    if (!currentUser || (currentUser.role !== 'admin' && seller?.ownerId !== currentUser.id)) {
      return { ok: false, error: 'Unauthorized restock.' };
    }
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, stock: p.stock + p.restockIncrement } : p)));
    appendAudit({
      eventType: 'inventory_restock',
      actorId: currentUser.id,
      actorRole: currentUser.role,
      entityType: 'product',
      entityId: prod.id,
      shopSlug: seller?.slug ?? null,
      action: `restock_+${prod.restockIncrement}`,
      status: 'success',
      isDemo: prod.isDemo,
    });
    return { ok: true };
  };

  // --- SELLER SETTINGS, INBOX, LIVE, KB, MEMORY, MARKETING ---
  const updateSellerProfile = (sellerId: string, patch: Partial<Seller>): ActionResult => {
    const seller = sellers.find((s) => s.id === sellerId);
    if (!currentUser || !seller || (currentUser.role !== 'admin' && seller.ownerId !== currentUser.id)) {
      return { ok: false, error: 'Unauthorized shop update.' };
    }
    const safePatch = { ...patch };
    if (currentUser.role !== 'admin') {
      delete safePatch.isApproved;
      delete safePatch.isDemo;
    }
    setSellers((prev) => prev.map((s) => (s.id === sellerId ? { ...s, ...safePatch } : s)));
    return { ok: true };
  };

  const sendMessage: KutiroContextValue['sendMessage'] = (sellerId, buyerId, body, opts) => {
    if (!currentUser || !body.trim()) return { ok: false, error: 'Message cannot be empty.' };
    const now = new Date().toISOString();
    let conv = conversations.find((c) => c.sellerId === sellerId && c.buyerId === buyerId);
    if (!conv) {
      const buyerProfile = profiles.find((p) => p.id === buyerId);
      conv = {
        id: `conv-${Date.now()}`,
        sellerId,
        buyerId,
        buyerName: buyerProfile?.fullName || currentUser.fullName,
        orderId: opts?.orderId ?? null,
        unreadForSeller: currentUser.role === 'buyer' ? 1 : 0,
        unreadForBuyer: currentUser.role === 'seller' ? 1 : 0,
        isDemo: isDemoMode,
        updatedAt: now,
      };
      setConversations((prev) => [conv!, ...prev]);
    } else {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conv!.id
            ? {
                ...c,
                updatedAt: now,
                unreadForSeller: currentUser.role === 'buyer' ? c.unreadForSeller + 1 : 0,
                unreadForBuyer: currentUser.role === 'seller' ? c.unreadForBuyer + 1 : 0,
              }
            : c,
        ),
      );
    }
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        conversationId: conv!.id,
        senderId: currentUser.id,
        senderRole: currentUser.role,
        body: body.trim(),
        aiAssisted: Boolean(opts?.aiAssisted),
        sellerApproved: opts?.sellerApproved ?? true,
        createdAt: now,
      },
    ]);
    return { ok: true };
  };

  const createLiveSession: KutiroContextValue['createLiveSession'] = (input) => {
    const created: LiveSession = {
      id: `live-${Date.now()}`,
      sellerId: input.sellerId,
      titleBn: input.titleBn.trim(),
      titleEn: input.titleEn.trim() || input.titleBn.trim(),
      facebookLiveUrl: input.facebookLiveUrl.trim(),
      scheduledAt: input.scheduledAt || new Date().toISOString(),
      status: 'scheduled',
      pinnedProductIds: input.pinnedProductIds,
      capturedNotes: [],
      isDemo: isDemoMode,
    };
    setLiveSessions((prev) => [created, ...prev]);
    return { ok: true, data: created };
  };

  const captureLiveComment = (sessionId: string, viewerName: string, comment: string): ActionResult => {
    if (!viewerName.trim() || !comment.trim()) return { ok: false, error: 'Enter viewer name and comment.' };
    setLiveSessions((prev) =>
      prev.map((ls) =>
        ls.id === sessionId
          ? {
              ...ls,
              capturedNotes: [
                { id: `ln-${Date.now()}`, viewerName: viewerName.trim(), comment: comment.trim(), createdAt: new Date().toISOString() },
                ...ls.capturedNotes,
              ],
            }
          : ls,
      ),
    );
    return { ok: true };
  };

  const addKnowledgeEntry: KutiroContextValue['addKnowledgeEntry'] = (entry) => {
    setKnowledgeEntries((prev) => [
      { ...entry, id: `kb-${Date.now()}`, isApproved: true, isDemo: isDemoMode, createdAt: new Date().toISOString() },
      ...prev,
    ]);
    return { ok: true };
  };

  const toggleKnowledgeApproval = (entryId: string) => {
    setKnowledgeEntries((prev) => prev.map((k) => (k.id === entryId ? { ...k, isApproved: !k.isApproved } : k)));
  };

  const saveAgentMemory = (scope: 'seller_assistant' | 'copy_subagent', key: string, value: string): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Login required.' };
    // Never store raw payment refs / phone numbers in memory
    if (/01[3-9]\d{8}|trx/i.test(value)) {
      return { ok: false, error: lang === 'bn' ? 'মেমরিতে ফোন নম্বর বা পেমেন্ট TrxID সংরক্ষণ করা যাবে না।' : 'Do not store phone numbers or payment TrxIDs in AI memory.' };
    }
    const seller = sellers.find((s) => s.ownerId === currentUser.id);
    setAgentMemory((prev) => {
      const exists = prev.find((m) => m.ownerId === currentUser.id && m.agentScope === scope && m.memoryKey === key);
      if (exists) return prev.map((m) => (m.id === exists.id ? { ...m, memoryValue: value.trim() } : m));
      return [
        {
          id: `mem-${Date.now()}`,
          ownerId: currentUser.id,
          sellerId: seller?.id ?? null,
          agentScope: scope,
          memoryKey: key.trim(),
          memoryValue: value.trim(),
          approvedByOwner: true,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
    return { ok: true };
  };

  const clearOwnerMemory = () => {
    if (!currentUser) return;
    setAgentMemory((prev) => prev.filter((m) => m.ownerId !== currentUser.id));
  };

  const saveMarketingDraft: KutiroContextValue['saveMarketingDraft'] = (input) => {
    const item: MarketingContent = {
      ...input,
      id: `mkt-${Date.now()}`,
      isApproved: false,
      approvedAt: null,
      isDemo: isDemoMode,
      createdAt: new Date().toISOString(),
    };
    setMarketingContent((prev) => [item, ...prev]);
    return { ok: true, data: item };
  };

  const approveMarketingDraft = (id: string) => {
    const now = new Date().toISOString();
    const target = marketingContent.find((m) => m.id === id);
    const seller = sellers.find((s) => s.id === target?.sellerId);
    setMarketingContent((prev) => prev.map((m) => (m.id === id ? { ...m, isApproved: true, approvedAt: now } : m)));
    if (currentUser && target) {
      appendAudit({
        eventType: 'ai_copy_approved',
        actorId: currentUser.id,
        actorRole: currentUser.role,
        entityType: 'marketing_content',
        entityId: id,
        shopSlug: seller?.slug ?? null,
        action: 'approve_copy',
        status: 'success',
        isDemo: target.isDemo,
      });
    }
  };

  // --- REVIEWS ---
  const addReview: KutiroContextValue['addReview'] = (input) => {
    if (!currentUser || currentUser.role !== 'buyer') {
      return { ok: false, error: lang === 'bn' ? 'রিভিউ দিতে ক্রেতা হিসেবে লগইন করুন।' : 'Buyer login required to post a review.' };
    }
    const created: Review = {
      id: `rev-${Date.now()}`,
      orderId: input.orderId,
      productId: input.productId,
      sellerId: input.sellerId,
      buyerId: currentUser.id,
      buyerName: currentUser.fullName,
      rating: Math.min(5, Math.max(1, input.rating)),
      commentBn: input.commentBn.trim(),
      commentEn: input.commentEn.trim() || input.commentBn.trim(),
      isApproved: true,
      isDemo: isDemoMode,
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => [created, ...prev]);
    return { ok: true };
  };

  const replyToReview = (reviewId: string, reply: string): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Unauthorized.' };
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, sellerReply: reply.trim() } : r)));
    return { ok: true };
  };

  // --- RESELLERS & ONE-TIME EXPIRING INVITES ---
  const createResellerInvite = (sellerId: string, commissionRate: number, expiryDays = 7): ActionResult<ResellerInvite> => {
    const seller = sellers.find((s) => s.id === sellerId);
    if (!currentUser || !seller || (currentUser.role !== 'admin' && seller.ownerId !== currentUser.id)) {
      return { ok: false, error: 'Unauthorized invite creation.' };
    }
    const token = `KUTIRO-INV-${seller.slug.slice(0, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const inv: ResellerInvite = {
      id: `inv-${Date.now()}`,
      sellerId,
      token,
      commissionRate: Math.min(0.4, Math.max(0.01, commissionRate)),
      expiresAt: new Date(Date.now() + expiryDays * 86400_000).toISOString(),
      usedBy: null,
      usedAt: null,
      isRevoked: false,
      isDemo: seller.isDemo,
      createdAt: new Date().toISOString(),
    };
    setResellerInvites((prev) => [inv, ...prev]);
    appendAudit({
      eventType: 'reseller_invite_created',
      actorId: currentUser.id,
      actorRole: currentUser.role,
      entityType: 'reseller_invite',
      entityId: inv.id,
      shopSlug: seller.slug,
      action: 'create_invite',
      status: 'success',
      isDemo: seller.isDemo,
    });
    return { ok: true, data: inv };
  };

  const acceptResellerInvite = (token: string): ActionResult<Reseller> => {
    const clean = token.trim();
    const inv = resellerInvites.find((i) => i.token.toLowerCase() === clean.toLowerCase());
    if (!inv || inv.isRevoked) {
      return { ok: false, error: lang === 'bn' ? 'আমন্ত্রণ লিংকটি অবৈধ বা বাতিল করা হয়েছে।' : 'Invite token is invalid or revoked.' };
    }
    if (new Date(inv.expiresAt).getTime() < Date.now()) {
      return { ok: false, error: lang === 'bn' ? 'আমন্ত্রণ লিংকটির মেয়াদ শেষ হয়ে গেছে।' : 'Invite token has expired.' };
    }
    if (inv.usedBy) {
      return { ok: false, error: lang === 'bn' ? 'এই এককালীন আমন্ত্রণ লিংকটি ইতিমধ্যেই ব্যবহৃত হয়েছে।' : 'This one-time invite token has already been used.' };
    }
    if (!currentUser) {
      return { ok: false, error: lang === 'bn' ? 'আমন্ত্রণ গ্রহণ করতে রিসেলার অ্যাকাউন্টে লগইন করুন।' : 'Sign in as a reseller to accept this invite.' };
    }
    const seller = sellers.find((s) => s.id === inv.sellerId);
    if (!seller) return { ok: false, error: 'Shop not found.' };
    if (seller.ownerId === currentUser.id) {
      return { ok: false, error: lang === 'bn' ? 'নিজের দোকানে নিজেই রিসেলার হতে পারবেন না (Self-referral blocked)।' : 'Self-referral rejected: shop owners cannot accept their own invite.' };
    }
    if (currentUser.role !== 'reseller') {
      return { ok: false, error: lang === 'bn' ? 'শুধুমাত্র রিসেলার ভূমিকা দিয়ে আমন্ত্রণ গ্রহণ করা যাবে।' : 'Only reseller accounts can accept reseller invites.' };
    }
    if (resellers.some((r) => r.profileId === currentUser.id && r.sellerId === seller.id)) {
      return { ok: false, error: lang === 'bn' ? 'আপনি ইতিমধ্যেই এই দোকানের সাথে যুক্ত।' : 'You are already linked to this shop.' };
    }

    const now = new Date().toISOString();
    const created: Reseller = {
      id: `res-${Date.now()}`,
      profileId: currentUser.id,
      sellerId: seller.id,
      inviteId: inv.id,
      referralCode: `RES-${seller.slug.slice(0, 4).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      resellerName: currentUser.fullName,
      resellerEmail: currentUser.email,
      commissionRate: inv.commissionRate,
      isApproved: false, // Requires explicit seller approval!
      isDemo: inv.isDemo,
      createdAt: now,
    };

    setResellerInvites((prev) => prev.map((i) => (i.id === inv.id ? { ...i, usedBy: currentUser.id, usedAt: now } : i)));
    setResellers((prev) => [created, ...prev]);
    appendAudit({
      eventType: 'reseller_invite_accepted',
      actorId: currentUser.id,
      actorRole: currentUser.role,
      entityType: 'reseller',
      entityId: created.id,
      shopSlug: seller.slug,
      action: 'accept_invite_pending_approval',
      status: 'success',
      isDemo: inv.isDemo,
    });
    return { ok: true, data: created };
  };

  const approveReseller = (resellerId: string, approved: boolean): ActionResult => {
    const res = resellers.find((r) => r.id === resellerId);
    const seller = sellers.find((s) => s.id === res?.sellerId);
    if (!currentUser || !res || (currentUser.role !== 'admin' && seller?.ownerId !== currentUser.id)) {
      return { ok: false, error: 'Unauthorized reseller approval.' };
    }
    setResellers((prev) => prev.map((r) => (r.id === resellerId ? { ...r, isApproved: approved } : r)));
    appendAudit({
      eventType: approved ? 'reseller_approved' : 'reseller_suspended',
      actorId: currentUser.id,
      actorRole: currentUser.role,
      entityType: 'reseller',
      entityId: resellerId,
      shopSlug: seller?.slug ?? null,
      action: approved ? 'approve_reseller' : 'suspend_reseller',
      status: 'success',
      isDemo: res.isDemo,
    });
    return { ok: true };
  };

  // --- LEDGER PROJECTIONS, SETTLEMENTS & PAYOUTS ---
  const getSellerSettlementProjection = (sellerId: string) => {
    const entries = commissions.filter((c) => c.entryKind === 'platform_commission' && c.sellerId === sellerId);
    const earned = entries.filter((c) => c.amount > 0).reduce((s, c) => s + c.amount, 0);
    const reversed = Math.abs(entries.filter((c) => c.amount < 0).reduce((s, c) => s + c.amount, 0));
    const settled = payoutEvents
      .filter((e) => e.direction === 'seller_to_platform' && e.sellerId === sellerId && e.eventStatus === 'completed')
      .reduce((s, e) => s + e.amount, 0);
    const outstanding = Math.max(0, earned - reversed - settled);
    return { earned, settled, outstanding, reversed };
  };

  const getResellerPayoutProjection = (resellerId: string) => {
    const entries = commissions.filter((c) => c.entryKind === 'reseller_commission' && c.resellerId === resellerId);
    const earned = entries.filter((c) => c.amount > 0).reduce((s, c) => s + c.amount, 0);
    const reversed = Math.abs(entries.filter((c) => c.amount < 0).reduce((s, c) => s + c.amount, 0));
    const paid = payoutEvents
      .filter((e) => e.direction === 'platform_to_reseller' && e.resellerId === resellerId && e.eventStatus === 'completed')
      .reduce((s, e) => s + e.amount, 0);
    const outstanding = Math.max(0, earned - reversed - paid);
    return { earned, paid, outstanding, reversed };
  };

  const createSettlementOrPayoutAttempt: KutiroContextValue['createSettlementOrPayoutAttempt'] = (input) => {
    if (!currentUser) return { ok: false, error: 'Login required.' };
    const amt = Math.round(input.amount);
    if (amt <= 0) return { ok: false, error: 'Amount must be positive.' };

    // Prevent overpayment strictly
    if (input.direction === 'seller_to_platform' && input.sellerId) {
      const proj = getSellerSettlementProjection(input.sellerId);
      if (amt > proj.outstanding) {
        return {
          ok: false,
          error:
            lang === 'bn'
              ? `বকেয়ার (৳${proj.outstanding}) চেয়ে বেশি সেটেলমেন্ট গ্রহণযোগ্য নয়।`
              : `Overpayment blocked: outstanding balance is ৳${proj.outstanding}.`,
        };
      }
    }
    if (input.direction === 'platform_to_reseller' && input.resellerId) {
      const proj = getResellerPayoutProjection(input.resellerId);
      if (amt > proj.outstanding) {
        return {
          ok: false,
          error:
            lang === 'bn'
              ? `বকেয়ার (৳${proj.outstanding}) চেয়ে বেশি পেআউট গ্রহণযোগ্য নয়।`
              : `Overpayment blocked: reseller outstanding payable is ৳${proj.outstanding}.`,
        };
      }
    }

    const prevAttempt = input.previousAttemptId ? settlementPayouts.find((sp) => sp.id === input.previousAttemptId) : null;
    if (prevAttempt && prevAttempt.status === 'completed') {
      return { ok: false, error: 'Completed payout attempts are immutable and cannot be retried.' };
    }

    const now = new Date().toISOString();
    const attempt: SettlementPayout = {
      id: `sp-${Date.now()}`,
      direction: input.direction,
      sellerId: input.sellerId ?? null,
      resellerId: input.resellerId ?? null,
      amount: amt,
      attemptNumber: prevAttempt ? prevAttempt.attemptNumber + 1 : 1,
      status: 'pending',
      referenceNote: input.referenceNote.trim() || 'Manual demo transfer attempt',
      previousAttemptId: prevAttempt?.id ?? null,
      idempotencyKey: `sp-idem-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      isDemo: isDemoMode,
      createdAt: now,
      updatedAt: now,
    };

    setSettlementPayouts((prev) => [attempt, ...prev]);
    setPayoutEvents((prev) => [
      {
        id: `pev-${Date.now()}`,
        settlementPayoutId: attempt.id,
        direction: attempt.direction,
        sellerId: attempt.sellerId,
        resellerId: attempt.resellerId,
        amount: amt,
        eventStatus: 'pending',
        actorId: currentUser.id,
        note: `Attempt #${attempt.attemptNumber} initiated`,
        reversalOfId: null,
        idempotencyKey: `${attempt.idempotencyKey}:init`,
        isDemo: isDemoMode,
        createdAt: now,
      },
      ...prev,
    ]);
    return { ok: true, data: attempt };
  };

  const updatePayoutAttemptStatus = (attemptId: string, nextStatus: PayoutAttemptStatus, note = ''): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') {
      return { ok: false, error: 'Only verified Admin can finalize settlement/payout attempts.' };
    }
    const sp = settlementPayouts.find((s) => s.id === attemptId);
    if (!sp) return { ok: false, error: 'Attempt not found.' };
    if (sp.status === 'completed') {
      return { ok: false, error: 'Completed attempts are immutable.' };
    }

    const now = new Date().toISOString();
    setSettlementPayouts((prev) => prev.map((s) => (s.id === attemptId ? { ...s, status: nextStatus, updatedAt: now } : s)));
    setPayoutEvents((prev) => [
      {
        id: `pev-${Date.now()}`,
        settlementPayoutId: sp.id,
        direction: sp.direction,
        sellerId: sp.sellerId,
        resellerId: sp.resellerId,
        amount: sp.amount,
        eventStatus: nextStatus,
        actorId: currentUser.id,
        note: note || `Status set to ${nextStatus}`,
        reversalOfId: null,
        idempotencyKey: `pev-${sp.id}-${nextStatus}-${Date.now()}`,
        isDemo: sp.isDemo,
        createdAt: now,
      },
      ...prev,
    ]);

    // Update projected status on commission entries when completed
    if (nextStatus === 'completed') {
      if (sp.direction === 'seller_to_platform' && sp.sellerId) {
        const proj = getSellerSettlementProjection(sp.sellerId);
        const fullySettled = proj.outstanding - sp.amount <= 0;
        setCommissions((prev) =>
          prev.map((c) =>
            c.entryKind === 'platform_commission' && c.sellerId === sp.sellerId && c.amount > 0
              ? { ...c, platformStatus: fullySettled ? 'settled' : 'partially_settled' }
              : c,
          ),
        );
      }
      if (sp.direction === 'platform_to_reseller' && sp.resellerId) {
        const proj = getResellerPayoutProjection(sp.resellerId);
        const fullyPaid = proj.outstanding - sp.amount <= 0;
        setCommissions((prev) =>
          prev.map((c) =>
            c.entryKind === 'reseller_commission' && c.resellerId === sp.resellerId && c.amount > 0
              ? { ...c, resellerStatus: fullyPaid ? 'paid' : 'partially_paid' }
              : c,
          ),
        );
      }
    }

    const seller = sp.sellerId ? sellers.find((s) => s.id === sp.sellerId) : null;
    appendAudit({
      eventType: `payout_${nextStatus}`,
      actorId: currentUser.id,
      actorRole: currentUser.role,
      entityType: 'settlement_payout',
      entityId: sp.id,
      shopSlug: seller?.slug ?? null,
      action: `set_${nextStatus}`,
      status: 'success',
      isDemo: sp.isDemo,
    });
    return { ok: true };
  };

  // --- RETURNS, REVERSALS & ADMIN ---
  const requestReturn = (orderId: string, reason: string): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Login required.' };
    const order = orders.find((o) => o.id === orderId);
    if (!order || order.status !== 'delivered') {
      return { ok: false, error: lang === 'bn' ? 'শুধুমাত্র ডেলিভারি সম্পন্ন অর্ডারে রিটার্ন অনুরোধ করা যায়।' : 'Returns can only be requested for delivered orders.' };
    }
    if (returns.some((r) => r.orderId === orderId)) {
      return { ok: false, error: 'Return request already exists for this order.' };
    }
    const now = new Date().toISOString();
    setReturns((prev) => [
      {
        id: `ret-${Date.now()}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        sellerId: order.sellerId,
        buyerId: currentUser.id,
        reason: reason.trim() || 'Buyer requested return',
        status: 'requested',
        decidedBy: null,
        decisionNote: null,
        restockedAt: null,
        commissionReversed: false,
        isDemo: order.isDemo,
        createdAt: now,
      },
      ...prev,
    ]);
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: 'return_requested', updatedAt: now } : o)));
    return { ok: true };
  };

  const decideReturn = (returnId: string, decision: 'approved' | 'rejected' | 'restocked', note = ''): ActionResult => {
    const ret = returns.find((r) => r.id === returnId);
    if (!ret) return { ok: false, error: 'Return not found.' };
    const seller = sellers.find((s) => s.id === ret.sellerId);
    if (!currentUser || (currentUser.role !== 'admin' && seller?.ownerId !== currentUser.id)) {
      return { ok: false, error: 'Unauthorized return decision.' };
    }

    const order = orders.find((o) => o.id === ret.orderId);
    const now = new Date().toISOString();
    let restockedAt = ret.restockedAt;
    let commissionReversed = ret.commissionReversed;

    // Accepted return restocks ONCE after inspection & appends linked commission reversal ONCE
    if (decision === 'restocked' && !restockedAt && order) {
      setProducts((prev) =>
        prev.map((p) => {
          const oi = order.items.find((i) => i.productId === p.id);
          if (!oi) return p;
          return { ...p, stock: p.stock + oi.quantity };
        }),
      );
      restockedAt = now;

      if (!commissionReversed) {
        const orderComms = commissions.filter((c) => c.orderId === order.id && c.amount > 0);
        const reversals: CommissionEntry[] = orderComms
          .filter((c) => !commissions.some((r) => r.reversalOfId === c.id))
          .map((c, idx) => ({
            id: `ce-rev-${Date.now()}-${idx}`,
            orderId: c.orderId,
            orderNumber: c.orderNumber,
            sellerId: c.sellerId,
            resellerId: c.resellerId,
            entryKind: c.entryKind,
            amount: -Math.abs(c.amount),
            rateSnapshot: c.rateSnapshot,
            baseItemSubtotal: c.baseItemSubtotal,
            platformStatus: c.entryKind === 'platform_commission' ? 'reversed' : undefined,
            resellerStatus: c.entryKind === 'reseller_commission' ? 'reversed' : undefined,
            reversalOfId: c.id,
            idempotencyKey: `rev-${c.id}`,
            isDemo: c.isDemo,
            createdAt: now,
          }));
        if (reversals.length) {
          setCommissions((prev) => [...reversals, ...prev]);
        }
        commissionReversed = true;
      }

      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: 'returned', updatedAt: now } : o)));
    }

    setReturns((prev) =>
      prev.map((r) =>
        r.id === returnId
          ? { ...r, status: decision, decidedBy: currentUser.id, decisionNote: note || decision, restockedAt, commissionReversed }
          : r,
      ),
    );

    appendAudit({
      eventType: `return_${decision}`,
      actorId: currentUser.id,
      actorRole: currentUser.role,
      entityType: 'return',
      entityId: ret.id,
      shopSlug: seller?.slug ?? null,
      action: decision,
      status: 'success',
      isDemo: ret.isDemo,
    });
    return { ok: true };
  };

  const updatePlatformCommissionRate = (newRate: number): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return { ok: false, error: 'Admin only.' };
    if (newRate < 0 || newRate > 0.3) return { ok: false, error: 'Commission rate must be between 0% and 30%.' };
    setSettings((prev) => ({ ...prev, platformCommissionRate: newRate, updatedAt: new Date().toISOString() }));
    appendAudit({
      eventType: 'platform_settings_updated',
      actorId: currentUser.id,
      actorRole: 'admin',
      entityType: 'platform_settings',
      entityId: '1',
      shopSlug: null,
      action: `commission_rate_${Math.round(newRate * 100)}%`,
      status: 'success',
      isDemo: isDemoMode,
    });
    return { ok: true };
  };

  const toggleSellerApproval = (sellerId: string): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return { ok: false, error: 'Admin only.' };
    const seller = sellers.find((s) => s.id === sellerId);
    if (!seller) return { ok: false, error: 'Seller not found.' };
    setSellers((prev) => prev.map((s) => (s.id === sellerId ? { ...s, isApproved: !s.isApproved } : s)));
    appendAudit({
      eventType: 'seller_moderation',
      actorId: currentUser.id,
      actorRole: 'admin',
      entityType: 'seller',
      entityId: sellerId,
      shopSlug: seller.slug,
      action: seller.isApproved ? 'suspend_shop' : 'approve_shop',
      status: 'success',
      isDemo: seller.isDemo,
    });
    return { ok: true };
  };

  const resolveReport = (reportId: string, status: 'resolved' | 'dismissed', note: string): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return { ok: false, error: 'Admin only.' };
    setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status, resolutionNote: note } : r)));
    return { ok: true };
  };

  const anonymizeCurrentUserPii = (): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Login required.' };
    const anonName = `Anonymized User (${currentUser.id.slice(-4)})`;
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === currentUser.id
          ? { ...p, fullName: anonName, fullNameBn: 'অ্যানোনিমাইজড ব্যবহারকারী', phone: '00000000000', isAnonymized: true }
          : p,
      ),
    );
    setCurrentUser((prev) => (prev ? { ...prev, fullName: anonName, fullNameBn: 'অ্যানোনিমাইজড ব্যবহারকারী', phone: '00000000000', isAnonymized: true } : null));
    clearOwnerMemory();
    appendAudit({
      eventType: 'pii_anonymized',
      actorId: currentUser.id,
      actorRole: currentUser.role,
      entityType: 'profile',
      entityId: currentUser.id,
      shopSlug: currentUser.sellerSlug ?? null,
      action: 'anonymize_pii',
      status: 'success',
      isDemo: currentUser.isDemo,
    });
    return { ok: true };
  };

  const exportCurrentUserDataJson = (): string => {
    if (!currentUser) return '{}';
    const userOrders = orders.filter((o) => o.buyerId === currentUser.id);
    const userReviews = reviews.filter((r) => r.buyerId === currentUser.id);
    const userMem = agentMemory.filter((m) => m.ownerId === currentUser.id);
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        mode: isDemoMode ? 'DEMO · SYNTHETIC DATA' : 'PRODUCTION',
        profile: currentUser,
        orders: userOrders,
        reviews: userReviews,
        agentMemory: userMem,
      },
      null,
      2,
    );
  };

  const value = useMemo<KutiroContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      isDemoMode,
      isSupabaseConfigured,
      currentUser,
      profiles,
      settings,
      sellers,
      products,
      cart,
      orders,
      customers,
      payments,
      paymentEvents,
      deliveries,
      reviews,
      conversations,
      messages,
      marketingContent,
      liveSessions,
      resellerInvites,
      resellers,
      commissions,
      settlementPayouts,
      payoutEvents,
      returns,
      reports,
      auditLogs,
      notifications,
      knowledgeEntries,
      agentMemory,
      loginAsDemoProfile,
      loginWithCredentials,
      registerAccount,
      logout,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearSellerCart,
      placeShopOrder,
      transitionOrderStatus,
      guestTrackOrder,
      submitManualTrxId,
      reviewManualPayment,
      recordCodCollection,
      saveProduct,
      toggleProductVisibility,
      deleteProduct,
      restockProduct,
      updateSellerProfile,
      sendMessage,
      createLiveSession,
      captureLiveComment,
      addKnowledgeEntry,
      toggleKnowledgeApproval,
      saveAgentMemory,
      clearOwnerMemory,
      saveMarketingDraft,
      approveMarketingDraft,
      addReview,
      replyToReview,
      createResellerInvite,
      acceptResellerInvite,
      approveReseller,
      createSettlementOrPayoutAttempt,
      updatePayoutAttemptStatus,
      requestReturn,
      decideReturn,
      updatePlatformCommissionRate,
      toggleSellerApproval,
      resolveReport,
      anonymizeCurrentUserPii,
      exportCurrentUserDataJson,
      getSellerSettlementProjection,
      getResellerPayoutProjection,
    }),
    [
      lang,
      currentUser,
      profiles,
      settings,
      sellers,
      products,
      cart,
      orders,
      customers,
      payments,
      paymentEvents,
      deliveries,
      reviews,
      conversations,
      messages,
      marketingContent,
      liveSessions,
      resellerInvites,
      resellers,
      commissions,
      settlementPayouts,
      payoutEvents,
      returns,
      reports,
      auditLogs,
      notifications,
      knowledgeEntries,
      agentMemory,
    ],
  );

  return <KutiroContext.Provider value={value}>{children}</KutiroContext.Provider>;
}

export function useKutiro(): KutiroContextValue {
  const ctx = useContext(KutiroContext);
  if (!ctx) throw new Error('useKutiro must be used within KutiroProvider');
  return ctx;
}
