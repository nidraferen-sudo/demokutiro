-- 0002_rls_and_views.sql
-- Row Level Security on EVERY base table, Allow-Listed Anonymous Views & Storage Policies

-- Helper functions with fixed search_path
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_verified_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.current_seller_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT id FROM public.sellers WHERE owner_id = auth.uid();
$$;

-- Enable RLS on ALL base tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reseller_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketing_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settlement_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payout_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_memory ENABLE ROW LEVEL SECURITY;

-- Profiles: own profile read/update (never role or is_demo escalation), admin full read
CREATE POLICY profiles_select_own_or_admin ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_verified_admin());

CREATE POLICY profiles_update_own_safe ON public.profiles
  FOR UPDATE USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND is_demo = (SELECT p.is_demo FROM public.profiles p WHERE p.id = auth.uid())
  );

-- Platform settings: readable by authenticated, mutable by verified admin only
CREATE POLICY settings_select_auth ON public.platform_settings
  FOR SELECT USING (true);

CREATE POLICY settings_admin_update ON public.platform_settings
  FOR UPDATE USING (public.is_verified_admin())
  WITH CHECK (public.is_verified_admin());

-- Sellers: owner manages own shop, admin manages all; public reads use allow-listed view
CREATE POLICY sellers_owner_select ON public.sellers
  FOR SELECT USING (owner_id = auth.uid() OR public.is_verified_admin());

CREATE POLICY sellers_owner_update ON public.sellers
  FOR UPDATE USING (owner_id = auth.uid() OR public.is_verified_admin())
  WITH CHECK (
    public.is_verified_admin()
    OR (
      owner_id = auth.uid()
      AND is_approved = (SELECT s.is_approved FROM public.sellers s WHERE s.id = sellers.id)
      AND is_demo = (SELECT s.is_demo FROM public.sellers s WHERE s.id = sellers.id)
    )
  );

-- Products: seller manages own shop, admin moderates, authenticated buyers read approved published
CREATE POLICY products_select_scoped ON public.products
  FOR SELECT USING (
    (is_published = true AND is_approved = true)
    OR seller_id = public.current_seller_id()
    OR public.is_verified_admin()
  );

CREATE POLICY products_seller_write ON public.products
  FOR ALL USING (seller_id = public.current_seller_id() OR public.is_verified_admin())
  WITH CHECK (seller_id = public.current_seller_id() OR public.is_verified_admin());

-- Customers: strictly seller-own or admin
CREATE POLICY customers_seller_admin ON public.customers
  FOR ALL USING (seller_id = public.current_seller_id() OR public.is_verified_admin())
  WITH CHECK (seller_id = public.current_seller_id() OR public.is_verified_admin());

-- Orders: buyer own, seller own shop, reseller attributed only, admin all
CREATE POLICY orders_select_scoped ON public.orders
  FOR SELECT USING (
    buyer_id = auth.uid()
    OR seller_id = public.current_seller_id()
    OR reseller_id IN (SELECT id FROM public.resellers WHERE profile_id = auth.uid() AND is_approved = true)
    OR public.is_verified_admin()
  );

CREATE POLICY order_items_select_scoped ON public.order_items
  FOR SELECT USING (
    order_id IN (SELECT id FROM public.orders)
  );

CREATE POLICY order_events_select_scoped ON public.order_events
  FOR SELECT USING (
    order_id IN (SELECT id FROM public.orders)
  );

-- Payments & payment_events: never direct client status writes (handled via RPCs)
CREATE POLICY payments_select_scoped ON public.payments
  FOR SELECT USING (
    seller_id = public.current_seller_id()
    OR order_id IN (SELECT id FROM public.orders WHERE buyer_id = auth.uid())
    OR public.is_verified_admin()
  );

CREATE POLICY payment_events_select_scoped ON public.payment_events
  FOR SELECT USING (
    order_id IN (SELECT id FROM public.orders WHERE buyer_id = auth.uid() OR seller_id = public.current_seller_id())
    OR public.is_verified_admin()
  );

CREATE POLICY deliveries_select_scoped ON public.deliveries
  FOR SELECT USING (
    seller_id = public.current_seller_id()
    OR order_id IN (SELECT id FROM public.orders WHERE buyer_id = auth.uid())
    OR public.is_verified_admin()
  );

-- Reviews: approved readable, buyer inserts own delivered order review, seller replies on own shop
CREATE POLICY reviews_select_approved ON public.reviews
  FOR SELECT USING (is_approved = true OR buyer_id = auth.uid() OR seller_id = public.current_seller_id() OR public.is_verified_admin());

CREATE POLICY reviews_buyer_insert ON public.reviews
  FOR INSERT WITH CHECK (buyer_id = auth.uid() AND public.current_user_role() = 'buyer');

-- Conversations & Messages: participants only
CREATE POLICY conversations_participant ON public.conversations
  FOR ALL USING (
    buyer_id = auth.uid()
    OR seller_id = public.current_seller_id()
    OR public.is_verified_admin()
  );

CREATE POLICY messages_participant ON public.messages
  FOR ALL USING (
    conversation_id IN (SELECT id FROM public.conversations)
  );

-- Marketing, Live, Knowledge, Agent Memory
CREATE POLICY marketing_seller_only ON public.marketing_content
  FOR ALL USING (seller_id = public.current_seller_id() OR public.is_verified_admin())
  WITH CHECK (seller_id = public.current_seller_id() OR public.is_verified_admin());

CREATE POLICY live_sessions_select ON public.live_sessions
  FOR SELECT USING (true);

CREATE POLICY live_sessions_seller_write ON public.live_sessions
  FOR ALL USING (seller_id = public.current_seller_id() OR public.is_verified_admin())
  WITH CHECK (seller_id = public.current_seller_id() OR public.is_verified_admin());

CREATE POLICY knowledge_select_approved ON public.knowledge_entries
  FOR SELECT USING (is_approved = true OR seller_id = public.current_seller_id() OR public.is_verified_admin());

CREATE POLICY knowledge_seller_write ON public.knowledge_entries
  FOR ALL USING (seller_id = public.current_seller_id() OR public.is_verified_admin())
  WITH CHECK (seller_id = public.current_seller_id() OR public.is_verified_admin());

CREATE POLICY agent_memory_owner_only ON public.agent_memory
  FOR ALL USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- Resellers & Invites
CREATE POLICY invites_seller_admin ON public.reseller_invites
  FOR ALL USING (seller_id = public.current_seller_id() OR public.is_verified_admin())
  WITH CHECK (seller_id = public.current_seller_id() OR public.is_verified_admin());

CREATE POLICY resellers_scoped ON public.resellers
  FOR SELECT USING (
    profile_id = auth.uid()
    OR seller_id = public.current_seller_id()
    OR public.is_verified_admin()
  );

-- Ledgers: Seller sees settlements, Reseller sees payouts/own commissions, Admin sees both
CREATE POLICY commissions_scoped ON public.commission_entries
  FOR SELECT USING (
    (entry_kind = 'platform_commission' AND seller_id = public.current_seller_id())
    OR (entry_kind = 'reseller_commission' AND reseller_id IN (SELECT id FROM public.resellers WHERE profile_id = auth.uid()))
    OR (entry_kind = 'reseller_commission' AND seller_id = public.current_seller_id())
    OR public.is_verified_admin()
  );

CREATE POLICY settlement_payouts_scoped ON public.settlement_payouts
  FOR SELECT USING (
    (direction = 'seller_to_platform' AND seller_id = public.current_seller_id())
    OR (direction = 'platform_to_reseller' AND reseller_id IN (SELECT id FROM public.resellers WHERE profile_id = auth.uid()))
    OR public.is_verified_admin()
  );

CREATE POLICY payout_events_scoped ON public.payout_events
  FOR SELECT USING (
    (direction = 'seller_to_platform' AND seller_id = public.current_seller_id())
    OR (direction = 'platform_to_reseller' AND reseller_id IN (SELECT id FROM public.resellers WHERE profile_id = auth.uid()))
    OR public.is_verified_admin()
  );

-- Reports, Returns, Notifications, Audit Logs
CREATE POLICY reports_scoped ON public.reports
  FOR SELECT USING (reporter_id = auth.uid() OR public.is_verified_admin());

CREATE POLICY reports_insert_auth ON public.reports
  FOR INSERT WITH CHECK (reporter_id = auth.uid());

CREATE POLICY returns_scoped ON public.returns
  FOR SELECT USING (
    buyer_id = auth.uid()
    OR seller_id = public.current_seller_id()
    OR public.is_verified_admin()
  );

CREATE POLICY notifications_own ON public.notifications
  FOR ALL USING (recipient_id = auth.uid())
  WITH CHECK (recipient_id = auth.uid());

-- Full audit logs strictly verified admin only; public reads use redacted view
CREATE POLICY audit_logs_admin_only ON public.audit_logs
  FOR SELECT USING (public.is_verified_admin());

-- ==========================================================
-- ALLOW-LISTED ANONYMOUS PUBLIC VIEWS (No private contacts/payment numbers/PII)
-- ==========================================================

CREATE OR REPLACE VIEW public.public_sellers_view AS
SELECT
  id, slug, shop_name_en, shop_name_bn, tagline_en, tagline_bn,
  story_en, story_bn, category, district, cover_image_url,
  facebook_page_url, is_approved, is_demo, created_at
FROM public.sellers
WHERE is_approved = true;

CREATE OR REPLACE VIEW public.public_products_view AS
SELECT
  p.id, p.seller_id, s.slug AS seller_slug, s.shop_name_en, s.shop_name_bn, s.district,
  p.name_en, p.name_bn, p.description_en, p.description_bn, p.category,
  p.price, p.compare_at_price,
  GREATEST(p.stock - p.reserved_stock, 0) AS available_stock,
  p.photos, p.tags, p.is_flash_sale, p.is_demo, p.created_at
FROM public.products p
JOIN public.sellers s ON s.id = p.seller_id
WHERE p.is_published = true AND p.is_approved = true AND s.is_approved = true;

CREATE OR REPLACE VIEW public.public_reviews_view AS
SELECT
  r.id, r.product_id, r.seller_id, r.rating, r.comment_bn, r.comment_en,
  r.seller_reply, r.is_demo, r.created_at
FROM public.reviews r
WHERE r.is_approved = true;

-- Public redacted audit view: ONLY event_type, actor_role, shop_slug, status, created_at
CREATE OR REPLACE VIEW public.public_audit_summary_view AS
SELECT
  id, event_type, actor_role, shop_slug, status, is_demo, created_at
FROM public.audit_logs
ORDER BY created_at DESC
LIMIT 100;

GRANT SELECT ON public.public_sellers_view TO anon, authenticated;
GRANT SELECT ON public.public_products_view TO anon, authenticated;
GRANT SELECT ON public.public_reviews_view TO anon, authenticated;
GRANT SELECT ON public.public_audit_summary_view TO anon, authenticated;

-- Storage bucket & policies (Owner-only JPEG/PNG/WebP up to 5MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-media',
  'product-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY storage_product_media_public_read ON storage.objects
  FOR SELECT USING (bucket_id = 'product-media');

CREATE POLICY storage_product_media_owner_upload ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'product-media'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY storage_product_media_owner_delete ON storage.objects
  FOR DELETE USING (
    bucket_id = 'product-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
