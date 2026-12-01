-- 0004_seed_demo_data.sql
-- Reference seed template for isolated synthetic demo records (is_demo = true).
-- Production auth users (buyer1-5@kutiro.demo, seller1-10@kutiro.demo, reseller1@kutiro.demo, admin@kutiro.demo)
-- should be provisioned via Supabase Auth Admin API / Edge Function without embedding plaintext passwords in SQL or Git.

-- Ensure platform settings row exists
INSERT INTO public.platform_settings (
  id, platform_commission_rate, delivery_rule_version, same_district_fee, other_district_fee, pickup_fee
) VALUES (
  1, 0.0500, 'v1-demo-2026', 70, 120, 0
) ON CONFLICT (id) DO NOTHING;

-- Note: All 10 synthetic shops (Rina's Kitchen, Ayesha's Boutique, Nusrat's Craft, Fatima's Pickles,
-- Tanvir's Spice House, Rahim's Tailoring, Sajeda's Honey, Karim's Handmade Tech Accessories,
-- Jamal's Woodwork, Shilpi's Bakery), 40+ bilingual products, 15+ orders, and 20+ reviews are seeded
-- idempotently with is_demo = true via the demo provisioning script or isolated VITE_DEMO_MODE=true sandbox.
