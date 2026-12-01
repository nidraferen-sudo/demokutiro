import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Package,
  Search,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { StorefrontLayout } from '../components/StorefrontLayout';
import {
  BD_DISTRICTS,
  calculatePerShopDeliveryFee,
  DELIVERY_METHOD_LABELS,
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
import { DeliveryMethod, PaymentMethod } from '../types/kutiro';

export function CartPage() {
  const { lang, cart, products, sellers, updateCartQty, removeFromCart, currentUser } = useKutiro();

  const groupedBySeller = useMemo(() => {
    const map = new Map<string, { seller: (typeof sellers)[number]; items: { product: (typeof products)[number]; quantity: number }[]; subtotal: number }>();
    for (const item of cart) {
      const prod = products.find((p) => p.id === item.productId);
      const seller = sellers.find((s) => s.id === item.sellerId);
      if (!prod || !seller) continue;
      const existing = map.get(seller.id) ?? { seller, items: [], subtotal: 0 };
      existing.items.push({ product: prod, quantity: item.quantity });
      existing.subtotal += prod.price * item.quantity;
      map.set(seller.id, existing);
    }
    return Array.from(map.values());
  }, [cart, products, sellers]);

  return (
    <StorefrontLayout>
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-8 space-y-6">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
            {lang === 'bn' ? 'আপনার শপিং কার্ট (দোকানভিত্তিক বিভক্ত)' : 'Your Shopping Cart (Grouped by Shop)'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5C4033]">
            {lang === 'bn'
              ? 'প্রতিটি দোকানের চেকআউট, ডেলিভারি চার্জ ও পেমেন্ট নম্বর সম্পূর্ণ আলাদা। একটি দোকান চেকআউট করলে বাকি দোকানের পণ্য কার্টে সুরক্ষিত থাকবে।'
              : 'Each shop has independent checkout, delivery fees, and payment instructions. Completing one shop preserves all other shops in your cart.'}
          </p>
        </div>

        {currentUser?.role === 'seller' && (
          <div className="p-4 rounded-2xl bg-[#FDF0CD] border border-[#EFAE1A] text-sm text-[#7C4D03]">
            {lang === 'bn'
              ? 'আপনি বর্তমানে বিক্রেতা সেশনে আছেন। বিক্রেতা অ্যাকাউন্ট থেকে ক্রেতা হিসেবে চেকআউট করা যায় না — ক্রেতা হিসেবে লগইন করুন।'
              : 'You are signed in as a Seller. Seller sessions cannot shop as buyer — switch to a Buyer account to check out.'}
          </div>
        )}

        {groupedBySeller.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#DFC9A8] p-10 text-center space-y-4">
            <ShoppingBag className="w-10 h-10 text-[#8A2E1C] mx-auto opacity-60" />
            <p className="text-sm text-[#5C4033]">
              {lang === 'bn' ? 'আপনার কার্ট এখন খালি। পছন্দের ঘরোয়া পণ্য যোগ করুন।' : 'Your cart is empty. Browse handmade shops to add items.'}
            </p>
            <Link to="/search" className="inline-flex h-11 px-6 rounded-full bg-[#8A2E1C] text-white text-sm font-semibold items-center">
              {lang === 'bn' ? 'পণ্য দেখুন' : 'Explore Products'}
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {groupedBySeller.map((group) => (
              <div key={group.seller.id} className="bg-white rounded-3xl border border-[#DFC9A8] overflow-hidden">
                <div className="bg-[#FFF7E9] px-4 sm:px-6 py-3.5 border-b border-[#E8D7BE] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-[#8A2E1C]" />
                    <Link to={`/shop/${group.seller.slug}`} className="font-display font-bold text-base sm:text-lg text-[#3A2115] hover:text-[#8A2E1C]">
                      {lang === 'bn' ? group.seller.shopNameBn : group.seller.shopNameEn}
                    </Link>
                    <span className="text-xs text-[#6E5041]">· {districtLabel(group.seller.district, lang)}</span>
                  </div>
                  <span className="text-xs font-semibold text-[#1B5E4B]">
                    {lang === 'bn' ? 'আলাদা চেকআউট ও ডেলিভারি' : 'Independent Checkout'}
                  </span>
                </div>

                <div className="divide-y divide-[#F4E9D6]">
                  {group.items.map(({ product, quantity }) => (
                    <div key={product.id} className="p-4 sm:px-6 flex items-center gap-3 sm:gap-4">
                      <img
                        src={product.photos[0]}
                        alt={product.nameEn}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover bg-[#F6E9D2] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <Link to={`/product/${product.id}`} className="font-semibold text-sm sm:text-base text-[#3A2115] hover:text-[#8A2E1C] line-clamp-1">
                          {lang === 'bn' ? product.nameBn : product.nameEn}
                        </Link>
                        <div className="text-xs text-[#6E5041] tabular-nums mt-0.5">
                          {formatTaka(product.price, lang)} × {formatNumber(quantity, lang)} ={' '}
                          <strong className="text-[#8A2E1C]">{formatTaka(product.price * quantity, lang)}</strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center border border-[#DFC9A8] rounded-full bg-[#FFF7E9]">
                          <button type="button" onClick={() => updateCartQty(product.id, quantity - 1)} className="w-8 h-8 font-bold cursor-pointer">−</button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">{formatNumber(quantity, lang)}</span>
                          <button type="button" onClick={() => updateCartQty(product.id, quantity + 1)} className="w-8 h-8 font-bold cursor-pointer">+</button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="w-8 h-8 rounded-full hover:bg-[#FDECEC] text-[#991B1B] flex items-center justify-center cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-[#FAF8F5] px-4 sm:px-6 py-4 border-t border-[#E8D7BE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-sm tabular-nums">
                    <span className="text-[#6E5041]">{lang === 'bn' ? 'এই দোকানের পণ্য সাবটোটাল:' : 'Shop item subtotal:'}</span>{' '}
                    <strong className="text-lg text-[#8A2E1C]">{formatTaka(group.subtotal, lang)}</strong>
                    <span className="block text-[11px] text-[#6E5041]">
                      {lang === 'bn' ? 'ডেলিভারি ফি চেকআউটে জেলা অনুযায়ী হিসাব হবে' : 'Delivery fee calculated per district at checkout'}
                    </span>
                  </div>
                  <Link
                    to={`/checkout/${group.seller.slug}`}
                    className="h-11 px-6 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <span>{lang === 'bn' ? 'এই দোকানের চেকআউট করুন' : 'Checkout this shop'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}

export function CheckoutSelectorPage() {
  const { lang, cart, sellers, products } = useKutiro();

  const shopGroups = useMemo(() => {
    const ids = Array.from(new Set(cart.map((c) => c.sellerId)));
    return ids
      .map((id) => {
        const seller = sellers.find((s) => s.id === id);
        if (!seller) return null;
        const items = cart.filter((c) => c.sellerId === id);
        const subtotal = items.reduce((s, ci) => {
          const p = products.find((pr) => pr.id === ci.productId);
          return s + (p ? p.price * ci.quantity : 0);
        }, 0);
        return { seller, count: items.reduce((s, i) => s + i.quantity, 0), subtotal };
      })
      .filter(Boolean) as { seller: (typeof sellers)[number]; count: number; subtotal: number }[];
  }, [cart, sellers, products]);

  return (
    <StorefrontLayout>
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
            {lang === 'bn' ? 'চেকআউটের জন্য একটি দোকান নির্বাচন করুন' : 'Select One Shop to Check Out'}
          </h1>
          <p className="text-sm text-[#5C4033]">
            {lang === 'bn'
              ? 'নিরাপত্তা ও সঠিক ডেলিভারি হিসাবের জন্য একাধিক দোকান একসাথে সাবমিট করা যায় না।'
              : 'Multi-shop combined submission is disabled by design. Pick one shop below.'}
          </p>
        </div>

        {shopGroups.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#DFC9A8] p-8 text-center space-y-3">
            <p className="text-sm text-[#6E5041]">{lang === 'bn' ? 'কার্টে কোনো পণ্য নেই।' : 'No items in cart.'}</p>
            <Link to="/search" className="inline-flex h-10 px-5 rounded-full bg-[#8A2E1C] text-white text-sm font-semibold items-center">
              {lang === 'bn' ? 'পণ্য খুঁজুন' : 'Browse Products'}
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {shopGroups.map((g) => (
              <div key={g.seller.id} className="bg-white rounded-2xl border border-[#DFC9A8] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#3A2115]">
                    {lang === 'bn' ? g.seller.shopNameBn : g.seller.shopNameEn}
                  </h2>
                  <div className="text-xs text-[#6E5041] tabular-nums">
                    {districtLabel(g.seller.district, lang)} · {formatNumber(g.count, lang)} {lang === 'bn' ? 'টি আইটেম' : 'items'} · {formatTaka(g.subtotal, lang)}
                  </div>
                </div>
                <Link
                  to={`/checkout/${g.seller.slug}`}
                  className="h-10 px-5 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <span>{lang === 'bn' ? 'চেকআউট শুরু করুন' : 'Checkout this shop'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}

export function ShopCheckoutPage() {
  const { sellerSlug = '' } = useParams();
  const navigate = useNavigate();
  const { lang, sellers, products, cart, currentUser, placeShopOrder } = useKutiro();

  const seller = sellers.find((s) => s.slug === sellerSlug && s.isApproved);
  const shopCartItems = useMemo(() => {
    if (!seller) return [];
    return cart
      .filter((c) => c.sellerId === seller.id)
      .map((c) => ({ cart: c, product: products.find((p) => p.id === c.productId) }))
      .filter((x): x is { cart: (typeof cart)[number]; product: (typeof products)[number] } => Boolean(x.product));
  }, [cart, products, seller]);

  const otherShopCount = useMemo(() => {
    if (!seller) return 0;
    return new Set(cart.filter((c) => c.sellerId !== seller.id).map((c) => c.sellerId)).size;
  }, [cart, seller]);

  const [customerName, setCustomerName] = useState(currentUser?.fullName || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [buyerDistrict, setBuyerDistrict] = useState(currentUser?.district || 'Dhaka');
  const [customerAddress, setCustomerAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('courier');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash_manual');
  const [trxId, setTrxId] = useState('');
  const [referralCode, setReferralCode] = useState(() => {
    try {
      return sessionStorage.getItem(`kutiro_ref_${sellerSlug}`) || '';
    } catch {
      return '';
    }
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [idempotencyKey] = useState(() => `chk-${sellerSlug}-${Date.now()}`);

  if (!seller) {
    return (
      <StorefrontLayout>
        <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-display font-bold text-2xl">{lang === 'bn' ? 'দোকান পাওয়া যায়নি' : 'Shop not found'}</h1>
          <Link to="/cart" className="inline-flex h-10 px-5 rounded-full bg-[#8A2E1C] text-white text-sm font-semibold items-center">
            {lang === 'bn' ? 'কার্টে ফিরুন' : 'Back to Cart'}
          </Link>
        </div>
      </StorefrontLayout>
    );
  }

  // Buyer Auth Gate preserving exact /checkout/:sellerSlug return path
  if (!currentUser) {
    return (
      <StorefrontLayout>
        <div className="max-w-xl mx-auto px-4 py-12">
          <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 text-center space-y-4">
            <h1 className="font-display font-bold text-2xl text-[#3A2115]">
              {lang === 'bn' ? 'চেকআউট করতে ক্রেতা হিসেবে লগইন করুন' : 'Sign in as Buyer to Complete Checkout'}
            </h1>
            <p className="text-sm text-[#5C4033]">
              {lang === 'bn'
                ? `${seller.shopNameBn}-এর আপনার নির্বাচিত পণ্য ও পরিমাণ সংরক্ষিত আছে। লগইন করার পর সরাসরি এই চেকআউটেই ফিরে আসবেন।`
                : `Your selected items for ${seller.shopNameEn} are preserved. After signing in you will return directly to this shop checkout.`}
            </p>
            <Link
              to={`/login?returnTo=${encodeURIComponent(`/checkout/${seller.slug}`)}`}
              className="inline-flex h-11 px-6 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white text-sm font-semibold items-center gap-2"
            >
              <span>{lang === 'bn' ? 'ক্রেতা লগইন করুন' : 'Sign in as Buyer'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </StorefrontLayout>
    );
  }

  if (currentUser.role === 'seller') {
    return (
      <StorefrontLayout>
        <div className="max-w-xl mx-auto px-4 py-12">
          <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-[#8A2E1C] mx-auto" />
            <h1 className="font-display font-bold text-xl">
              {lang === 'bn' ? 'বিক্রেতা সেশন থেকে কেনাকাটা নিষিদ্ধ' : 'Seller Sessions Cannot Shop as Buyer'}
            </h1>
            <p className="text-sm text-[#5C4033]">
              {lang === 'bn'
                ? 'ক্রেতা অ্যাকাউন্টে পরিবর্তন করে এই দোকানের চেকআউট সম্পন্ন করুন।'
                : 'Switch to a Buyer account to place orders from shops.'}
            </p>
            <Link
              to={`/login?returnTo=${encodeURIComponent(`/checkout/${seller.slug}`)}`}
              className="inline-flex h-11 px-6 rounded-full bg-[#8A2E1C] text-white text-sm font-semibold items-center"
            >
              {lang === 'bn' ? 'ক্রেতা অ্যাকাউন্টে যান' : 'Switch to Buyer'}
            </Link>
          </div>
        </div>
      </StorefrontLayout>
    );
  }

  const itemSubtotal = shopCartItems.reduce((sum, x) => sum + x.product.price * x.cart.quantity, 0);
  const deliveryCalc = calculatePerShopDeliveryFee(deliveryMethod, seller.district, buyerDistrict);
  const grandTotal = itemSubtotal + deliveryCalc.fee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setError(lang === 'bn' ? 'নাম, ফোন ও পূর্ণ ঠিকানা দিন।' : 'Enter full name, phone, and delivery address.');
      return;
    }
    if (!deliveryCalc.eligible) {
      setError(lang === 'bn' ? deliveryCalc.reasonBn || 'Invalid delivery' : deliveryCalc.reasonEn || 'Invalid delivery');
      return;
    }
    setSubmitting(true);
    const res = await placeShopOrder({
      sellerId: seller.id,
      items: shopCartItems.map((x) => ({ productId: x.product.id, quantity: x.cart.quantity })),
      deliveryMethod,
      buyerDistrict,
      customerName,
      customerPhone,
      customerAddress,
      paymentMethod,
      trxId: paymentMethod === 'cod' ? undefined : trxId,
      referralCode: referralCode.trim() || undefined,
      idempotencyKey,
    });
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.error || 'Checkout failed. Cart preserved.');
      return;
    }
    navigate(`/orders/${res.data.id}?placed=1`, { replace: true });
  };

  return (
    <StorefrontLayout>
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-[#8A2E1C]">
              {lang === 'bn' ? 'একক দোকান চেকআউট (Single-Shop Checkout)' : 'Independent Single-Shop Checkout'}
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
              {lang === 'bn' ? seller.shopNameBn : seller.shopNameEn}
            </h1>
          </div>
          {otherShopCount > 0 && (
            <div className="text-xs text-[#1B5E4B] bg-[#E5F3EE] px-3 py-1.5 rounded-full font-medium">
              {lang === 'bn'
                ? `কার্টে আরও ${formatNumber(otherShopCount, lang)}টি দোকানের পণ্য অক্ষত থাকবে`
                : `${otherShopCount} other shop(s) in your cart will remain untouched`}
            </div>
          )}
        </div>

        {shopCartItems.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#DFC9A8] p-8 text-center space-y-4">
            <p className="text-sm text-[#6E5041]">
              {lang === 'bn' ? 'এই দোকানের কোনো পণ্য আপনার কার্টে নেই।' : 'No items from this shop in your cart.'}
            </p>
            <Link to={`/shop/${seller.slug}`} className="inline-flex h-10 px-5 rounded-full bg-[#8A2E1C] text-white text-sm font-semibold items-center">
              {lang === 'bn' ? 'দোকানে ফিরুন' : 'Visit Shop'}
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Delivery & Payment Details */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#DFC9A8] p-5 sm:p-6 space-y-5">
              {error && (
                <div className="p-3.5 rounded-xl bg-[#FDECEC] border border-[#991B1B]/20 text-sm text-[#991B1B]">
                  {error}
                </div>
              )}

              <div className="space-y-3">
                <h2 className="font-display font-bold text-lg text-[#3A2115]">
                  {lang === 'bn' ? '১. ক্রেতার ঠিকানা ও জেলা' : '1. Delivery Address & District'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'নাম' : 'Full Name'} *</label>
                    <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-[#DFC9A8] text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'মোবাইল নম্বর' : 'Phone Number'} *</label>
                    <input required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-[#DFC9A8] text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'ডেলিভারি জেলা' : 'Delivery District'}</label>
                    <select value={buyerDistrict} onChange={(e) => setBuyerDistrict(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-[#DFC9A8] bg-white text-sm">
                      {BD_DISTRICTS.map((d) => (
                        <option key={d} value={d}>{districtLabel(d, lang)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'রেফারেল কোড (ঐচ্ছিক)' : 'Reseller Referral Code (Optional)'}</label>
                    <input value={referralCode} onChange={(e) => setReferralCode(e.target.value)} placeholder="MIM-RINA-01" className="w-full h-11 px-3.5 rounded-xl border border-[#DFC9A8] text-sm font-mono" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'বিস্তারিত ঠিকানা' : 'Full Address'} *</label>
                  <input required value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} placeholder={lang === 'bn' ? 'বাসা, রোড, এলাকা...' : 'House, Road, Area...'} className="w-full h-11 px-3.5 rounded-xl border border-[#DFC9A8] text-sm" />
                </div>
              </div>

              {/* Delivery Method */}
              <div className="space-y-2.5 pt-3 border-t border-[#F0E3CE]">
                <h2 className="font-display font-bold text-lg text-[#3A2115] flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#8A2E1C]" />
                  <span>{lang === 'bn' ? '২. ডেলিভারি পদ্ধতি (ডেমো রেট)' : '2. Delivery Method (Demo Rates)'}</span>
                </h2>
                <p className="text-xs text-[#6E5041]">
                  {lang === 'bn'
                    ? `বিক্রেতার জেলা: ${districtLabel(seller.district, 'bn')} · পিকআপ ৳০ · একই জেলা ৳৭০ · অন্য জেলা কুরিয়ার ৳১২০ (কুরিয়ার লাইভ ট্যারিফ নয়)`
                    : `Shop district: ${seller.district} · Pickup ৳0 · Same district ৳70 · Other district courier ৳120 (Demo rates, not live courier tariffs)`}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(['pickup', 'self_delivery', 'courier'] as DeliveryMethod[]).map((m) => {
                    const c = calculatePerShopDeliveryFee(m, seller.district, buyerDistrict);
                    const active = deliveryMethod === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDeliveryMethod(m)}
                        className={`text-left p-3 rounded-2xl border transition-colors cursor-pointer ${
                          active ? 'border-[#8A2E1C] bg-[#FFF7E9]' : 'border-[#E8D7BE] bg-white hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <div className="text-xs font-bold text-[#3A2115]">{DELIVERY_METHOD_LABELS[m][lang]}</div>
                        <div className="text-sm font-bold text-[#8A2E1C] tabular-nums mt-1">
                          {c.eligible ? formatTaka(c.fee, lang) : lang === 'bn' ? 'প্রযোজ্য নয়' : 'Unavailable'}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {!deliveryCalc.eligible && (
                  <p className="text-xs text-[#991B1B] font-medium">
                    {lang === 'bn' ? deliveryCalc.reasonBn : deliveryCalc.reasonEn}
                  </p>
                )}
              </div>

              {/* Manual Payment Method */}
              <div className="space-y-3 pt-3 border-t border-[#F0E3CE]">
                <h2 className="font-display font-bold text-lg text-[#3A2115]">
                  {lang === 'bn' ? '৩. পেমেন্ট পদ্ধতি (ম্যানুয়াল / COD)' : '3. Payment Method (Manual / COD)'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(['bkash_manual', 'nagad_manual', 'cod'] as PaymentMethod[]).map((pm) => (
                    <button
                      key={pm}
                      type="button"
                      onClick={() => setPaymentMethod(pm)}
                      className={`text-left p-3 rounded-2xl border text-xs font-bold cursor-pointer ${
                        paymentMethod === pm ? 'border-[#8A2E1C] bg-[#FFF7E9] text-[#8A2E1C]' : 'border-[#E8D7BE] bg-white text-[#3A2115]'
                      }`}
                    >
                      {PAYMENT_METHOD_LABELS[pm][lang]}
                    </button>
                  ))}
                </div>

                {paymentMethod !== 'cod' ? (
                  <div className="p-4 rounded-2xl bg-[#FFF7E9] border border-[#DFC9A8] space-y-2.5">
                    <div className="text-xs text-[#5C4033]">
                      {lang === 'bn'
                        ? `এই দোকানের ${paymentMethod === 'bkash_manual' ? 'বিকাশ' : 'নগদ'} নম্বরে (শুধুমাত্র এই অর্ডারের ক্রেতার জন্য দৃশ্যমান) ${formatTaka(grandTotal, 'bn')} পাঠিয়ে TrxID দিন (বা অর্ডারের পরও জমা দিতে পারবেন):`
                        : `Send ${formatTaka(grandTotal, 'en')} externally to this shop's ${paymentMethod === 'bkash_manual' ? 'bKash' : 'Nagad'} number (visible only to this buyer) and enter TrxID:`}
                    </div>
                    <div className="font-mono font-bold text-base text-[#8A2E1C]">
                      {paymentMethod === 'bkash_manual' ? seller.bkashNumber : seller.nagadNumber}
                    </div>
                    <input
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder={lang === 'bn' ? 'TrxID লিখুন (উদাহরণ: DEMO9A7B2C)' : 'Enter TrxID (e.g. DEMO9A7B2C)'}
                      className="w-full h-10 px-3.5 rounded-xl border border-[#DFC9A8] bg-white text-sm font-mono"
                    />
                    <p className="text-[11px] text-[#6E5041]">
                      {lang === 'bn'
                        ? 'স্বচ্ছতা: কোনো স্বয়ংক্রিয় ব্যাংক/গেটওয়ে সংযোগ নেই। বিক্রেতা TrxID যাচাই করলে পেমেন্ট ভেরিফায়েড হবে।'
                        : 'Manual verification only — no payment gateway. Seller verifies your TrxID into the append-only payment ledger.'}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-[#6E5041]">
                    {lang === 'bn'
                      ? 'ক্যাশ অন ডেলিভারি (COD): পণ্য হাতে পেয়ে পরিশোধ করবেন। অনুমোদিত ক্যাশ সংগ্রহ রেকর্ড না হওয়া পর্যন্ত পেমেন্ট অপরিশোধিত থাকবে।'
                      : 'Cash on Delivery (COD): Remains unpaid until authorized cash collection is recorded by the shop.'}
                  </p>
                )}
              </div>
            </div>

            {/* Right: Ticket Order Summary */}
            <div className="lg:col-span-5 ticket-card rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg text-[#3A2115]">
                  {lang === 'bn' ? 'অর্ডার টিকেট সারাংশ' : 'Shop Order Ticket'}
                </h2>
                <span className="text-xs font-mono text-[#8A2E1C]">{seller.slug}</span>
              </div>

              <div className="space-y-2.5 text-sm">
                {shopCartItems.map(({ product, cart: ci }) => (
                  <div key={product.id} className="flex items-start justify-between gap-2">
                    <span className="text-[#4B362A]">
                      {lang === 'bn' ? product.nameBn : product.nameEn} × {formatNumber(ci.quantity, lang)}
                    </span>
                    <span className="font-semibold tabular-nums shrink-0">
                      {formatTaka(product.price * ci.quantity, lang)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="ticket-divider pt-3 space-y-2 text-sm tabular-nums">
                <div className="flex justify-between text-[#5C4033]">
                  <span>{lang === 'bn' ? 'পণ্য সাবটোটাল' : 'Item Subtotal'}</span>
                  <span>{formatTaka(itemSubtotal, lang)}</span>
                </div>
                <div className="flex justify-between text-[#5C4033]">
                  <span>{lang === 'bn' ? 'ডেলিভারি ফি (১ বার)' : 'Per-Shop Delivery Fee'}</span>
                  <span>{formatTaka(deliveryCalc.fee, lang)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg text-[#8A2E1C] pt-2 border-t border-[#F0E3CE]">
                  <span>{lang === 'bn' ? 'সর্বমোট' : 'Grand Total'}</span>
                  <span>{formatTaka(grandTotal, lang)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || !deliveryCalc.eligible}
                className="w-full h-12 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? lang === 'bn'
                    ? 'অর্ডার প্রক্রিয়াকরণ হচ্ছে...'
                    : 'Placing Shop Order...'
                  : lang === 'bn'
                    ? `${seller.shopNameBn}-এ অর্ডার নিশ্চিত করুন`
                    : `Confirm Order for ${seller.shopNameEn}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </StorefrontLayout>
  );
}

export function OrderDetailPage() {
  const { orderId = '' } = useParams();
  const { lang, orders, sellers, payments, deliveries, currentUser, submitManualTrxId, requestReturn, guestTrackOrder } = useKutiro();

  const [trxInput, setTrxInput] = useState('');
  const [returnReason, setReturnReason] = useState('');
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Guest tracking state
  const [trackOrderNum, setTrackOrderNum] = useState(orderId !== 'track' && orderId.startsWith('KT-') ? orderId : 'KT-261125-A101');
  const [trackPhone, setTrackPhone] = useState('01711000101');
  const [trackResult, setTrackResult] = useState<ReturnType<typeof guestTrackOrder> | null>(null);

  const order = orders.find((o) => o.id === orderId || o.orderNumber.toLowerCase() === orderId.toLowerCase());
  const seller = order ? sellers.find((s) => s.id === order.sellerId) : undefined;
  const payment = order ? payments.find((p) => p.orderId === order.id) : undefined;
  const delivery = order ? deliveries.find((d) => d.orderId === order.id) : undefined;

  const canViewFullOrder = Boolean(
    order &&
      currentUser &&
      (currentUser.role === 'admin' ||
        order.buyerId === currentUser.id ||
        seller?.ownerId === currentUser.id),
  );

  const handleGuestTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackResult(guestTrackOrder(trackOrderNum, trackPhone));
  };

  if (!canViewFullOrder || !order || !seller) {
    return (
      <StorefrontLayout>
        <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
          <div className="bg-white rounded-3xl border border-[#DFC9A8] p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#8A2E1C] flex items-center gap-1.5">
                <Package className="w-4 h-4" />
                <span>{lang === 'bn' ? 'সুরক্ষিত গেস্ট অর্ডার ট্র্যাকিং' : 'Verified Guest Order Tracking'}</span>
              </div>
              <h1 className="font-display font-bold text-2xl text-[#3A2115]">
                {lang === 'bn' ? 'অর্ডার নম্বর ও মোবাইল দিয়ে অবস্থা দেখুন' : 'Track Your Order with Order Number & Phone'}
              </h1>
              <p className="text-xs sm:text-sm text-[#6E5041]">
                {lang === 'bn'
                  ? 'সার্ভার-সাইড অর্ডার নম্বর ও ফোন নম্বর মিলিয়ে শুধুমাত্র ন্যূনতম স্ট্যাটাস দেখানো হয় (কোনো ব্যক্তিগত ঠিকানা বা ফোন নম্বর ফিরিয়ে দেওয়া হয় না)।'
                  : 'Verifies order number + phone server-side with rate-limiting and returns minimal non-PII status data only.'}
              </p>
            </div>

            <form onSubmit={handleGuestTrack} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'অর্ডার নম্বর' : 'Order Number'}</label>
                  <input value={trackOrderNum} onChange={(e) => setTrackOrderNum(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-[#DFC9A8] font-mono text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{lang === 'bn' ? 'মোবাইল নম্বর' : 'Phone Number'}</label>
                  <input value={trackPhone} onChange={(e) => setTrackPhone(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-[#DFC9A8] font-mono text-sm" />
                </div>
              </div>
              <button type="submit" className="h-11 px-6 rounded-full bg-[#8A2E1C] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
                <Search className="w-4 h-4" />
                <span>{lang === 'bn' ? 'অর্ডার যাচাই করুন' : 'Track Order'}</span>
              </button>
            </form>

            {trackResult && (
              trackResult.ok && trackResult.data ? (
                <div className="ticket-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#8A2E1C]">{trackResult.data.orderNumber}</span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusToneClasses(ORDER_STATUS_LABELS[trackResult.data.status].tone)}`}>
                      {ORDER_STATUS_LABELS[trackResult.data.status][lang]}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-[#5C4033]">
                    <div><strong>{lang === 'bn' ? 'দোকান:' : 'Shop:'}</strong> {lang === 'bn' ? trackResult.data.shopNameBn : trackResult.data.shopNameEn}</div>
                    <div><strong>{lang === 'bn' ? 'জেলা:' : 'District:'}</strong> {districtLabel(trackResult.data.district, lang)}</div>
                    <div><strong>{lang === 'bn' ? 'মোট বিল:' : 'Total:'}</strong> {formatTaka(trackResult.data.grandTotal, lang)}</div>
                    <div><strong>{lang === 'bn' ? 'পেমেন্ট:' : 'Payment:'}</strong> {PAYMENT_STATUS_LABELS[trackResult.data.paymentStatus][lang]}</div>
                    {trackResult.data.trackingCode && (
                      <div className="col-span-2"><strong>{lang === 'bn' ? 'ট্র্যাকিং কোড:' : 'Tracking Code:'}</strong> <span className="font-mono">{trackResult.data.trackingCode}</span></div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#FDECEC] text-sm text-[#991B1B]">{trackResult.error}</div>
              )
            )}
          </div>
        </div>
      </StorefrontLayout>
    );
  }

  const orderStatusInfo = ORDER_STATUS_LABELS[order.status];
  const payStatusInfo = payment ? PAYMENT_STATUS_LABELS[payment.derivedStatus] : null;

  return (
    <StorefrontLayout>
      <div className="max-w-3xl mx-auto px-3 sm:px-6 py-8 space-y-6">
        <div className="ticket-card rounded-3xl p-5 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs text-[#6E5041]">{lang === 'bn' ? 'অর্ডার টিকেট' : 'Order Ticket'}</div>
              <h1 className="font-mono font-bold text-xl sm:text-2xl text-[#8A2E1C]">{order.orderNumber}</h1>
              <div className="text-xs text-[#6E5041] mt-0.5">
                {lang === 'bn' ? seller.shopNameBn : seller.shopNameEn} · {formatDateShort(order.createdAt, lang)}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusToneClasses(orderStatusInfo.tone)}`}>
                {orderStatusInfo[lang]}
              </span>
              {payStatusInfo && (
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusToneClasses(payStatusInfo.tone)}`}>
                  {payStatusInfo[lang]}
                </span>
              )}
            </div>
          </div>

          <div className="ticket-divider pt-4 space-y-2 text-sm">
            {order.items.map((it) => (
              <div key={it.id} className="flex justify-between gap-2">
                <span>{lang === 'bn' ? it.productNameBn : it.productNameEn} × {formatNumber(it.quantity, lang)}</span>
                <span className="font-semibold tabular-nums">{formatTaka(it.lineTotal, lang)}</span>
              </div>
            ))}
            <div className="pt-2 border-t border-[#F4E9D6] flex justify-between text-xs text-[#6E5041]">
              <span>{DELIVERY_METHOD_LABELS[order.deliveryMethod][lang]} ({districtLabel(order.sellerDistrictSnapshot, lang)} → {districtLabel(order.buyerDistrict, lang)})</span>
              <span className="tabular-nums">{formatTaka(order.deliveryFee, lang)}</span>
            </div>
            <div className="flex justify-between font-bold text-base text-[#8A2E1C] tabular-nums">
              <span>{lang === 'bn' ? 'সর্বমোট' : 'Grand Total'}</span>
              <span>{formatTaka(order.grandTotal, lang)}</span>
            </div>
          </div>

          {delivery?.trackingCode && (
            <div className="p-3 rounded-xl bg-[#EBF3FE] text-xs text-[#1D4ED8] font-medium">
              {lang === 'bn' ? 'কুরিয়ার ট্র্যাকিং কোড:' : 'Tracking Code:'} <span className="font-mono font-bold">{delivery.trackingCode}</span>
            </div>
          )}

          {/* Buyer TrxID submission if manual payment unpaid/rejected */}
          {payment && payment.method !== 'cod' && (payment.derivedStatus === 'unpaid' || payment.derivedStatus === 'rejected') && currentUser?.id === order.buyerId && (
            <div className="p-4 rounded-2xl bg-[#FFF7E9] border border-[#DFC9A8] space-y-2.5">
              <div className="text-xs font-semibold text-[#3A2115]">
                {lang === 'bn' ? `বিক্রেতার ${payment.method === 'bkash_manual' ? 'বিকাশ' : 'নগদ'} নম্বরে পেমেন্ট করে TrxID জমা দিন:` : 'Submit Manual Payment TrxID:'}
              </div>
              <div className="font-mono text-sm font-bold text-[#8A2E1C]">{payment.sellerPaymentNumberSnapshot}</div>
              <div className="flex gap-2">
                <input
                  value={trxInput}
                  onChange={(e) => setTrxInput(e.target.value)}
                  placeholder="TrxID"
                  className="flex-1 h-10 px-3 rounded-xl border border-[#DFC9A8] bg-white font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    const r = submitManualTrxId(order.id, trxInput);
                    setActionMsg(r.ok ? (lang === 'bn' ? 'TrxID জমা হয়েছে!' : 'TrxID submitted!') : r.error || 'Error');
                  }}
                  className="h-10 px-4 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer"
                >
                  {lang === 'bn' ? 'জমা দিন' : 'Submit'}
                </button>
              </div>
            </div>
          )}

          {/* Post-delivery return request */}
          {order.status === 'delivered' && currentUser?.id === order.buyerId && (
            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8D7BE] space-y-2">
              <div className="text-xs font-semibold">{lang === 'bn' ? 'পণ্যে সমস্যা? রিটার্ন অনুরোধ করুন' : 'Issue with item? Request Return'}</div>
              <div className="flex gap-2">
                <input
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder={lang === 'bn' ? 'রিটার্নের কারণ লিখুন...' : 'Reason for return...'}
                  className="flex-1 h-10 px-3 rounded-xl border border-[#DFC9A8] bg-white text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    const r = requestReturn(order.id, returnReason);
                    setActionMsg(r.ok ? (lang === 'bn' ? 'রিটার্ন অনুরোধ পাঠানো হয়েছে।' : 'Return requested.') : r.error || 'Error');
                  }}
                  className="h-10 px-4 rounded-full border border-[#8A2E1C] text-[#8A2E1C] text-xs font-semibold cursor-pointer"
                >
                  {lang === 'bn' ? 'রিটার্ন অনুরোধ' : 'Request Return'}
                </button>
              </div>
            </div>
          )}

          {actionMsg && (
            <div className="text-xs font-semibold text-[#1B5E4B] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {actionMsg}
            </div>
          )}

          <div className="ticket-divider pt-4 space-y-2">
            <h2 className="text-xs font-bold text-[#6E5041]">{lang === 'bn' ? 'অর্ডার টাইমলাইন' : 'Order Timeline'}</h2>
            {order.events.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between text-xs text-[#4B362A]">
                <span>{ORDER_STATUS_LABELS[ev.toStatus][lang]} — {ev.note}</span>
                <span className="text-[#8E7363]">{formatDateShort(ev.createdAt, lang)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
