import { DeliveryMethod, Language, OrderStatus, PaymentMethod, PaymentStatus, ShopCategory } from '../types/kutiro';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatNumber(value: number, lang: Language): string {
  const formatted = value.toLocaleString('en-IN');
  return lang === 'bn' ? toBengaliDigits(formatted) : formatted;
}

export function formatTaka(amount: number, lang: Language): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(Math.round(amount));
  const num = formatNumber(abs, lang);
  return `${sign}৳${num}`;
}

export function formatDateShort(iso: string, lang: Language): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const formatted = d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return formatted;
}

export const BD_DISTRICTS = [
  'Dhaka',
  'Narayanganj',
  'Chattogram',
  'Khulna',
  'Sylhet',
  'Netrokona',
  'Rajshahi',
  'Mymensingh',
  'Barishal',
  'Gazipur',
  'Cumilla',
  'Bogura',
  'Rangpur',
  'Jessore',
] as const;

export const DISTRICT_BN: Record<string, string> = {
  Dhaka: 'ঢাকা',
  Narayanganj: 'নারায়ণগঞ্জ',
  Chattogram: 'চট্টগ্রাম',
  Khulna: 'খুলনা',
  Sylhet: 'সিলেট',
  Netrokona: 'নেত্রকোণা',
  Rajshahi: 'রাজশাহী',
  Mymensingh: 'ময়মনসিংহ',
  Barishal: 'বরিশাল',
  Gazipur: 'গাজীপুর',
  Cumilla: 'কুমিল্লা',
  Bogura: 'বগুড়া',
  Rangpur: 'রংপুর',
  Jessore: 'যশোর',
};

export function districtLabel(district: string, lang: Language): string {
  if (lang === 'bn') return DISTRICT_BN[district] ?? district;
  return district;
}

export const CATEGORY_LABELS: Record<ShopCategory, { bn: string; en: string }> = {
  food: { bn: 'ঘরোয়া খাবার', en: 'Homemade Food' },
  pickles_spices: { bn: 'আচার ও মসলা', en: 'Pickles & Spices' },
  jamdani_clothing: { bn: 'জামদানি ও পোশাক', en: 'Jamdani & Clothing' },
  crafts: { bn: 'হস্তশিল্প ও গহনা', en: 'Crafts & Jewellery' },
  tailoring: { bn: 'টেইলারিং ও সূচিশিল্প', en: 'Tailoring & Stitch' },
  honey_farm: { bn: 'খাঁটি মধু ও খামার', en: 'Honey & Farm' },
  bakery: { bn: 'হোম বেকারি', en: 'Home Bakery' },
  home_accessories: { bn: 'ঘর ও ডেস্ক অ্যাক্সেসরিজ', en: 'Home & Tech Craft' },
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, { bn: string; en: string; tone: 'amber' | 'blue' | 'green' | 'red' }> = {
  placed: { bn: 'অর্ডার হয়েছে', en: 'Placed', tone: 'amber' },
  confirmed: { bn: 'নিশ্চিত হয়েছে', en: 'Confirmed', tone: 'amber' },
  processing: { bn: 'প্রস্তুত হচ্ছে', en: 'Processing', tone: 'blue' },
  shipped: { bn: 'পাঠানো হয়েছে', en: 'Dispatched', tone: 'blue' },
  delivered: { bn: 'ডেলিভারি সম্পন্ন', en: 'Delivered', tone: 'green' },
  cancelled: { bn: 'বাতিল', en: 'Cancelled', tone: 'red' },
  return_requested: { bn: 'রিটার্ন অনুরোধ', en: 'Return Requested', tone: 'amber' },
  returned: { bn: 'রিটার্ন সম্পন্ন', en: 'Returned', tone: 'red' },
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, { bn: string; en: string; tone: 'amber' | 'blue' | 'green' | 'red' }> = {
  unpaid: { bn: 'অপরিশোধিত', en: 'Unpaid', tone: 'amber' },
  submitted: { bn: 'TrxID জমা (যাচাই বাকি)', en: 'TrxID Submitted', tone: 'blue' },
  verified: { bn: 'পেমেন্ট যাচাইকৃত', en: 'Verified', tone: 'green' },
  rejected: { bn: 'TrxID বাতিল', en: 'Rejected', tone: 'red' },
  cod_collected: { bn: 'ক্যাশ সংগ্রহ হয়েছে', en: 'COD Collected', tone: 'green' },
  refunded: { bn: 'রিফান্ডেড', en: 'Refunded', tone: 'red' },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, { bn: string; en: string }> = {
  bkash_manual: { bn: 'বিকাশ (ম্যানুয়াল Send Money)', en: 'bKash (Manual)' },
  nagad_manual: { bn: 'নগদ (ম্যানুয়াল Send Money)', en: 'Nagad (Manual)' },
  cod: { bn: 'ক্যাশ অন ডেলিভারি (COD)', en: 'Cash on Delivery (COD)' },
};

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, { bn: string; en: string }> = {
  pickup: { bn: 'দোকান থেকে পিকআপ', en: 'Shop Pickup' },
  self_delivery: { bn: 'বিক্রেতার নিজস্ব ডেলিভারি (একই জেলা)', en: 'Seller Self-Delivery (Same District)' },
  courier: { bn: 'কুরিয়ার ডেলিভারি', en: 'Courier Delivery' },
};

export function calculatePerShopDeliveryFee(
  method: DeliveryMethod,
  sellerDistrict: string,
  buyerDistrict: string,
): { fee: number; eligible: boolean; reasonBn?: string; reasonEn?: string } {
  if (method === 'pickup') {
    return { fee: 0, eligible: true };
  }
  const sameDistrict = sellerDistrict.trim().toLowerCase() === buyerDistrict.trim().toLowerCase();
  if (method === 'self_delivery') {
    if (!sameDistrict) {
      return {
        fee: 70,
        eligible: false,
        reasonBn: `নিজস্ব ডেলিভারি শুধুমাত্র বিক্রেতার জেলায় (${districtLabel(sellerDistrict, 'bn')}) প্রযোজ্য।`,
        reasonEn: `Self-delivery is available only inside ${sellerDistrict}.`,
      };
    }
    return { fee: 70, eligible: true };
  }
  return { fee: sameDistrict ? 70 : 120, eligible: true };
}

/**
 * Rejects external/protocol-relative return URLs to prevent open redirects.
 */
export function getSafeReturnPath(raw: string | null | undefined, fallback = '/'): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('://') || trimmed.includes('\\')) {
    return fallback;
  }
  return trimmed;
}

export function buildShareLinks(path: string, titleBn: string) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://kutiro.vercel.app';
  const fullUrl = `${origin}${path}`;
  const encodedUrl = encodeURIComponent(fullUrl);
  const encodedText = encodeURIComponent(`${titleBn} — কুটিরো (Kutiro): ${fullUrl}`);
  return {
    fullUrl,
    facebookUrl: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    whatsappUrl: `https://wa.me/?text=${encodedText}`,
  };
}

export function statusToneClasses(tone: 'amber' | 'blue' | 'green' | 'red'): string {
  switch (tone) {
    case 'green':
      return 'bg-[#E5F3EE] text-[#1B5E4B] border border-[#1B5E4B]/20';
    case 'blue':
      return 'bg-[#EBF3FE] text-[#1D4ED8] border border-[#1D4ED8]/20';
    case 'red':
      return 'bg-[#FDECEC] text-[#991B1B] border border-[#991B1B]/20';
    default:
      return 'bg-[#FDF0CD] text-[#7C4D03] border border-[#EFAE1A]/40';
  }
}
