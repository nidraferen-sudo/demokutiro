import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Check,
  ExternalLink,
  MapPin,
  MessageSquare,
  Radio,
  Search,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { ProductCard } from '../components/ProductCard';
import { ShareButtonRow } from '../components/ShareButtonRow';
import { ShopSupportWidget } from '../components/ShopSupportWidget';
import {
  BD_DISTRICTS,
  CATEGORY_LABELS,
  districtLabel,
  formatDateShort,
  formatNumber,
  formatTaka,
} from '../lib/i18n';
import { useKutiro } from '../lib/store';
import { ShopCategory } from '../types/kutiro';

export function SellersPage() {
  const { lang, sellers, products } = useKutiro();
  const [district, setDistrict] = useState<string>('all');
  const [category, setCategory] = useState<ShopCategory | 'all'>('all');

  const filtered = useMemo(() => {
    const approved = sellers.filter((s) => s.isApproved);
    const ordered = [...approved.filter((s) => !s.isDemo), ...approved.filter((s) => s.isDemo)];
    return ordered.filter(
      (s) => (district === 'all' || s.district === district) && (category === 'all' || s.category === category),
    );
  }, [sellers, district, category]);

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
              {lang === 'bn' ? 'সকল উদ্যোক্তা ও কুটির দোকান' : 'All Artisan & Home Shops'}
            </h1>
            <p className="text-sm text-[#6E5041] mt-1">
              {lang === 'bn'
                ? 'প্রতিটি দোকানের নিজস্ব শেয়ারেবল লিংক, জেলাভিত্তিক ডেলিভারি ও আলাদা চেকআউট রয়েছে।'
                : 'Every shop has its own shareable link, district-based delivery rate, and independent checkout.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ShopCategory | 'all')}
              className="h-10 px-3.5 rounded-full bg-white border border-[#DFC9A8] text-xs font-semibold"
            >
              <option value="all">{lang === 'bn' ? 'সকল ক্যাটাগরি' : 'All Categories'}</option>
              {(Object.keys(CATEGORY_LABELS) as ShopCategory[]).map((c) => (
                <option key={c} value={c}>{CATEGORY_LABELS[c][lang]}</option>
              ))}
            </select>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="h-10 px-3.5 rounded-full bg-white border border-[#DFC9A8] text-xs font-semibold"
            >
              <option value="all">{lang === 'bn' ? 'সকল জেলা' : 'All Districts'}</option>
              {BD_DISTRICTS.map((d) => (
                <option key={d} value={d}>{districtLabel(d, lang)}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((s) => {
            const count = products.filter((p) => p.sellerId === s.id && p.isPublished).length;
            return (
              <div key={s.id} className="bg-white rounded-2xl border border-[#E8D7BE] overflow-hidden flex flex-col justify-between">
                <div>
                  <Link to={`/shop/${s.slug}`} className="block aspect-[16/9] bg-[#F6E9D2] overflow-hidden">
                    <img src={s.coverImageUrl} alt={s.shopNameEn} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </Link>
                  <div className="p-4 space-y-2">
                    <div className="text-xs text-[#6E5041] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8A2E1C]" />
                      <span>{districtLabel(s.district, lang)}</span>
                      <span>·</span>
                      <span>{CATEGORY_LABELS[s.category][lang]}</span>
                      {s.isDemo && <span className="text-[#8A2E1C] font-semibold">· নমুনা / Demo</span>}
                    </div>
                    <Link to={`/shop/${s.slug}`} className="block font-display font-bold text-xl text-[#3A2115] hover:text-[#8A2E1C]">
                      {lang === 'bn' ? s.shopNameBn : s.shopNameEn}
                    </Link>
                    <p className="text-xs sm:text-sm text-[#5C4033]">{lang === 'bn' ? s.taglineBn : s.taglineEn}</p>
                  </div>
                </div>
                <div className="px-4 pb-4 pt-2 border-t border-[#F4E9D6] flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#1B5E4B] tabular-nums">
                    {formatNumber(count, lang)} {lang === 'bn' ? 'টি পণ্য' : 'products'}
                  </span>
                  <Link
                    to={`/shop/${s.slug}`}
                    className="h-9 px-4 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white text-xs font-semibold inline-flex items-center"
                  >
                    {lang === 'bn' ? 'দোকানে যান' : 'Visit Shop'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function ShopPage() {
  const { sellerSlug } = useParams();
  const [searchParams] = useSearchParams();
  const refCode = searchParams.get('ref');
  const { lang, sellers, products, reviews, currentUser, sendMessage } = useKutiro();
  const [msgText, setMsgText] = useState('');
  const [msgSent, setMsgSent] = useState(false);

  const seller = sellers.find((s) => s.slug === sellerSlug && s.isApproved);
  if (!seller) {
    return (
      <StorefrontLayout>
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-display font-bold text-2xl">{lang === 'bn' ? 'দোকান পাওয়া যায়নি' : 'Shop not found'}</h1>
          <Link to="/sellers" className="inline-flex h-10 px-5 rounded-full bg-[#8A2E1C] text-white text-sm font-semibold items-center">
            {lang === 'bn' ? 'সকল দোকান দেখুন' : 'Browse All Shops'}
          </Link>
        </div>
      </StorefrontLayout>
    );
  }

  // Persist referral code for this shop in sessionStorage so checkout picks it up safely
  if (refCode && typeof window !== 'undefined') {
    try {
      sessionStorage.setItem(`kutiro_ref_${seller.slug}`, refCode);
    } catch {
      // ignore
    }
  }

  const shopProducts = products.filter((p) => p.sellerId === seller.id && p.isPublished && p.isApproved);
  const shopReviews = reviews.filter((r) => r.sellerId === seller.id && r.isApproved);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !msgText.trim()) return;
    const res = sendMessage(seller.id, currentUser.id, msgText);
    if (res.ok) {
      setMsgText('');
      setMsgSent(true);
      setTimeout(() => setMsgSent(false), 2500);
    }
  };

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Shop Header */}
        <div className="bg-white rounded-3xl border border-[#DFC9A8] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto bg-[#F6E9D2]">
            <img src={seller.coverImageUrl} alt={seller.shopNameEn} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          </div>
          <div className="lg:col-span-7 p-5 sm:p-8 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs text-[#6E5041] flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#8A2E1C]" /> {districtLabel(seller.district, lang)}</span>
                <span>·</span>
                <span>{CATEGORY_LABELS[seller.category][lang]}</span>
                {seller.isDemo && <span className="text-[#8A2E1C] font-semibold">· নমুনা দোকান / Demo Shop</span>}
              </div>
              <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#3A2115]">
                {lang === 'bn' ? seller.shopNameBn : seller.shopNameEn}
              </h1>
              <p className="text-sm text-[#5C4033] leading-relaxed">
                {lang === 'bn' ? seller.storyBn || seller.taglineBn : seller.storyEn || seller.taglineEn}
              </p>
              <div className="text-xs text-[#1B5E4B] flex items-center gap-1.5 pt-1">
                <Truck className="w-4 h-4 shrink-0" />
                <span>
                  {lang === 'bn'
                    ? `ডেলিভারি (ডেমো রেট): পিকআপ ৳০ · ${districtLabel(seller.district, 'bn')} ৳৭০ · অন্য জেলা ৳১২০`
                    : `Delivery (demo rates): Pickup ৳0 · ${seller.district} ৳70 · Other districts ৳120`}
                </span>
              </div>
              {refCode && (
                <div className="text-xs font-mono text-[#8A2E1C]">
                  {lang === 'bn' ? `রিসেলার রেফারেল কোড যুক্ত হয়েছে: ${refCode}` : `Reseller attribution code attached: ${refCode}`}
                </div>
              )}
            </div>
            <ShareButtonRow path={`/shop/${seller.slug}`} titleBn={seller.shopNameBn} />
          </div>
        </div>

        {/* Shop Products */}
        <section className="space-y-4">
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#3A2115]">
            {lang === 'bn' ? `দোকানের পণ্যসমূহ (${formatNumber(shopProducts.length, lang)})` : `Shop Catalog (${shopProducts.length})`}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {shopProducts.map((p) => (
              <ProductCard key={p.id} product={p} seller={seller} />
            ))}
          </div>
        </section>

        {/* Scoped Shop Support AI + Direct Seller Inbox + Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-5">
            <ShopSupportWidget seller={seller} />

            {/* Message Seller Inbox */}
            <div className="bg-white rounded-2xl border border-[#E8D7BE] p-4 sm:p-5 space-y-3">
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#8A2E1C]" />
                <span>{lang === 'bn' ? 'বিক্রেতাকে সরাসরি মেসেজ পাঠান' : 'Message Seller Directly'}</span>
              </h3>
              {currentUser?.role === 'buyer' ? (
                <form onSubmit={handleSendMessage} className="space-y-2">
                  <textarea
                    rows={2}
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                    placeholder={lang === 'bn' ? 'কাস্টম অর্ডার বা ডেলিভারি সময় জানতে লিখুন...' : 'Ask about custom sizes or delivery timing...'}
                    className="w-full p-3 rounded-xl border border-[#DFC9A8] text-sm"
                  />
                  <div className="flex items-center justify-between">
                    {msgSent ? <span className="text-xs text-[#1B5E4B] font-semibold">{lang === 'bn' ? 'মেসেজ পাঠানো হয়েছে!' : 'Message sent!'}</span> : <span />}
                    <button type="submit" className="h-9 px-4 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer">
                      {lang === 'bn' ? 'ইনবক্সে পাঠান' : 'Send to Inbox'}
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-xs text-[#6E5041]">
                  {lang === 'bn' ? 'বিক্রেতাকে মেসেজ পাঠাতে ক্রেতা হিসেবে লগইন করুন।' : 'Sign in as a Buyer to message this seller.'}{' '}
                  <Link to="/login" className="underline text-[#8A2E1C] font-semibold">{lang === 'bn' ? 'লগইন' : 'Sign in'}</Link>
                </p>
              )}
            </div>
          </div>

          {/* Reviews */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8D7BE] p-4 sm:p-5 space-y-4">
            <h3 className="font-display font-bold text-lg text-[#3A2115]">
              {lang === 'bn' ? `ক্রেতা রিভিউ (${formatNumber(shopReviews.length, lang)})` : `Buyer Reviews (${shopReviews.length})`}
            </h3>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {shopReviews.map((r) => (
                <div key={r.id} className="pb-3 border-b border-[#F4E9D6] last:border-0 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#3A2115]">
                      {r.buyerName} {r.isDemo && <span className="text-[#8A2E1C] font-normal">· {lang === 'bn' ? 'নমুনা' : 'Demo'}</span>}
                    </span>
                    <span className="flex items-center gap-0.5 text-[#EFAE1A]">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </span>
                  </div>
                  <p className="text-sm text-[#4B362A]">{lang === 'bn' ? r.commentBn : r.commentEn}</p>
                  {r.sellerReply && (
                    <p className="text-xs bg-[#FFF7E9] rounded-xl px-3 py-2 text-[#5C4033]">
                      <strong>{lang === 'bn' ? 'বিক্রেতার উত্তর:' : 'Seller reply:'}</strong> {r.sellerReply}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function ProductDetailPage() {
  const { productId } = useParams();
  const { lang, products, sellers, reviews, orders, currentUser, addToCart, addReview } = useKutiro();
  const navigate = useNavigate();

  const product = products.find((p) => p.id === productId);
  const seller = product ? sellers.find((s) => s.id === product.sellerId) : undefined;
  const [qty, setQty] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [revText, setRevText] = useState('');

  if (!product || !seller) {
    return (
      <StorefrontLayout>
        <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-display font-bold text-2xl">{lang === 'bn' ? 'পণ্য পাওয়া যায়নি' : 'Product not found'}</h1>
          <Link to="/search" className="inline-flex h-10 px-5 rounded-full bg-[#8A2E1C] text-white text-sm font-semibold items-center">
            {lang === 'bn' ? 'সব পণ্য দেখুন' : 'Browse Products'}
          </Link>
        </div>
      </StorefrontLayout>
    );
  }

  const available = Math.max(0, product.stock - product.reservedStock);
  const prodReviews = reviews.filter((r) => r.productId === product.id && r.isApproved);
  const hasDeliveredOrder = currentUser
    ? orders.some(
        (o) =>
          o.buyerId === currentUser.id &&
          o.status === 'delivered' &&
          o.items.some((i) => i.productId === product.id),
      )
    : false;

  const handleAdd = (goToCheckout = false) => {
    const res = addToCart(product.id, qty);
    if (!res.ok) {
      setFeedback(res.error || 'Error');
      return;
    }
    if (goToCheckout) {
      navigate(`/checkout/${seller.slug}`);
    } else {
      setFeedback(lang === 'bn' ? 'কার্টে যোগ হয়েছে!' : 'Added to cart!');
      setTimeout(() => setFeedback(null), 2000);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revText.trim()) return;
    const res = addReview({
      orderId: null,
      productId: product.id,
      sellerId: seller.id,
      rating,
      commentBn: revText,
      commentEn: revText,
    });
    if (res.ok) {
      setRevText('');
    }
  };

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-8">
        {/* Contiguous Purchase Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#DFC9A8] overflow-hidden">
            <div className="aspect-[4/3] bg-[#F6E9D2]">
              <img
                src={product.photos[0]}
                alt={lang === 'bn' ? product.nameBn : product.nameEn}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#DFC9A8] p-5 sm:p-7 space-y-5">
            <div className="space-y-1.5">
              <div className="text-xs text-[#6E5041] flex flex-wrap items-center gap-2">
                <Link to={`/shop/${seller.slug}`} className="font-semibold text-[#8A2E1C] hover:underline">
                  {lang === 'bn' ? seller.shopNameBn : seller.shopNameEn}
                </Link>
                <span>·</span>
                <span>{districtLabel(seller.district, lang)}</span>
                <span>·</span>
                <span>{CATEGORY_LABELS[product.category][lang]}</span>
                {product.isDemo && <span>· নমুনা / Demo</span>}
              </div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
                {lang === 'bn' ? product.nameBn : product.nameEn}
              </h1>
              <p className="text-sm text-[#5C4033] leading-relaxed">
                {lang === 'bn' ? product.descriptionBn : product.descriptionEn}
              </p>
            </div>

            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-display font-bold text-[#8A2E1C]">{formatTaka(product.price, lang)}</span>
              {product.compareAtPrice && (
                <span className="text-base text-[#8E7363] line-through">{formatTaka(product.compareAtPrice, lang)}</span>
              )}
              <span className={`text-xs font-semibold ml-auto ${available > 0 ? 'text-[#1B5E4B]' : 'text-[#991B1B]'}`}>
                {available > 0
                  ? lang === 'bn'
                    ? `স্টকে আছে: ${formatNumber(available, lang)}টি`
                    : `In stock: ${available}`
                  : lang === 'bn'
                    ? 'স্টক শেষ'
                    : 'Out of stock'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFF7E9] border border-[#E8D7BE] text-xs text-[#5C4033] space-y-1">
              <div className="font-semibold text-[#3A2115]">
                {lang === 'bn' ? 'দোকানভিত্তিক ডেলিভারি (ডেমো রেট)' : 'Per-Shop Delivery Rules (Demo Rates)'}
              </div>
              <div>
                {lang === 'bn'
                  ? `পিকআপ ৳০ · ${districtLabel(seller.district, 'bn')} জেলার ভেতরে ৳৭০ · অন্য জেলায় কুরিয়ার ৳১২০`
                  : `Pickup ৳0 · Inside ${seller.district} ৳70 · Inter-district courier ৳120`}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center border border-[#DFC9A8] rounded-full bg-[#FFF7E9]">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-10 h-11 font-bold text-lg cursor-pointer">−</button>
                <span className="w-10 text-center font-semibold tabular-nums">{formatNumber(qty, lang)}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(Math.max(1, available), q + 1))} className="w-10 h-11 font-bold text-lg cursor-pointer">+</button>
              </div>
              <button
                type="button"
                disabled={available <= 0}
                onClick={() => handleAdd(false)}
                className="flex-1 min-w-[140px] h-11 px-5 rounded-full bg-[#FFF7E9] hover:bg-[#F6E9D2] border border-[#8A2E1C] text-[#8A2E1C] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{lang === 'bn' ? 'কার্টে রাখুন' : 'Add to Cart'}</span>
              </button>
              <button
                type="button"
                disabled={available <= 0}
                onClick={() => handleAdd(true)}
                className="flex-1 min-w-[140px] h-11 px-5 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {lang === 'bn' ? 'এই দোকান থেকে কিনুন' : 'Buy from This Shop'}
              </button>
            </div>

            {feedback && (
              <div className="text-xs font-semibold text-[#1B5E4B] flex items-center gap-1.5">
                <Check className="w-4 h-4" /> {feedback}
              </div>
            )}

            <div className="pt-3 border-t border-[#F0E3CE]">
              <ShareButtonRow path={`/product/${product.id}`} titleBn={product.nameBn} />
            </div>
          </div>
        </div>

        {/* Shop Support + Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6">
            <ShopSupportWidget seller={seller} />
          </div>
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8D7BE] p-5 space-y-4">
            <h2 className="font-display font-bold text-lg">
              {lang === 'bn' ? `পণ্যের রিভিউ (${formatNumber(prodReviews.length, lang)})` : `Product Reviews (${prodReviews.length})`}
            </h2>

            {currentUser?.role === 'buyer' && hasDeliveredOrder && (
              <form onSubmit={handleReviewSubmit} className="p-3.5 rounded-2xl bg-[#FFF7E9] space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span>{lang === 'bn' ? 'রেটিং:' : 'Rating:'}</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRating(n)} className="cursor-pointer">
                      <Star className={`w-4 h-4 ${n <= rating ? 'fill-[#EFAE1A] text-[#EFAE1A]' : 'text-[#CBB29A]'}`} />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={revText}
                  onChange={(e) => setRevText(e.target.value)}
                  placeholder={lang === 'bn' ? 'ডেলিভারির পর আপনার অভিজ্ঞতা লিখুন...' : 'Share your post-delivery review...'}
                  className="w-full p-2.5 rounded-xl border border-[#DFC9A8] bg-white text-sm"
                />
                <button type="submit" className="h-9 px-4 rounded-full bg-[#8A2E1C] text-white text-xs font-semibold cursor-pointer">
                  {lang === 'bn' ? 'রিভিউ জমা দিন' : 'Post Review'}
                </button>
              </form>
            )}

            <div className="space-y-3">
              {prodReviews.map((r) => (
                <div key={r.id} className="pb-3 border-b border-[#F4E9D6] last:border-0 text-sm space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">{r.buyerName} {r.isDemo && <span className="text-[#8A2E1C] font-normal">· নমুনা</span>}</span>
                    <span className="text-[#6E5041]">{formatDateShort(r.createdAt, lang)}</span>
                  </div>
                  <p className="text-[#4B362A]">{lang === 'bn' ? r.commentBn : r.commentEn}</p>
                </div>
              ))}
              {prodReviews.length === 0 && (
                <p className="text-xs text-[#6E5041]">{lang === 'bn' ? 'এখনও কোনো রিভিউ নেই।' : 'No reviews yet.'}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') ?? '';
  const [q, setQ] = useState(initialQ);
  const [category, setCategory] = useState<ShopCategory | 'all'>('all');
  const [district, setDistrict] = useState<string>('all');
  const { lang, products, sellers } = useKutiro();

  const sellerMap = useMemo(() => new Map(sellers.filter((s) => s.isApproved).map((s) => [s.id, s])), [sellers]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return products.filter((p) => {
      const seller = sellerMap.get(p.sellerId);
      if (!seller || !p.isPublished || !p.isApproved) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (district !== 'all' && seller.district !== district) return false;
      if (!term) return true;
      const haystack = [
        p.nameEn,
        p.nameBn,
        p.descriptionEn,
        p.descriptionBn,
        seller.shopNameEn,
        seller.shopNameBn,
        seller.district,
        districtLabel(seller.district, 'bn'),
        ...p.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [products, sellerMap, q, category, district]);

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-4 sm:p-6 space-y-4">
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[#3A2115]">
            {lang === 'bn' ? 'বাংলা / English / Banglish পণ্য অনুসন্ধান' : 'Search in Bangla, English, or Banglish'}
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setSearchParams(e.target.value ? { q: e.target.value } : {});
                }}
                placeholder={lang === 'bn' ? 'উদাহরণ: jamdani, achar, modhu, জামদানি, আচার...' : 'Try: jamdani, achar, modhu, pitha, wood...'}
                className="w-full h-11 pl-10 pr-4 rounded-full border border-[#DFC9A8] text-sm"
              />
              <Search className="w-4 h-4 text-[#8A2E1C] absolute left-3.5 top-3.5" />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ShopCategory | 'all')}
              className="md:col-span-3 h-11 px-4 rounded-full border border-[#DFC9A8] bg-white text-sm"
            >
              <option value="all">{lang === 'bn' ? 'সকল ক্যাটাগরি' : 'All Categories'}</option>
              {(Object.keys(CATEGORY_LABELS) as ShopCategory[]).map((c) => (
                <option key={c} value={c}>{CATEGORY_LABELS[c][lang]}</option>
              ))}
            </select>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="md:col-span-3 h-11 px-4 rounded-full border border-[#DFC9A8] bg-white text-sm"
            >
              <option value="all">{lang === 'bn' ? 'সকল জেলা' : 'All Districts'}</option>
              {BD_DISTRICTS.map((d) => (
                <option key={d} value={d}>{districtLabel(d, lang)}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs sm:text-sm text-[#6E5041] tabular-nums">
          {lang === 'bn' ? `পাওয়া গেছে ${formatNumber(results.length, lang)}টি পণ্য` : `Found ${results.length} products`}
        </div>

        {results.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {results.map((p) => (
              <ProductCard key={p.id} product={p} seller={sellerMap.get(p.sellerId)} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E8D7BE] p-10 text-center text-sm text-[#6E5041]">
            {lang === 'bn' ? 'কোনো পণ্য পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।' : 'No matching products found. Try another term.'}
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}

export function LiveSessionPage() {
  const { sessionId } = useParams();
  const { lang, liveSessions, sellers, products } = useKutiro();

  const session = liveSessions.find((ls) => ls.id === sessionId) ?? liveSessions[0];
  const seller = session ? sellers.find((s) => s.id === session.sellerId) : undefined;
  const pinnedProducts = session ? products.filter((p) => session.pinnedProductIds.includes(p.id)) : [];

  if (!session || !seller) {
    return (
      <StorefrontLayout>
        <div className="max-w-xl mx-auto py-16 text-center">{lang === 'bn' ? 'লাইভ সেশন পাওয়া যায়নি' : 'Live session not found'}</div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-8 space-y-6">
        <div className="bg-white rounded-3xl border border-[#DFC9A8] p-5 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#8A2E1C] flex items-center gap-1.5">
              <Radio className="w-4 h-4" />
              {lang === 'bn' ? 'ফেসবুক লাইভ কম্প্যানিয়ন পেজ' : 'Facebook Live Companion Page'}
            </span>
            <span className="text-xs font-mono text-[#6E5041]">{session.status.toUpperCase()}</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#3A2115]">
            {lang === 'bn' ? session.titleBn : session.titleEn}
          </h1>
          <p className="text-sm text-[#5C4033]">
            {lang === 'bn'
              ? 'স্বচ্ছতা নোট: কুটিরো কোনো ভিডিও স্ট্রিম হোস্ট বা স্বয়ংক্রিয় ফেসবুক কমেন্ট স্ক্র্যাপ করে না। বিক্রেতা ফেসবুক লাইভে পণ্য দেখান এবং ক্রেতারা এখান থেকে পিন করা পণ্য সরাসরি কার্টে অর্ডার করেন।'
              : 'Transparency note: Kutiro does not host video streams or auto-ingest Facebook comments. Watch on Facebook Live and order pinned items cleanly here.'}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={session.facebookLiveUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-5 rounded-full bg-[#1877F2] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{lang === 'bn' ? 'ফেসবুক লাইভ লিংক খুলুন' : 'Open Facebook Live Link'}</span>
            </a>
            <Link
              to={`/shop/${seller.slug}`}
              className="h-10 px-5 rounded-full border border-[#8A2E1C] text-[#8A2E1C] text-xs sm:text-sm font-semibold inline-flex items-center"
            >
              {lang === 'bn' ? seller.shopNameBn : seller.shopNameEn}
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-display font-bold text-xl">
            {lang === 'bn' ? 'লাইভে পিন করা পণ্যসমূহ' : 'Pinned Live Products'}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {pinnedProducts.map((p) => (
              <ProductCard key={p.id} product={p} seller={seller} />
            ))}
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
