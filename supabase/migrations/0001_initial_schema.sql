-- 0001_initial_schema.sql
-- Kutiro (কুটিরো) Core Relational Schema, Enums, Constraints, Indexes & Ledger Foundations

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Strict domain enums
CREATE TYPE public.user_role AS ENUM ('buyer', 'seller', 'reseller', 'admin');

CREATE TYPE public.shop_category AS ENUM (
  'food', 'pickles_spices', 'jamdani_clothing', 'crafts',
  'tailoring', 'honey_farm', 'bakery', 'home_accessories'
);

CREATE TYPE public.order_status AS ENUM (
  'placed', 'confirmed', 'processing', 'shipped',
  'delivered', 'cancelled', 'return_requested', 'returned'
);

CREATE TYPE public.order_source AS ENUM (
  'storefront', 'facebook_chat', 'whatsapp', 'facebook_live', 'manual'
);

CREATE TYPE public.delivery_method AS ENUM ('pickup', 'self_delivery', 'courier');

CREATE TYPE public.payment_method AS ENUM ('bkash_manual', 'nagad_manual', 'cod');

CREATE TYPE public.payment_status AS ENUM (
  'unpaid', 'submitted', 'verified', 'rejected', 'cod_collected', 'refunded'
);

CREATE TYPE public.payment_event_type AS ENUM (
  'created', 'trx_submitted', 'verified', 'rejected',
  'cod_collected', 'reversal', 'refund_recorded'
);

CREATE TYPE public.reseller_commission_status AS ENUM (
  'pending', 'earned', 'partially_paid', 'paid', 'partially_reversed', 'reversed'
);

CREATE TYPE public.platform_commission_status AS ENUM (
  'pending', 'earned', 'partially_settled', 'settled', 'partially_reversed', 'reversed'
);

CREATE TYPE public.payout_direction AS ENUM ('seller_to_platform', 'platform_to_reseller');

CREATE TYPE public.payout_attempt_status AS ENUM (
  'pending', 'processing', 'completed', 'failed', 'cancelled'
);

CREATE TYPE public.return_status AS ENUM ('requested', 'approved', 'rejected', 'restocked');

-- 1. Profiles (server-authoritative role + is_demo isolation)
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.user_role NOT NULL DEFAULT 'buyer',
  full_name text NOT NULL,
  full_name_bn text,
  email text NOT NULL UNIQUE,
  phone text,
  district text NOT NULL DEFAULT 'Dhaka',
  is_demo boolean NOT NULL DEFAULT false,
  is_anonymized boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Platform Settings (single-row config governed by admin)
CREATE TABLE public.platform_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  platform_commission_rate numeric(5,4) NOT NULL DEFAULT 0.0500 CHECK (platform_commission_rate >= 0 AND platform_commission_rate <= 0.30),
  delivery_rule_version text NOT NULL DEFAULT 'v1-demo-2026',
  same_district_fee integer NOT NULL DEFAULT 70 CHECK (same_district_fee >= 0),
  other_district_fee integer NOT NULL DEFAULT 120 CHECK (other_district_fee >= 0),
  pickup_fee integer NOT NULL DEFAULT 0 CHECK (pickup_fee >= 0),
  updated_by uuid REFERENCES public.profiles(id),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.platform_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 3. Sellers
CREATE TABLE public.sellers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  shop_name_en text NOT NULL,
  shop_name_bn text NOT NULL,
  tagline_en text NOT NULL DEFAULT '',
  tagline_bn text NOT NULL DEFAULT '',
  story_en text NOT NULL DEFAULT '',
  story_bn text NOT NULL DEFAULT '',
  category public.shop_category NOT NULL,
  district text NOT NULL,
  address_line text NOT NULL DEFAULT '',
  phone text NOT NULL,
  bkash_number text,
  nagad_number text,
  facebook_page_url text,
  whatsapp_number text,
  cover_image_url text,
  is_approved boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  onboarding_step integer NOT NULL DEFAULT 1 CHECK (onboarding_step BETWEEN 1 AND 4),
  default_reseller_rate numeric(5,4) NOT NULL DEFAULT 0.0800 CHECK (default_reseller_rate >= 0 AND default_reseller_rate <= 0.40),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_sellers_slug ON public.sellers(slug);
CREATE INDEX idx_sellers_approved_demo ON public.sellers(is_approved, is_demo);

-- 4. Products
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
  name_en text NOT NULL,
  name_bn text NOT NULL,
  description_en text NOT NULL DEFAULT '',
  description_bn text NOT NULL DEFAULT '',
  category public.shop_category NOT NULL,
  price integer NOT NULL CHECK (price > 0),
  compare_at_price integer CHECK (compare_at_price IS NULL OR compare_at_price >= price),
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  reserved_stock integer NOT NULL DEFAULT 0 CHECK (reserved_stock >= 0 AND reserved_stock <= stock),
  low_stock_threshold integer NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
  restock_increment integer NOT NULL DEFAULT 5 CHECK (restock_increment > 0),
  photos text[] NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}',
  is_published boolean NOT NULL DEFAULT true,
  is_approved boolean NOT NULL DEFAULT true,
  is_flash_sale boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_seller ON public.products(seller_id);
CREATE INDEX idx_products_category ON public.products(category);
CREATE INDEX idx_products_published_demo ON public.products(is_published, is_approved, is_demo);

-- 5. Customers (per-seller CRM, auto-created from orders)
CREATE TABLE public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
  buyer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  name text NOT NULL,
  phone text NOT NULL,
  district text NOT NULL,
  address text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  total_orders integer NOT NULL DEFAULT 0 CHECK (total_orders >= 0),
  total_spent integer NOT NULL DEFAULT 0 CHECK (total_spent >= 0),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (seller_id, phone)
);

CREATE INDEX idx_customers_seller ON public.customers(seller_id);

-- 6. Resellers & One-Time Expiring Invites
CREATE TABLE public.reseller_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE,
  commission_rate numeric(5,4) NOT NULL DEFAULT 0.0800 CHECK (commission_rate >= 0 AND commission_rate <= 0.40),
  expires_at timestamptz NOT NULL,
  used_by uuid REFERENCES public.profiles(id),
  used_at timestamptz,
  is_revoked boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.resellers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
  invite_id uuid REFERENCES public.reseller_invites(id),
  referral_code text NOT NULL UNIQUE,
  commission_rate numeric(5,4) NOT NULL DEFAULT 0.0800 CHECK (commission_rate >= 0 AND commission_rate <= 0.40),
  is_approved boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (profile_id, seller_id)
);

-- 7. Orders, Items, Events (Strictly single-seller per order)
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  seller_id uuid NOT NULL REFERENCES public.sellers(id),
  buyer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  reseller_id uuid REFERENCES public.resellers(id) ON DELETE SET NULL,
  status public.order_status NOT NULL DEFAULT 'placed',
  source public.order_source NOT NULL DEFAULT 'storefront',
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_address text NOT NULL,
  buyer_district text NOT NULL,
  seller_district_snapshot text NOT NULL,
  delivery_method public.delivery_method NOT NULL,
  delivery_rule_version text NOT NULL DEFAULT 'v1-demo-2026',
  delivery_fee integer NOT NULL CHECK (delivery_fee >= 0),
  item_subtotal integer NOT NULL CHECK (item_subtotal > 0),
  grand_total integer NOT NULL CHECK (grand_total = item_subtotal + delivery_fee),
  platform_commission_rate_snapshot numeric(5,4) NOT NULL DEFAULT 0.0500,
  reseller_commission_rate_snapshot numeric(5,4) NOT NULL DEFAULT 0.0000,
  idempotency_key text NOT NULL UNIQUE,
  stock_deducted boolean NOT NULL DEFAULT false,
  stock_released boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_seller ON public.orders(seller_id, created_at DESC);
CREATE INDEX idx_orders_buyer ON public.orders(buyer_id, created_at DESC);
CREATE INDEX idx_orders_reseller ON public.orders(reseller_id);

CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id),
  product_name_en text NOT NULL,
  product_name_bn text NOT NULL,
  unit_price integer NOT NULL CHECK (unit_price > 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total integer NOT NULL CHECK (line_total = unit_price * quantity),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.order_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES public.profiles(id),
  actor_role public.user_role,
  from_status public.order_status,
  to_status public.order_status NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Payments & Append-Only Payment Events
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES public.sellers(id),
  method public.payment_method NOT NULL,
  derived_status public.payment_status NOT NULL DEFAULT 'unpaid',
  amount integer NOT NULL CHECK (amount > 0),
  trx_id text,
  sender_phone text,
  seller_payment_number_snapshot text,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_payments_unique_trx_per_seller
  ON public.payments (seller_id, lower(trx_id))
  WHERE trx_id IS NOT NULL AND trx_id <> '';

CREATE TABLE public.payment_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES public.payments(id) ON DELETE CASCADE,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  event_type public.payment_event_type NOT NULL,
  amount integer NOT NULL CHECK (amount >= 0),
  trx_id text,
  actor_id uuid REFERENCES public.profiles(id),
  actor_role public.user_role,
  note text,
  idempotency_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 9. Deliveries
CREATE TABLE public.deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES public.sellers(id),
  method public.delivery_method NOT NULL,
  seller_district text NOT NULL,
  buyer_district text NOT NULL,
  rule_version text NOT NULL DEFAULT 'v1-demo-2026',
  fee integer NOT NULL CHECK (fee >= 0),
  courier_name text,
  tracking_code text,
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 10. Reviews (post-delivery)
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
  buyer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment_bn text,
  comment_en text,
  seller_reply text,
  is_approved boolean NOT NULL DEFAULT true,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 11. Conversations & Messages
CREATE TABLE public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
  buyer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  unread_for_seller integer NOT NULL DEFAULT 0,
  unread_for_buyer integer NOT NULL DEFAULT 0,
  is_demo boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (seller_id, buyer_id)
);

CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.profiles(id),
  sender_role public.user_role NOT NULL,
  body text NOT NULL,
  ai_assisted boolean NOT NULL DEFAULT false,
  seller_approved boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 12. Marketing Content (Copy sub-agent outputs requiring seller approval)
CREATE TABLE public.marketing_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  channel text NOT NULL CHECK (channel IN ('facebook_post', 'whatsapp_draft', 'story_caption', 'product_description')),
  language text NOT NULL CHECK (language IN ('bn', 'en', 'bilingual')),
  draft_text text NOT NULL,
  is_approved boolean NOT NULL DEFAULT false,
  approved_by uuid REFERENCES public.profiles(id),
  approved_at timestamptz,
  provider_label text NOT NULL DEFAULT 'non-ai-template',
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 13. Live Sessions (Facebook Live Companion — no hosted streaming)
CREATE TABLE public.live_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
  title_bn text NOT NULL,
  title_en text NOT NULL,
  facebook_live_url text,
  scheduled_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'ended')),
  pinned_product_ids uuid[] NOT NULL DEFAULT '{}',
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 14. Append-Only Commission Ledger & Settlement/Payout Ledger
CREATE TABLE public.commission_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id),
  seller_id uuid NOT NULL REFERENCES public.sellers(id),
  reseller_id uuid REFERENCES public.resellers(id),
  entry_kind text NOT NULL CHECK (entry_kind IN ('platform_commission', 'reseller_commission')),
  amount integer NOT NULL, -- positive for accrual, negative for linked reversal
  rate_snapshot numeric(5,4) NOT NULL,
  base_item_subtotal integer NOT NULL,
  platform_status public.platform_commission_status,
  reseller_status public.reseller_commission_status,
  reversal_of_id uuid REFERENCES public.commission_entries(id),
  idempotency_key text NOT NULL UNIQUE,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.settlement_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  direction public.payout_direction NOT NULL,
  seller_id uuid REFERENCES public.sellers(id),
  reseller_id uuid REFERENCES public.resellers(id),
  amount integer NOT NULL CHECK (amount > 0),
  attempt_number integer NOT NULL DEFAULT 1 CHECK (attempt_number >= 1),
  status public.payout_attempt_status NOT NULL DEFAULT 'pending',
  reference_note text,
  previous_attempt_id uuid REFERENCES public.settlement_payouts(id),
  idempotency_key text NOT NULL UNIQUE,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.payout_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  settlement_payout_id uuid NOT NULL REFERENCES public.settlement_payouts(id) ON DELETE CASCADE,
  direction public.payout_direction NOT NULL,
  seller_id uuid REFERENCES public.sellers(id),
  reseller_id uuid REFERENCES public.resellers(id),
  amount integer NOT NULL, -- positive for movement, negative for linked reversal
  event_status public.payout_attempt_status NOT NULL,
  actor_id uuid REFERENCES public.profiles(id),
  note text,
  reversal_of_id uuid REFERENCES public.payout_events(id),
  idempotency_key text NOT NULL UNIQUE,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 15. Reports & Returns
CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES public.profiles(id),
  target_type text NOT NULL CHECK (target_type IN ('seller', 'product', 'review', 'order')),
  target_id uuid NOT NULL,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewing', 'resolved', 'dismissed')),
  resolution_note text,
  resolved_by uuid REFERENCES public.profiles(id),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.returns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id),
  seller_id uuid NOT NULL REFERENCES public.sellers(id),
  buyer_id uuid NOT NULL REFERENCES public.profiles(id),
  reason text NOT NULL,
  status public.return_status NOT NULL DEFAULT 'requested',
  decided_by uuid REFERENCES public.profiles(id),
  decision_note text,
  restocked_at timestamptz,
  commission_reversed boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 16. Audit Logs (Append-only) & Notifications
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  correlation_id text NOT NULL,
  event_type text NOT NULL,
  actor_id uuid REFERENCES public.profiles(id),
  actor_role public.user_role NOT NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  shop_slug text,
  action text NOT NULL,
  status text NOT NULL DEFAULT 'success',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title_bn text NOT NULL,
  title_en text NOT NULL,
  body_bn text NOT NULL,
  body_en text NOT NULL,
  category text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 17. Scoped AI Knowledge Base & Owner-Isolated Agent Memory
CREATE TABLE public.knowledge_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
  topic text NOT NULL,
  question_bn text NOT NULL,
  answer_bn text NOT NULL,
  answer_en text NOT NULL DEFAULT '',
  is_approved boolean NOT NULL DEFAULT true,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.agent_memory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_id uuid REFERENCES public.sellers(id) ON DELETE CASCADE,
  agent_scope text NOT NULL CHECK (agent_scope IN ('seller_assistant', 'copy_subagent')),
  memory_key text NOT NULL,
  memory_value text NOT NULL,
  approved_by_owner boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, agent_scope, memory_key)
);

-- Append-only enforcement triggers on ledger tables
CREATE OR REPLACE FUNCTION public.prevent_ledger_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RAISE EXCEPTION 'Ledger tables are append-only; use linked reversal entries instead of UPDATE/DELETE.';
END;
$$;

CREATE TRIGGER trg_payment_events_immutable
  BEFORE UPDATE OR DELETE ON public.payment_events
  FOR EACH ROW EXECUTE FUNCTION public.prevent_ledger_mutation();

CREATE TRIGGER trg_commission_entries_immutable
  BEFORE UPDATE OR DELETE ON public.commission_entries
  FOR EACH ROW EXECUTE FUNCTION public.prevent_ledger_mutation();

CREATE TRIGGER trg_payout_events_immutable
  BEFORE UPDATE OR DELETE ON public.payout_events
  FOR EACH ROW EXECUTE FUNCTION public.prevent_ledger_mutation();

CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_ledger_mutation();
