-- 0003_rpcs_and_ledgers.sql
-- Least-Privilege SECURITY DEFINER RPCs with Fixed search_path, Idempotency & Atomic Stock/Ledger Rules

-- 1. Place Single-Shop Order (Rejects mixed-seller items, locks stock, recalculates prices & fees)
CREATE OR REPLACE FUNCTION public.place_shop_order(
  p_seller_id uuid,
  p_items jsonb, -- [{"product_id": uuid, "quantity": int}]
  p_delivery_method public.delivery_method,
  p_buyer_district text,
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_payment_method public.payment_method,
  p_trx_id text DEFAULT NULL,
  p_referral_code text DEFAULT NULL,
  p_idempotency_key text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role public.user_role;
  v_seller public.sellers%ROWTYPE;
  v_settings public.platform_settings%ROWTYPE;
  v_existing_order public.orders%ROWTYPE;
  v_item jsonb;
  v_product public.products%ROWTYPE;
  v_qty integer;
  v_subtotal integer := 0;
  v_delivery_fee integer := 0;
  v_order_id uuid;
  v_order_number text;
  v_customer_id uuid;
  v_reseller_id uuid := NULL;
  v_reseller_rate numeric(5,4) := 0;
  v_payment_id uuid;
  v_pay_status public.payment_status := 'unpaid';
  v_pay_number text;
  v_idem text := COALESCE(NULLIF(trim(p_idempotency_key), ''), gen_random_uuid()::text);
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required to place an order.';
  END IF;

  SELECT role INTO v_role FROM public.profiles WHERE id = v_uid;
  IF v_role = 'seller' THEN
    RAISE EXCEPTION 'Seller sessions cannot shop as buyer.';
  END IF;

  -- Idempotency check
  SELECT * INTO v_existing_order FROM public.orders WHERE idempotency_key = v_idem;
  IF FOUND THEN
    RETURN jsonb_build_object('order_id', v_existing_order.id, 'order_number', v_existing_order.order_number, 'idempotent_replay', true);
  END IF;

  SELECT * INTO v_seller FROM public.sellers WHERE id = p_seller_id AND is_approved = true;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Approved shop not found.';
  END IF;

  SELECT * INTO v_settings FROM public.platform_settings WHERE id = 1;

  -- Validate referral if supplied (approved reseller for THIS seller, no self-referral)
  IF p_referral_code IS NOT NULL AND trim(p_referral_code) <> '' THEN
    SELECT id, commission_rate INTO v_reseller_id, v_reseller_rate
    FROM public.resellers
    WHERE referral_code = trim(p_referral_code)
      AND seller_id = p_seller_id
      AND is_approved = true
      AND profile_id <> v_uid;
  END IF;

  -- Validate delivery fee rules server-side
  IF p_delivery_method = 'pickup' THEN
    v_delivery_fee := v_settings.pickup_fee;
  ELSIF p_delivery_method = 'self_delivery' THEN
    IF lower(trim(p_buyer_district)) <> lower(trim(v_seller.district)) THEN
      RAISE EXCEPTION 'Self-delivery is only available within the seller district (%).', v_seller.district;
    END IF;
    v_delivery_fee := v_settings.same_district_fee;
  ELSE
    IF lower(trim(p_buyer_district)) = lower(trim(v_seller.district)) THEN
      v_delivery_fee := v_settings.same_district_fee;
    ELSE
      v_delivery_fee := v_settings.other_district_fee;
    END IF;
  END IF;

  -- Validate single-seller items & lock stock atomically
  IF jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart items for this shop cannot be empty.';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := (v_item->>'quantity')::integer;
    IF v_qty IS NULL OR v_qty <= 0 THEN
      RAISE EXCEPTION 'Invalid item quantity.';
    END IF;

    SELECT * INTO v_product
    FROM public.products
    WHERE id = (v_item->>'product_id')::uuid
    FOR UPDATE;

    IF NOT FOUND OR v_product.seller_id <> p_seller_id THEN
      RAISE EXCEPTION 'Mixed-seller or invalid product rejected. Each checkout must belong to one shop.';
    END IF;

    IF (v_product.stock - v_product.reserved_stock) < v_qty THEN
      RAISE EXCEPTION 'Insufficient available stock for %.', v_product.name_en;
    END IF;

    UPDATE public.products
    SET reserved_stock = reserved_stock + v_qty, updated_at = now()
    WHERE id = v_product.id;

    v_subtotal := v_subtotal + (v_product.price * v_qty);
  END LOOP;

  -- Upsert customer record for this shop
  INSERT INTO public.customers (seller_id, buyer_id, name, phone, district, address, total_orders, total_spent, is_demo)
  VALUES (p_seller_id, v_uid, trim(p_customer_name), trim(p_customer_phone), trim(p_buyer_district), trim(p_customer_address), 1, v_subtotal + v_delivery_fee, v_seller.is_demo)
  ON CONFLICT (seller_id, phone) DO UPDATE
  SET total_orders = public.customers.total_orders + 1,
      total_spent = public.customers.total_spent + EXCLUDED.total_spent,
      updated_at = now()
  RETURNING id INTO v_customer_id;

  v_order_number := 'KT-' || to_char(now(), 'YYMMDD') || '-' || upper(substring(gen_random_uuid()::text, 1, 6));

  INSERT INTO public.orders (
    order_number, seller_id, buyer_id, customer_id, reseller_id,
    status, source, customer_name, customer_phone, customer_address,
    buyer_district, seller_district_snapshot, delivery_method, delivery_rule_version,
    delivery_fee, item_subtotal, grand_total,
    platform_commission_rate_snapshot, reseller_commission_rate_snapshot,
    idempotency_key, is_demo
  ) VALUES (
    v_order_number, p_seller_id, v_uid, v_customer_id, v_reseller_id,
    'placed', 'storefront', trim(p_customer_name), trim(p_customer_phone), trim(p_customer_address),
    trim(p_buyer_district), v_seller.district, p_delivery_method, v_settings.delivery_rule_version,
    v_delivery_fee, v_subtotal, v_subtotal + v_delivery_fee,
    v_settings.platform_commission_rate, v_reseller_rate,
    v_idem, v_seller.is_demo
  ) RETURNING id INTO v_order_id;

  -- Insert order items
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := (v_item->>'quantity')::integer;
    SELECT * INTO v_product FROM public.products WHERE id = (v_item->>'product_id')::uuid;
    INSERT INTO public.order_items (order_id, product_id, product_name_en, product_name_bn, unit_price, quantity, line_total)
    VALUES (v_order_id, v_product.id, v_product.name_en, v_product.name_bn, v_product.price, v_qty, v_product.price * v_qty);
  END LOOP;

  -- Create delivery snapshot
  INSERT INTO public.deliveries (order_id, seller_id, method, seller_district, buyer_district, rule_version, fee)
  VALUES (v_order_id, p_seller_id, p_delivery_method, v_seller.district, trim(p_buyer_district), v_settings.delivery_rule_version, v_delivery_fee);

  -- Create payment & initial append-only payment_event
  v_pay_number := CASE
    WHEN p_payment_method = 'bkash_manual' THEN v_seller.bkash_number
    WHEN p_payment_method = 'nagad_manual' THEN v_seller.nagad_number
    ELSE NULL
  END;

  IF p_payment_method IN ('bkash_manual', 'nagad_manual') AND p_trx_id IS NOT NULL AND trim(p_trx_id) <> '' THEN
    v_pay_status := 'submitted';
  END IF;

  INSERT INTO public.payments (
    order_id, seller_id, method, derived_status, amount, trx_id,
    seller_payment_number_snapshot, is_demo
  ) VALUES (
    v_order_id, p_seller_id, p_payment_method, v_pay_status, v_subtotal + v_delivery_fee,
    NULLIF(trim(COALESCE(p_trx_id, '')), ''), v_pay_number, v_seller.is_demo
  ) RETURNING id INTO v_payment_id;

  INSERT INTO public.payment_events (payment_id, order_id, event_type, amount, trx_id, actor_id, actor_role, note, idempotency_key)
  VALUES (
    v_payment_id, v_order_id,
    CASE WHEN v_pay_status = 'submitted' THEN 'trx_submitted'::public.payment_event_type ELSE 'created'::public.payment_event_type END,
    v_subtotal + v_delivery_fee, NULLIF(trim(COALESCE(p_trx_id, '')), ''), v_uid, v_role,
    'Order placed via single-shop checkout', v_idem || ':pay'
  );

  INSERT INTO public.order_events (order_id, actor_id, actor_role, to_status, note)
  VALUES (v_order_id, v_uid, v_role, 'placed', 'Order created');

  INSERT INTO public.audit_logs (correlation_id, event_type, actor_id, actor_role, entity_type, entity_id, shop_slug, action, status, is_demo)
  VALUES (v_idem, 'order_placed', v_uid, v_role, 'order', v_order_id::text, v_seller.slug, 'place_shop_order', 'success', v_seller.is_demo);

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'grand_total', v_subtotal + v_delivery_fee,
    'delivery_fee', v_delivery_fee,
    'payment_status', v_pay_status
  );
END;
$$;

-- 2. Review Manual Payment (bKash/Nagad verification by seller owner)
CREATE OR REPLACE FUNCTION public.review_manual_payment(
  p_payment_id uuid,
  p_decision text, -- 'verify' | 'reject'
  p_note text DEFAULT '',
  p_idempotency_key text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_payment public.payments%ROWTYPE;
  v_seller public.sellers%ROWTYPE;
  v_next_status public.payment_status;
  v_event_type public.payment_event_type;
  v_idem text := COALESCE(NULLIF(trim(p_idempotency_key), ''), gen_random_uuid()::text);
BEGIN
  SELECT * INTO v_payment FROM public.payments WHERE id = p_payment_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Payment not found.'; END IF;

  SELECT * INTO v_seller FROM public.sellers WHERE id = v_payment.seller_id;
  IF v_seller.owner_id <> v_uid AND NOT public.is_verified_admin() THEN
    RAISE EXCEPTION 'Not authorized to review payment for this shop.';
  END IF;

  IF v_payment.derived_status <> 'submitted' THEN
    RAISE EXCEPTION 'Only submitted manual payments can be reviewed (current: %).', v_payment.derived_status;
  END IF;

  IF p_decision = 'verify' THEN
    v_next_status := 'verified';
    v_event_type := 'verified';
  ELSIF p_decision = 'reject' THEN
    v_next_status := 'rejected';
    v_event_type := 'rejected';
  ELSE
    RAISE EXCEPTION 'Invalid payment decision.';
  END IF;

  INSERT INTO public.payment_events (payment_id, order_id, event_type, amount, trx_id, actor_id, actor_role, note, idempotency_key)
  VALUES (v_payment.id, v_payment.order_id, v_event_type, v_payment.amount, v_payment.trx_id, v_uid, public.current_user_role(), p_note, v_idem);

  UPDATE public.payments SET derived_status = v_next_status, updated_at = now() WHERE id = v_payment.id;

  INSERT INTO public.audit_logs (correlation_id, event_type, actor_id, actor_role, entity_type, entity_id, shop_slug, action, status, is_demo)
  VALUES (v_idem, 'payment_review', v_uid, public.current_user_role(), 'payment', v_payment.id::text, v_seller.slug, p_decision, 'success', v_payment.is_demo);

  RETURN jsonb_build_object('payment_id', v_payment.id, 'derived_status', v_next_status);
END;
$$;

-- 3. Record COD Collection (unpaid -> cod_collected)
CREATE OR REPLACE FUNCTION public.record_cod_collection(
  p_payment_id uuid,
  p_note text DEFAULT '',
  p_idempotency_key text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_payment public.payments%ROWTYPE;
  v_seller public.sellers%ROWTYPE;
  v_idem text := COALESCE(NULLIF(trim(p_idempotency_key), ''), gen_random_uuid()::text);
BEGIN
  SELECT * INTO v_payment FROM public.payments WHERE id = p_payment_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Payment not found.'; END IF;
  IF v_payment.method <> 'cod' THEN RAISE EXCEPTION 'Only COD payments can record cash collection.'; END IF;
  IF v_payment.derived_status = 'cod_collected' THEN
    RETURN jsonb_build_object('payment_id', v_payment.id, 'derived_status', 'cod_collected', 'idempotent_replay', true);
  END IF;

  SELECT * INTO v_seller FROM public.sellers WHERE id = v_payment.seller_id;
  IF v_seller.owner_id <> v_uid AND NOT public.is_verified_admin() THEN
    RAISE EXCEPTION 'Unauthorized COD collection update.';
  END IF;

  INSERT INTO public.payment_events (payment_id, order_id, event_type, amount, actor_id, actor_role, note, idempotency_key)
  VALUES (v_payment.id, v_payment.order_id, 'cod_collected', v_payment.amount, v_uid, public.current_user_role(), p_note, v_idem);

  UPDATE public.payments SET derived_status = 'cod_collected', updated_at = now() WHERE id = v_payment.id;

  INSERT INTO public.audit_logs (correlation_id, event_type, actor_id, actor_role, entity_type, entity_id, shop_slug, action, status, is_demo)
  VALUES (v_idem, 'cod_collected', v_uid, public.current_user_role(), 'payment', v_payment.id::text, v_seller.slug, 'record_cod_collection', 'success', v_payment.is_demo);

  RETURN jsonb_build_object('payment_id', v_payment.id, 'derived_status', 'cod_collected');
END;
$$;

-- 4. One-tap Atomic Restock
CREATE OR REPLACE FUNCTION public.restock_product(p_product_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_product public.products%ROWTYPE;
  v_seller public.sellers%ROWTYPE;
BEGIN
  SELECT * INTO v_product FROM public.products WHERE id = p_product_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Product not found.'; END IF;

  SELECT * INTO v_seller FROM public.sellers WHERE id = v_product.seller_id;
  IF v_seller.owner_id <> auth.uid() AND NOT public.is_verified_admin() THEN
    RAISE EXCEPTION 'Unauthorized restock attempt.';
  END IF;

  UPDATE public.products
  SET stock = stock + v_product.restock_increment, updated_at = now()
  WHERE id = v_product.id
  RETURNING * INTO v_product;

  INSERT INTO public.audit_logs (correlation_id, event_type, actor_id, actor_role, entity_type, entity_id, shop_slug, action, status, is_demo)
  VALUES (gen_random_uuid()::text, 'inventory_restock', auth.uid(), public.current_user_role(), 'product', v_product.id::text, v_seller.slug, 'restock', 'success', v_product.is_demo);

  RETURN jsonb_build_object('product_id', v_product.id, 'stock', v_product.stock, 'reserved_stock', v_product.reserved_stock);
END;
$$;

-- Restrict EXECUTE strictly to authenticated users (never anon)
REVOKE ALL ON FUNCTION public.place_shop_order FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_shop_order TO authenticated;

REVOKE ALL ON FUNCTION public.review_manual_payment FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.review_manual_payment TO authenticated;

REVOKE ALL ON FUNCTION public.record_cod_collection FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_cod_collection TO authenticated;

REVOKE ALL ON FUNCTION public.restock_product FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.restock_product TO authenticated;
