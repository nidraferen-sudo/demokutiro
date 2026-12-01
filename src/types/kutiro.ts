export type UserRole = 'buyer' | 'seller' | 'reseller' | 'admin';

export type Language = 'bn' | 'en';

export type ShopCategory =
  | 'food'
  | 'pickles_spices'
  | 'jamdani_clothing'
  | 'crafts'
  | 'tailoring'
  | 'honey_farm'
  | 'bakery'
  | 'home_accessories';

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'returned';

export type OrderSource =
  | 'storefront'
  | 'facebook_chat'
  | 'whatsapp'
  | 'facebook_live'
  | 'manual';

export type DeliveryMethod = 'pickup' | 'self_delivery' | 'courier';

export type PaymentMethod = 'bkash_manual' | 'nagad_manual' | 'cod';

export type PaymentStatus =
  | 'unpaid'
  | 'submitted'
  | 'verified'
  | 'rejected'
  | 'cod_collected'
  | 'refunded';

export type PaymentEventType =
  | 'created'
  | 'trx_submitted'
  | 'verified'
  | 'rejected'
  | 'cod_collected'
  | 'reversal'
  | 'refund_recorded';

export type ResellerCommissionStatus =
  | 'pending'
  | 'earned'
  | 'partially_paid'
  | 'paid'
  | 'partially_reversed'
  | 'reversed';

export type PlatformCommissionStatus =
  | 'pending'
  | 'earned'
  | 'partially_settled'
  | 'settled'
  | 'partially_reversed'
  | 'reversed';

export type PayoutDirection = 'seller_to_platform' | 'platform_to_reseller';

export type PayoutAttemptStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type ReturnStatus = 'requested' | 'approved' | 'rejected' | 'restocked';

export interface Profile {
  id: string;
  role: UserRole;
  fullName: string;
  fullNameBn: string;
  email: string;
  phone: string;
  district: string;
  sellerSlug?: string;
  shopNameEn?: string;
  shopNameBn?: string;
  isDemo: boolean;
  isAnonymized?: boolean;
  createdAt: string;
}

export interface PlatformSettings {
  platformCommissionRate: number; // default 0.05
  deliveryRuleVersion: string;
  sameDistrictFee: number; // 70
  otherDistrictFee: number; // 120
  pickupFee: number; // 0
  updatedAt: string;
}

export interface Seller {
  id: string;
  ownerId: string;
  slug: string;
  shopNameEn: string;
  shopNameBn: string;
  taglineEn: string;
  taglineBn: string;
  storyEn: string;
  storyBn: string;
  category: ShopCategory;
  district: string;
  addressLine: string;
  phone: string;
  bkashNumber: string;
  nagadNumber: string;
  facebookPageUrl: string;
  whatsappNumber: string;
  coverImageUrl: string;
  isApproved: boolean;
  isDemo: boolean;
  onboardingStep: 1 | 2 | 3 | 4;
  defaultResellerRate: number;
  createdAt: string;
}

export interface Product {
  id: string;
  sellerId: string;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  category: ShopCategory;
  price: number;
  compareAtPrice?: number;
  stock: number;
  reservedStock: number;
  lowStockThreshold: number;
  restockIncrement: number;
  photos: string[];
  tags: string[];
  isPublished: boolean;
  isApproved: boolean;
  isFlashSale: boolean;
  isDemo: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  sellerId: string;
  quantity: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productNameEn: string;
  productNameBn: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderEvent {
  id: string;
  orderId: string;
  actorId: string | null;
  actorRole: UserRole | null;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  note: string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  sellerId: string;
  buyerId: string | null; // null allowed for seller-entered social orders
  customerId: string;
  resellerId: string | null;
  status: OrderStatus;
  source: OrderSource;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  buyerDistrict: string;
  sellerDistrictSnapshot: string;
  deliveryMethod: DeliveryMethod;
  deliveryRuleVersion: string;
  deliveryFee: number;
  itemSubtotal: number;
  grandTotal: number;
  platformCommissionRateSnapshot: number;
  resellerCommissionRateSnapshot: number;
  idempotencyKey: string;
  stockDeducted: boolean;
  stockReleased: boolean;
  isDemo: boolean;
  items: OrderItem[];
  events: OrderEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  sellerId: string;
  buyerId: string | null;
  name: string;
  phone: string;
  district: string;
  address: string;
  notes: string;
  totalOrders: number;
  totalSpent: number;
  isDemo: boolean;
  createdAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  sellerId: string;
  method: PaymentMethod;
  derivedStatus: PaymentStatus;
  amount: number;
  trxId: string | null;
  senderPhone?: string;
  sellerPaymentNumberSnapshot: string | null;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentEvent {
  id: string;
  paymentId: string;
  orderId: string;
  eventType: PaymentEventType;
  amount: number;
  trxId: string | null;
  actorId: string | null;
  actorRole: UserRole | null;
  note: string;
  idempotencyKey: string;
  createdAt: string;
}

export interface Delivery {
  id: string;
  orderId: string;
  sellerId: string;
  method: DeliveryMethod;
  sellerDistrict: string;
  buyerDistrict: string;
  ruleVersion: string;
  fee: number;
  courierName: string | null;
  trackingCode: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
}

export interface Review {
  id: string;
  orderId: string | null;
  productId: string;
  sellerId: string;
  buyerId: string;
  buyerName: string;
  rating: number;
  commentBn: string;
  commentEn: string;
  sellerReply?: string;
  isApproved: boolean;
  isDemo: boolean;
  createdAt: string;
}

export interface Conversation {
  id: string;
  sellerId: string;
  buyerId: string;
  buyerName: string;
  orderId: string | null;
  unreadForSeller: number;
  unreadForBuyer: number;
  isDemo: boolean;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderRole: UserRole;
  body: string;
  aiAssisted: boolean;
  sellerApproved: boolean;
  createdAt: string;
}

export interface MarketingContent {
  id: string;
  sellerId: string;
  productId: string | null;
  channel: 'facebook_post' | 'whatsapp_draft' | 'story_caption' | 'product_description';
  language: 'bn' | 'en' | 'bilingual';
  draftText: string;
  isApproved: boolean;
  approvedAt: string | null;
  providerLabel: string;
  isDemo: boolean;
  createdAt: string;
}

export interface LiveSession {
  id: string;
  sellerId: string;
  titleBn: string;
  titleEn: string;
  facebookLiveUrl: string;
  scheduledAt: string;
  status: 'scheduled' | 'live' | 'ended';
  pinnedProductIds: string[];
  capturedNotes: { id: string; viewerName: string; comment: string; convertedOrderId?: string; createdAt: string }[];
  isDemo: boolean;
}

export interface ResellerInvite {
  id: string;
  sellerId: string;
  token: string;
  commissionRate: number;
  expiresAt: string;
  usedBy: string | null;
  usedAt: string | null;
  isRevoked: boolean;
  isDemo: boolean;
  createdAt: string;
}

export interface Reseller {
  id: string;
  profileId: string;
  sellerId: string;
  inviteId: string | null;
  referralCode: string;
  resellerName: string;
  resellerEmail: string;
  commissionRate: number;
  isApproved: boolean;
  isDemo: boolean;
  createdAt: string;
}

export interface CommissionEntry {
  id: string;
  orderId: string;
  orderNumber: string;
  sellerId: string;
  resellerId: string | null;
  entryKind: 'platform_commission' | 'reseller_commission';
  amount: number; // positive accrual or negative reversal
  rateSnapshot: number;
  baseItemSubtotal: number;
  platformStatus?: PlatformCommissionStatus;
  resellerStatus?: ResellerCommissionStatus;
  reversalOfId: string | null;
  idempotencyKey: string;
  isDemo: boolean;
  createdAt: string;
}

export interface SettlementPayout {
  id: string;
  direction: PayoutDirection;
  sellerId: string | null;
  resellerId: string | null;
  amount: number;
  attemptNumber: number;
  status: PayoutAttemptStatus;
  referenceNote: string;
  previousAttemptId: string | null;
  idempotencyKey: string;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PayoutEvent {
  id: string;
  settlementPayoutId: string;
  direction: PayoutDirection;
  sellerId: string | null;
  resellerId: string | null;
  amount: number;
  eventStatus: PayoutAttemptStatus;
  actorId: string | null;
  note: string;
  reversalOfId: string | null;
  idempotencyKey: string;
  isDemo: boolean;
  createdAt: string;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  orderNumber: string;
  sellerId: string;
  buyerId: string;
  reason: string;
  status: ReturnStatus;
  decidedBy: string | null;
  decisionNote: string | null;
  restockedAt: string | null;
  commissionReversed: boolean;
  isDemo: boolean;
  createdAt: string;
}

export interface ModerationReport {
  id: string;
  reporterId: string;
  targetType: 'seller' | 'product' | 'review' | 'order';
  targetId: string;
  reason: string;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  resolutionNote?: string;
  isDemo: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  correlationId: string;
  eventType: string;
  actorId: string | null;
  actorRole: UserRole;
  entityType: string;
  entityId: string;
  shopSlug: string | null;
  action: string;
  status: 'success' | 'blocked' | 'failed';
  metadata?: Record<string, string | number | boolean>;
  isDemo: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  titleBn: string;
  titleEn: string;
  bodyBn: string;
  bodyEn: string;
  category: 'order' | 'payment' | 'stock' | 'shipping' | 'delivery' | 'review' | 'system';
  isRead: boolean;
  createdAt: string;
}

export interface KnowledgeEntry {
  id: string;
  sellerId: string;
  topic: string;
  questionBn: string;
  answerBn: string;
  answerEn: string;
  isApproved: boolean;
  isDemo: boolean;
  createdAt: string;
}

export interface AgentMemoryItem {
  id: string;
  ownerId: string;
  sellerId: string | null;
  agentScope: 'seller_assistant' | 'copy_subagent';
  memoryKey: string;
  memoryValue: string;
  approvedByOwner: boolean;
  createdAt: string;
}

export type AiAgentKind = 'seller_assistant' | 'shop_support' | 'copy_subagent';

export interface AiResponse {
  text: string;
  provider: 'groq' | 'openrouter' | 'gemini' | 'non-ai-fallback';
  model: string;
  isFallback: boolean;
  requiresSellerApproval: boolean;
  agent: AiAgentKind;
  extractedOrder?: {
    customerName: string;
    customerPhone: string;
    buyerDistrict: string;
    customerAddress: string;
    productHint: string;
    quantity: number;
    paymentMethod: PaymentMethod;
  };
}
