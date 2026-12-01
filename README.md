# Kutiro (কুটিরো) — Bangla-First AI Social-Commerce Platform

Kutiro (কুটিরো) is a Bangla-first AI social-commerce platform built for Bangladeshi-origin Facebook and home-based sellers (women-focused, open to all), inspired by বাংলার **কুটির শিল্প**. It complements Facebook Pages, WhatsApp chats, and Facebook Live with shareable shop/product links, per-shop independent checkout, manual bKash/Nagad/COD verification ledgers, reseller attribution, and three role-scoped AI agents.

> **Honest Scope Disclosure:** Kutiro complements Facebook and WhatsApp via shareable links, chat-paste order extraction, and Facebook Live companion pages. It does **not** claim official Meta Graph API ingestion, live video hosting, bank/payment gateway integration, or live courier tariff APIs. All delivery rates and demo transactions are labelled synthetic/demo until configured against your Supabase project.

---

## Architecture & Stack

- **Frontend:** Static React 19 + TypeScript + Vite 8 + Tailwind CSS v4 SPA deployed on **Vercel** (`dist/` output, `vercel.json` SPA rewrites).
- **Backend (ONLY backend):** **Supabase** — PostgreSQL, Supabase Auth, Row Level Security (RLS), Storage (`product-media`, owner-only JPEG/PNG/WebP ≤ 5MB), Realtime, and Deno Edge Functions.
- **No Node/Express Server:** There is no `server.ts`, no `app.listen`, no Firebase, and no Vercel API routes.
- **AI Router Edge Function (`supabase/functions/ai-router`):** Invoked via `supabase.functions.invoke('ai-router')` with provider fallback chain `Groq → OpenRouter → Direct Gemini`, max 1 retry per provider, skipping unconfigured providers, and a labelled deterministic **Non-AI Fallback** when no keys are configured.

---

## Environment Variables

### Vercel / Frontend (ONLY these three variables)
Copy `.env.example` to `.env.local` for local development (never commit `.env*` files):

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_DEMO_MODE=true
```

### Supabase Edge Function Secrets (NEVER in Vercel or browser)
Set AI provider keys strictly in Supabase Edge Function secrets:

```bash
supabase secrets set GROQ_API_KEY=...
supabase secrets set OPENROUTER_API_KEY=...
supabase secrets set GEMINI_API_KEY=...
```

---

## Local Development & Verification

```bash
npm ci
npm run typecheck
npm run build
npm run dev
```

---

## Supabase Deployment Commands

```bash
supabase login
supabase link --project-ref <YOUR_PROJECT_REF>
supabase db push

# Set AI provider secrets (at least one optional; non-AI fallback activates if none)
supabase secrets set GROQ_API_KEY=<key> OPENROUTER_API_KEY=<key> GEMINI_API_KEY=<key>

# Deploy Edge Functions
supabase functions deploy ai-router
supabase functions deploy place-shop-order
supabase functions deploy review-manual-payment
supabase functions deploy record-cod-collection
supabase functions deploy guest-track
```

---

## Vercel Deployment Settings

- **Framework Preset:** Vite
- **Root Directory:** `/`
- **Install Command:** `npm ci`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Configured via `vercel.json` (`/(.*)` → `/index.html`)

---

## Demo Mode vs Production Mode

- **`VITE_DEMO_MODE=true` (Default Sandbox):** Runs an isolated synthetic dataset (10 Bangla/English shops, 40+ products, 16+ orders, 22+ reviews, 5 buyers, 10 sellers, 1 reseller, 1 admin) clearly labelled **"DEMO · SYNTHETIC DATA"**. Local demo data is never auto-imported into production Supabase.
- **`VITE_DEMO_MODE=false` (Production):** Reads and writes exclusively through Supabase Auth, RLS, RPCs, and Edge Functions. Switch to `false` only after applying all migrations, provisioning Auth users, deploying Edge Functions + secrets, and verifying role/checkout tests, then rebuild and redeploy.

---

## Key Routes

- **Storefront:** `/`, `/sellers`, `/shop/:sellerSlug`, `/product/:productId`, `/search`, `/cart`, `/checkout`, `/checkout/:sellerSlug`, `/orders/:orderId`, `/live/:sessionId`
- **Auth:** `/login` (exact 3-card Buyer/Seller/Admin chooser + subtle Reseller access link), `/register`, `/reseller/login`, `/invite/:token`
- **12 Public Deliverables:** `/app`, `/demo-user`, `/demo-admin`, `/admin`, `/data`, `/security`, `/architecture`, `/presentation`, `/pitchdeck`, `/audit`, `/prompt`, `/documentation`
- **Buyer Workspace:** `/account/orders`, `/account/messages`, `/account/reviews`, `/account/settings`
- **Seller Workspace:** `/seller/dashboard`, `/seller/products`, `/seller/orders`, `/seller/customers`, `/seller/inbox`, `/seller/inventory`, `/seller/live`, `/seller/resellers`, `/seller/payments`, `/seller/knowledge`, `/seller/commissions`, `/seller/analytics`, `/seller/marketing`, `/seller/settings`
- **Reseller Workspace:** `/reseller/dashboard`

---

## Disclosed Limitations

1. Deployment to live Vercel/Supabase instances is not claimed until you run the commands above against your own credentials.
2. Social commerce helpers (Facebook Live companion, WhatsApp/Messenger chat-paste extractor) are manual/assisted workflows and do not scrape or integrate private Meta APIs.
3. Delivery fees (৳0 pickup, ৳70 same district, ৳120 inter-district) are demo platform rates, not live Steadfast/Pathao/RedX courier tariffs...
4. Payments (bKash/Nagad/COD) are manual verification ledgers with no live banking or MFS gateway settlement.
