import {
  AgentMemoryItem,
  AuditLog,
  CommissionEntry,
  Conversation,
  Customer,
  Delivery,
  KnowledgeEntry,
  LiveSession,
  MarketingContent,
  Message,
  ModerationReport,
  NotificationItem,
  Order,
  Payment,
  PaymentEvent,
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
} from '../types/kutiro';

export const IMAGES = {
  hero: '/src/assets/images/hero_kutiro_crafts_1796132619959.jpg',
  jamdani: '/src/assets/images/product_jamdani_saree_1796132620815.jpg',
  pickleSpice: '/src/assets/images/product_pickle_spice_1796132623473.jpg',
  terracotta: '/src/assets/images/product_terracotta_jewelry_1796132622013.jpg',
  honeyBakery: '/src/assets/images/product_honey_bakery_1796132625505.jpg',
  woodTech: '/src/assets/images/product_wood_tech_1796132624665.jpg',
} as const;

export const INITIAL_SETTINGS: PlatformSettings = {
  platformCommissionRate: 0.05,
  deliveryRuleVersion: 'v1-demo-2026',
  sameDistrictFee: 70,
  otherDistrictFee: 120,
  pickupFee: 0,
  updatedAt: '2026-11-28T09:00:00.000Z',
};

export const DEMO_PROFILES: Profile[] = [
  // 5 Buyers
  { id: 'u-buyer-1', role: 'buyer', fullName: 'Nadia Rahman', fullNameBn: 'নাদিয়া রহমান', email: 'buyer1@kutiro.demo', phone: '01711000101', district: 'Dhaka', isDemo: true, createdAt: '2026-10-01T08:00:00Z' },
  { id: 'u-buyer-2', role: 'buyer', fullName: 'Farhan Kabir', fullNameBn: 'ফারহান কবির', email: 'buyer2@kutiro.demo', phone: '01811000102', district: 'Narayanganj', isDemo: true, createdAt: '2026-10-02T08:00:00Z' },
  { id: 'u-buyer-3', role: 'buyer', fullName: 'Tasnim Jahan', fullNameBn: 'তাসনিম জাহান', email: 'buyer3@kutiro.demo', phone: '01911000103', district: 'Chattogram', isDemo: true, createdAt: '2026-10-03T08:00:00Z' },
  { id: 'u-buyer-4', role: 'buyer', fullName: 'Mahmudul Hasan', fullNameBn: 'মাহমুদুল হাসান', email: 'buyer4@kutiro.demo', phone: '01611000104', district: 'Sylhet', isDemo: true, createdAt: '2026-10-04T08:00:00Z' },
  { id: 'u-buyer-5', role: 'buyer', fullName: 'Sumaiya Akter', fullNameBn: 'সুমাইয়া আক্তার', email: 'buyer5@kutiro.demo', phone: '01711000105', district: 'Rajshahi', isDemo: true, createdAt: '2026-10-05T08:00:00Z' },

  // 10 Sellers (one per shop)
  { id: 'u-seller-1', role: 'seller', fullName: 'Rina Begum', fullNameBn: 'রিনা বেগম', email: 'seller1@kutiro.demo', phone: '01722000201', district: 'Dhaka', sellerSlug: 'rinas-kitchen', shopNameEn: "Rina's Kitchen", shopNameBn: 'রিনার রান্নাঘর', isDemo: true, createdAt: '2026-09-10T08:00:00Z' },
  { id: 'u-seller-2', role: 'seller', fullName: 'Ayesha Siddika', fullNameBn: 'আয়েশা সিদ্দিকা', email: 'seller2@kutiro.demo', phone: '01722000202', district: 'Narayanganj', sellerSlug: 'ayeshas-boutique', shopNameEn: "Ayesha's Boutique", shopNameBn: 'আয়েশা বুটিক', isDemo: true, createdAt: '2026-09-11T08:00:00Z' },
  { id: 'u-seller-3', role: 'seller', fullName: 'Nusrat Chowdhury', fullNameBn: 'নুসরাত চৌধুরী', email: 'seller3@kutiro.demo', phone: '01722000203', district: 'Chattogram', sellerSlug: 'nusrats-craft', shopNameEn: "Nusrat's Craft", shopNameBn: 'নুসরাতের হস্তশিল্প', isDemo: true, createdAt: '2026-09-12T08:00:00Z' },
  { id: 'u-seller-4', role: 'seller', fullName: 'Fatima Khatun', fullNameBn: 'ফাতেমা খাতুন', email: 'seller4@kutiro.demo', phone: '01722000204', district: 'Khulna', sellerSlug: 'fatimas-pickles', shopNameEn: "Fatima's Pickles", shopNameBn: 'ফাতেমার আচার', isDemo: true, createdAt: '2026-09-13T08:00:00Z' },
  { id: 'u-seller-5', role: 'seller', fullName: 'Tanvir Ahmed', fullNameBn: 'তানভীর আহমেদ', email: 'seller5@kutiro.demo', phone: '01722000205', district: 'Sylhet', sellerSlug: 'tanvirs-spice-house', shopNameEn: "Tanvir's Spice House", shopNameBn: 'তানভীরের মসলার দোকান', isDemo: true, createdAt: '2026-09-14T08:00:00Z' },
  { id: 'u-seller-6', role: 'seller', fullName: 'Rahim Mia', fullNameBn: 'রহিম মিয়া', email: 'seller6@kutiro.demo', phone: '01722000206', district: 'Dhaka', sellerSlug: 'rahims-tailoring', shopNameEn: "Rahim's Tailoring", shopNameBn: 'রহিমের টেইলারিং', isDemo: true, createdAt: '2026-09-15T08:00:00Z' },
  { id: 'u-seller-7', role: 'seller', fullName: 'Sajeda Sultana', fullNameBn: 'সাজেদা সুলতানা', email: 'seller7@kutiro.demo', phone: '01722000207', district: 'Netrokona', sellerSlug: 'sajedas-honey', shopNameEn: "Sajeda's Honey", shopNameBn: 'সাজেদার মধু', isDemo: true, createdAt: '2026-09-16T08:00:00Z' },
  { id: 'u-seller-8', role: 'seller', fullName: 'Karim Uddin', fullNameBn: 'করিম উদ্দিন', email: 'seller8@kutiro.demo', phone: '01722000208', district: 'Rajshahi', sellerSlug: 'karims-tech-craft', shopNameEn: "Karim's Handmade Tech Accessories", shopNameBn: 'করিমের হাতে-তৈরি টেক অ্যাক্সেসরিজ', isDemo: true, createdAt: '2026-09-17T08:00:00Z' },
  { id: 'u-seller-9', role: 'seller', fullName: 'Jamal Hossain', fullNameBn: 'জামাল হোসেন', email: 'seller9@kutiro.demo', phone: '01722000209', district: 'Mymensingh', sellerSlug: 'jamals-woodwork', shopNameEn: "Jamal's Woodwork", shopNameBn: 'জামালের কাঠের কাজ', isDemo: true, createdAt: '2026-09-18T08:00:00Z' },
  { id: 'u-seller-10', role: 'seller', fullName: 'Shilpi Rani Das', fullNameBn: 'শিল্পী রানী দাস', email: 'seller10@kutiro.demo', phone: '01722000210', district: 'Barishal', sellerSlug: 'shilpis-bakery', shopNameEn: "Shilpi's Bakery", shopNameBn: 'শিল্পীর বেকারি', isDemo: true, createdAt: '2026-09-19T08:00:00Z' },

  // 1 Reseller
  { id: 'u-reseller-1', role: 'reseller', fullName: 'Mim Akter (Reseller)', fullNameBn: 'মিম আক্তার (রিসেলার)', email: 'reseller1@kutiro.demo', phone: '01733000301', district: 'Dhaka', isDemo: true, createdAt: '2026-10-08T08:00:00Z' },

  // 1 Admin
  { id: 'u-admin-1', role: 'admin', fullName: 'Kutiro Sandbox Admin', fullNameBn: 'কুটিরো স্যান্ডবক্স অ্যাডমিন', email: 'admin@kutiro.demo', phone: '01700000001', district: 'Dhaka', isDemo: true, createdAt: '2026-09-01T08:00:00Z' },
];

export const INITIAL_SELLERS: Seller[] = [
  {
    id: 's-1', ownerId: 'u-seller-1', slug: 'rinas-kitchen',
    shopNameEn: "Rina's Kitchen", shopNameBn: 'রিনার রান্নাঘর',
    taglineEn: 'Fresh home-cooked Bengali snacks, pitha & frozen staples',
    taglineBn: 'ঘরে তৈরি খাঁটি বাঙালি পিঠা, ভর্তা ও নাশতা',
    storyEn: 'Started from a Dhanmondi home kitchen serving working families with preservative-free Bengali comfort food.',
    storyBn: 'ধানমন্ডির ঘরোয়া রান্নাঘর থেকে কর্মজীবী পরিবারের জন্য প্রিজারভেটিভমুক্ত ঐতিহ্যবাহী খাবার ও পিঠা তৈরি করি।',
    category: 'food', district: 'Dhaka', addressLine: 'House 18, Road 9/A, Dhanmondi, Dhaka',
    phone: '01722000201', bkashNumber: '01722-000201 (Demo)', nagadNumber: '01722-000201 (Demo)',
    facebookPageUrl: 'https://facebook.com/rinas-kitchen-demo', whatsappNumber: '8801722000201',
    coverImageUrl: IMAGES.honeyBakery, isApproved: true, isDemo: true, onboardingStep: 4, defaultResellerRate: 0.08, createdAt: '2026-09-10T08:00:00Z',
  },
  {
    id: 's-2', ownerId: 'u-seller-2', slug: 'ayeshas-boutique',
    shopNameEn: "Ayesha's Boutique", shopNameBn: 'আয়েশা বুটিক',
    taglineEn: 'Handloom Dhakai Jamdani sarees & muslin weaves from Rupganj',
    taglineBn: 'নারায়ণগঞ্জের তাঁতিদের হাতে বোনা আসল ঢাকাই জামদানি ও মসলিন',
    storyEn: 'Collaborating directly with 6 family looms in Narayanganj to bring traceable half-silk and cotton Jamdani online.',
    storyBn: 'নারায়ণগঞ্জের ৬টি তাঁতি পরিবারের সাথে সরাসরি কাজ করে খাঁটি কটন ও হাফ-সিল্ক জামদানি পৌঁছে দিচ্ছি।',
    category: 'jamdani_clothing', district: 'Narayanganj', addressLine: 'Noapara Jamdani Palli, Rupganj, Narayanganj',
    phone: '01722000202', bkashNumber: '01722-000202 (Demo)', nagadNumber: '01722-000202 (Demo)',
    facebookPageUrl: 'https://facebook.com/ayeshas-boutique-demo', whatsappNumber: '8801722000202',
    coverImageUrl: IMAGES.jamdani, isApproved: true, isDemo: true, onboardingStep: 4, defaultResellerRate: 0.10, createdAt: '2026-09-11T08:00:00Z',
  },
  {
    id: 's-3', ownerId: 'u-seller-3', slug: 'nusrats-craft',
    shopNameEn: "Nusrat's Craft", shopNameBn: 'নুসরাতের হস্তশিল্প',
    taglineEn: 'Hand-painted terracotta jewellery & clay folk keepsakes',
    taglineBn: 'হাতে আঁকা টেরাকোটা গহনা ও মাটির কারুকাজ',
    storyEn: 'Chattogram artisan studio crafting lightweight kiln-fired clay necklaces, jhumkas, and hand-painted terracotta home accents.',
    storyBn: 'চট্টগ্রামের নিজস্ব স্টুডিওতে মাটির গহনা, ঝুমকা ও ঐতিহ্যবাহী নকশার টেরাকোটা সামগ্রী তৈরি করি।',
    category: 'crafts', district: 'Chattogram', addressLine: 'Nasirabad Housing, Chattogram',
    phone: '01722000203', bkashNumber: '01722-000203 (Demo)', nagadNumber: '01722-000203 (Demo)',
    facebookPageUrl: 'https://facebook.com/nusrats-craft-demo', whatsappNumber: '8801722000203',
    coverImageUrl: IMAGES.terracotta, isApproved: true, isDemo: true, onboardingStep: 4, defaultResellerRate: 0.08, createdAt: '2026-09-12T08:00:00Z',
  },
  {
    id: 's-4', ownerId: 'u-seller-4', slug: 'fatimas-pickles',
    shopNameEn: "Fatima's Pickles", shopNameBn: 'ফাতেমার আচার',
    taglineEn: 'Sun-cured Khulna mango, olive & garlic pickles in pure mustard oil',
    taglineBn: 'খুলনার রোদে শুকানো সরিষার তেলের খাঁটি আম, জলপাই ও রসুনের আচার',
    storyEn: 'Small-batch grandmother recipes sun-cured on our Khulna rooftop without artificial vinegar or synthetic preservatives.',
    storyBn: 'খুলনার রোদে শুকিয়ে দাদির রেসিপিতে ঘানি ভাঙা সরিষার তেলে ছোট ব্যাচে আচার তৈরি করি।',
    category: 'pickles_spices', district: 'Khulna', addressLine: 'Sonadanga R/A, Khulna',
    phone: '01722000204', bkashNumber: '01722-000204 (Demo)', nagadNumber: '01722-000204 (Demo)',
    facebookPageUrl: 'https://facebook.com/fatimas-pickles-demo', whatsappNumber: '8801722000204',
    coverImageUrl: IMAGES.pickleSpice, isApproved: true, isDemo: true, onboardingStep: 4, defaultResellerRate: 0.08, createdAt: '2026-09-13T08:00:00Z',
  },
  {
    id: 's-5', ownerId: 'u-seller-5', slug: 'tanvirs-spice-house',
    shopNameEn: "Tanvir's Spice House", shopNameBn: 'তানভীরের মসলার দোকান',
    taglineEn: 'Stone-ground Sylheti shatkora spice blends & pure turmeric',
    taglineBn: 'সিলেটের সাতকরা মসলা, খাঁটি হলুদ ও ভাজা জিরা গুঁড়া',
    storyEn: 'Directly sourced whole spices from Sylhet markets, cleaned, sun-dried, and stone-milled in weekly batches.',
    storyBn: 'সিলেটের বাছাইকৃত আস্ত মসলা পরিষ্কার করে রোদে শুকিয়ে সাপ্তাহিক ব্যাচে ভাঙানো হয়।',
    category: 'pickles_spices', district: 'Sylhet', addressLine: 'Zindabazar Lane 4, Sylhet',
    phone: '01722000205', bkashNumber: '01722-000205 (Demo)', nagadNumber: '01722-000205 (Demo)',
    facebookPageUrl: 'https://facebook.com/tanvirs-spice-demo', whatsappNumber: '8801722000205',
    coverImageUrl: IMAGES.pickleSpice, isApproved: true, isDemo: true, onboardingStep: 4, defaultResellerRate: 0.07, createdAt: '2026-09-14T08:00:00Z',
  },
  {
    id: 's-6', ownerId: 'u-seller-6', slug: 'rahims-tailoring',
    shopNameEn: "Rahim's Tailoring", shopNameBn: 'রহিমের টেইলারিং',
    taglineEn: 'Custom-stitched cotton panjabis, blouses & nakshi kantha trim',
    taglineBn: 'কাস্টম মাপের সুতি পাঞ্জাবি, জামদানি ব্লাউজ ও নকশিকাঁথা স্টিচ',
    storyEn: 'Neighborhood tailoring workshop in Mirpur offering made-to-measure festive panjabis and hand-finished saree blouses.',
    storyBn: 'মিরপুরের ঐতিহ্যবাহী টেইলারিং ওয়ার্কশপে কাস্টম মাপের পাঞ্জাবি ও ব্লাউজ তৈরি করা হয়।',
    category: 'tailoring', district: 'Dhaka', addressLine: 'Section 10, Mirpur, Dhaka',
    phone: '01722000206', bkashNumber: '01722-000206 (Demo)', nagadNumber: '01722-000206 (Demo)',
    facebookPageUrl: 'https://facebook.com/rahims-tailoring-demo', whatsappNumber: '8801722000206',
    coverImageUrl: IMAGES.jamdani, isApproved: true, isDemo: true, onboardingStep: 4, defaultResellerRate: 0.08, createdAt: '2026-09-15T08:00:00Z',
  },
  {
    id: 's-7', ownerId: 'u-seller-7', slug: 'sajedas-honey',
    shopNameEn: "Sajeda's Honey", shopNameBn: 'সাজেদার মধু',
    taglineEn: 'Raw mustard flower, litchi & wildflower honey from Netrokona',
    taglineBn: 'নেত্রকোণার খাঁটি সরিষা ফুল, লিচু ও প্রাকৃতিক চাকের মধু',
    storyEn: 'Family apiary harvesting unfiltered raw honey directly from seasonal blossoms around Netrokona and haor wetlands.',
    storyBn: 'নেত্রকোণা ও হাওরাঞ্চলের মৌসুমি ফুল থেকে সরাসরি সংগৃহীত খাঁটি অপরিশোধিত মধু।',
    category: 'honey_farm', district: 'Netrokona', addressLine: 'Sadar Road, Netrokona',
    phone: '01722000207', bkashNumber: '01722-000207 (Demo)', nagadNumber: '01722-000207 (Demo)',
    facebookPageUrl: 'https://facebook.com/sajedas-honey-demo', whatsappNumber: '8801722000207',
    coverImageUrl: IMAGES.honeyBakery, isApproved: true, isDemo: true, onboardingStep: 4, defaultResellerRate: 0.09, createdAt: '2026-09-16T08:00:00Z',
  },
  {
    id: 's-8', ownerId: 'u-seller-8', slug: 'karims-tech-craft',
    shopNameEn: "Karim's Handmade Tech Accessories", shopNameBn: 'করিমের হাতে-তৈরি টেক অ্যাক্সেসরিজ',
    taglineEn: 'Carved teak phone stands, desk cable organizers & laptop risers',
    taglineBn: 'সেগুন কাঠের ফোন স্ট্যান্ড, ক্যাবল অর্গানাইজার ও ডেস্ক ট্রে',
    storyEn: 'Rajshahi woodwork maker turning sustainably reclaimed teak and mahogany into clean desk tech accessories.',
    storyBn: 'রাজশাহীতে নিজ হাতে সেগুন ও মেহগনি কাঠ দিয়ে ফোন স্ট্যান্ড, ক্যাবল অর্গানাইজার ও ডেস্ক অ্যাক্সেসরিজ বানাই।',
    category: 'home_accessories', district: 'Rajshahi', addressLine: 'Shaheb Bazar Craft Lane, Rajshahi',
    phone: '01722000208', bkashNumber: '01722-000208 (Demo)', nagadNumber: '01722-000208 (Demo)',
    facebookPageUrl: 'https://facebook.com/karims-tech-demo', whatsappNumber: '8801722000208',
    coverImageUrl: IMAGES.woodTech, isApproved: true, isDemo: true, onboardingStep: 4, defaultResellerRate: 0.10, createdAt: '2026-09-17T08:00:00Z',
  },
  {
    id: 's-9', ownerId: 'u-seller-9', slug: 'jamals-woodwork',
    shopNameEn: "Jamal's Woodwork", shopNameBn: 'জামালের কাঠের কাজ',
    taglineEn: 'Hand-carved serving trays, spice boxes & kitchenware',
    taglineBn: 'হাতে খোদাই কাঠের সার্ভিং ট্রে, মসলার বাক্স ও ডাইনিং সামগ্রী',
    storyEn: 'Mymensingh carpenter workshop preserving traditional floral carving motifs on food-safe oiled teakware.',
    storyBn: 'ময়মনসিংহের কারিগরদের হাতে খোদাইকৃত ফুড-সেফ সেগুন কাঠের সার্ভিং ট্রে ও কিচেনওয়্যার।',
    category: 'crafts', district: 'Mymensingh', addressLine: 'Ganginarpar, Mymensingh',
    phone: '01722000209', bkashNumber: '01722-000209 (Demo)', nagadNumber: '01722-000209 (Demo)',
    facebookPageUrl: 'https://facebook.com/jamals-woodwork-demo', whatsappNumber: '8801722000209',
    coverImageUrl: IMAGES.woodTech, isApproved: true, isDemo: true, onboardingStep: 4, defaultResellerRate: 0.08, createdAt: '2026-09-18T08:00:00Z',
  },
  {
    id: 's-10', ownerId: 'u-seller-10', slug: 'shilpis-bakery',
    shopNameEn: "Shilpi's Bakery", shopNameBn: 'শিল্পীর বেকারি',
    taglineEn: 'Home-baked cardamom butter cookies, date-jaggery cake & biscuits',
    taglineBn: 'ঘরে বেক করা এলাচ বাটার কুকিজ, খেজুর গুড়ের কেক ও বিস্কুট',
    storyEn: 'Barishal home baker crafting small-batch tea-time biscuits and seasonal khejur gur pound cakes baked to order.',
    storyBn: 'বরিশালের ঘরোয়া ওভেনে অর্ডার অনুযায়ী তাজা এলাচ কুকিজ ও খেজুর গুড়ের কেক বেক করি।',
    category: 'bakery', district: 'Barishal', addressLine: 'Bogra Road, Barishal',
    phone: '01722000210', bkashNumber: '01722-000210 (Demo)', nagadNumber: '01722-000210 (Demo)',
    facebookPageUrl: 'https://facebook.com/shilpis-bakery-demo', whatsappNumber: '8801722000210',
    coverImageUrl: IMAGES.honeyBakery, isApproved: true, isDemo: true, onboardingStep: 4, defaultResellerRate: 0.08, createdAt: '2026-09-19T08:00:00Z',
  },
];

// 40 Bilingual Products (4 per shop)
export const INITIAL_PRODUCTS: Product[] = [
  // Shop 1: Rina's Kitchen (Dhaka)
  { id: 'p-101', sellerId: 's-1', nameEn: 'Nokshi Pitha Gift Box (12 pcs)', nameBn: 'নকশি পিঠা গিফট বক্স (১২ পিস)', descriptionEn: 'Hand-carved crispy traditional nokshi pitha glazed with date palm jaggery.', descriptionBn: 'খেজুর গুড়ে ভাজা মচমচে ঐতিহ্যবাহী হাতে আঁকা নকশি পিঠা।', category: 'food', price: 480, compareAtPrice: 550, stock: 18, reservedStock: 2, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.honeyBakery], tags: ['pitha', 'nokshi', 'gur', 'পিঠা', 'খাবার'], isPublished: true, isApproved: true, isFlashSale: true, isDemo: true, createdAt: '2026-10-10T09:00:00Z' },
  { id: 'p-102', sellerId: 's-1', nameEn: 'Patishapta Pitha (8 pcs)', nameBn: 'ক্ষীরসা পাটিসাপটা পিঠা (৮ পিস)', descriptionEn: 'Soft crepes filled with slow-cooked cardamom kheer.', descriptionBn: 'খাঁটি দুধের ক্ষীরসা ভরা নরম ঘরোয়া পাটিসাপটা।', category: 'food', price: 420, stock: 6, reservedStock: 2, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.honeyBakery], tags: ['patishapta', 'pitha', 'kheer', 'পাটিসাপটা'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-11T09:00:00Z' },
  { id: 'p-103', sellerId: 's-1', nameEn: 'Frozen Beef Samosa Pack (15 pcs)', nameBn: 'ফ্রোজেন বিফ সমুচা প্যাক (১৫ পিস)', descriptionEn: 'Ready-to-fry crisp samosas with homemade spice mix.', descriptionBn: 'ঘরোয়া মসলায় তৈরি ফ্রোজেন বিফ সমুচা, ভাজার জন্য প্রস্তুত।', category: 'food', price: 390, stock: 22, reservedStock: 1, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.hero], tags: ['samosa', 'snacks', 'frozen', 'সমুচা'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-12T09:00:00Z' },
  { id: 'p-104', sellerId: 's-1', nameEn: 'Shutki Bhorta Jar (250g)', nameBn: 'চ্যাপা শুঁটকি ভর্তা জার (২৫০ গ্রাম)', descriptionEn: 'Spicy home-style roasted garlic and dried fish bhorta.', descriptionBn: 'ভাজা রসুন ও শুকনা মরিচে তৈরি ঝাল শুঁটকি ভর্তা।', category: 'food', price: 320, stock: 14, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.pickleSpice], tags: ['bhorta', 'shutki', 'ভর্তা'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-13T09:00:00Z' },

  // Shop 2: Ayesha's Boutique (Narayanganj)
  { id: 'p-201', sellerId: 's-2', nameEn: 'Crimson Gold Half-Silk Dhakai Jamdani', nameBn: 'লাল-সোনালী হাফ-সিল্ক ঢাকাই জামদানি শাড়ি', descriptionEn: '84-count handloom Jamdani saree woven in Rupganj with floral buti motif.', descriptionBn: 'রূপগঞ্জের তাঁতিদের হাতে বোনা ৮৪ কাউন্ট ফুলেল বুটি ঢাকাই জামদানি শাড়ি।', category: 'jamdani_clothing', price: 4650, compareAtPrice: 5200, stock: 9, reservedStock: 1, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.jamdani], tags: ['jamdani', 'shari', 'saree', 'জামদানি', 'শাড়ি'], isPublished: true, isApproved: true, isFlashSale: true, isDemo: true, createdAt: '2026-10-10T10:00:00Z' },
  { id: 'p-202', sellerId: 's-2', nameEn: 'Off-White Cotton Jamdani Saree', nameBn: 'অফ-হোয়াইট কটন ঢাকাই জামদানি', descriptionEn: 'Breathable pure cotton Jamdani for summer festivals and daytime wear.', descriptionBn: 'গরমে আরামদায়ক খাঁটি সুতি অফ-হোয়াইট জামদানি।', category: 'jamdani_clothing', price: 3800, stock: 5, reservedStock: 1, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.jamdani], tags: ['cotton', 'jamdani', 'saree', 'কটন'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-11T10:00:00Z' },
  { id: 'p-203', sellerId: 's-2', nameEn: 'Jamdani Woven Dupatta (Orna)', nameBn: 'তাঁতের জামদানি ওড়না', descriptionEn: 'Full 2.5-meter handloom dupatta with gold zari border.', descriptionBn: 'সোনালী পাড়ের আড়াই গজ হাতে বোনা জামদানি ওড়না।', category: 'jamdani_clothing', price: 1450, stock: 16, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.hero], tags: ['orna', 'dupatta', 'jamdani', 'ওড়না'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-12T10:00:00Z' },
  { id: 'p-204', sellerId: 's-2', nameEn: 'Muslin Unstitched 3-Piece Set', nameBn: 'মসলিন আনস্টিচড থ্রি-পিস সেট', descriptionEn: 'Soft Narayanganj muslin kameez with embroidered floral yoke.', descriptionBn: 'নারায়ণগঞ্জের নরম মসলিন থ্রি-পিস ও সূচিকর্ম নকশা।', category: 'jamdani_clothing', price: 2950, stock: 11, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.jamdani], tags: ['muslin', 'three piece', 'মসলিন'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-13T10:00:00Z' },

  // Shop 3: Nusrat's Craft (Chattogram)
  { id: 'p-301', sellerId: 's-3', nameEn: 'Alpana Terracotta Necklace & Jhumka Set', nameBn: 'আলপনা টেরাকোটা মালা ও ঝুমকা সেট', descriptionEn: 'Hand-sculpted clay necklace painted in maroon, ochre gold, and forest green.', descriptionBn: 'মেরুন, সোনালী ও সবুজ রঙে হাতে আঁকা মাটির নেকলেস ও ঝুমকা।', category: 'crafts', price: 690, compareAtPrice: 820, stock: 14, reservedStock: 1, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.terracotta], tags: ['terracotta', 'jewelry', 'jhumka', 'গহনা', 'মাটি'], isPublished: true, isApproved: true, isFlashSale: true, isDemo: true, createdAt: '2026-10-10T11:00:00Z' },
  { id: 'p-302', sellerId: 's-3', nameEn: 'Painted Clay Choker & Bangles', nameBn: 'হাতে আঁকা মাটির চোকার ও চুড়ি', descriptionEn: 'Lightweight waterproof-sealed clay choker with matching folk bangles.', descriptionBn: 'ওয়াটারপ্রুফ কোটেড হালকা মাটির চোকার ও এক জোড়া চুড়ি।', category: 'crafts', price: 540, stock: 4, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.terracotta], tags: ['choker', 'clay', 'bangles', 'চোকার'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-11T11:00:00Z' },
  { id: 'p-303', sellerId: 's-3', nameEn: 'Folk Motif Terracotta Flower Vase', nameBn: 'লোকজ নকশার টেরাকোটা ফুলদানি', descriptionEn: 'Kiln-fired decorative tabletop pot with hand-drawn Bengali folk border.', descriptionBn: 'ঐতিহ্যবাহী নকশা আঁকা পোড়ামাটির টেবিল ফুলদানি।', category: 'crafts', price: 780, stock: 12, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.hero], tags: ['vase', 'pottery', 'terracotta', 'ফুলদানি'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-12T11:00:00Z' },
  { id: 'p-304', sellerId: 's-3', nameEn: 'Jute & Terracotta Wall Hanging', nameBn: 'পাট ও মাটির দেয়াল সজ্জা', descriptionEn: 'Hand-braided golden jute hanger adorned with miniature clay bells.', descriptionBn: 'সোনালী পাটের বুননে মাটির ঘণ্টিযুক্ত দেয়াল সজ্জা।', category: 'crafts', price: 620, stock: 15, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.terracotta], tags: ['jute', 'wall hanging', 'পাট'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-13T11:00:00Z' },

  // Shop 4: Fatima's Pickles (Khulna)
  { id: 'p-401', sellerId: 's-4', nameEn: 'Sun-Cured Kashmiri Mango Aachar (500g)', nameBn: 'রোদে শুকানো আমের টক-ঝাল আচার (৫০০ গ্রাম)', descriptionEn: 'Pure ghani mustard oil mango pickle with roasted panch phoron spices.', descriptionBn: 'ঘানি ভাঙা সরিষার তেল ও ভাজা পাঁচফোড়নে তৈরি আমের আচার।', category: 'pickles_spices', price: 420, compareAtPrice: 490, stock: 24, reservedStock: 2, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.pickleSpice], tags: ['achar', 'aachar', 'mango', 'আচার', 'আম'], isPublished: true, isApproved: true, isFlashSale: true, isDemo: true, createdAt: '2026-10-10T12:00:00Z' },
  { id: 'p-402', sellerId: 's-4', nameEn: 'Sweet & Tangy Jolpai Olive Pickle (500g)', nameBn: 'টক-মিষ্টি জলপাইয়ের আচার (৫০০ গ্রাম)', descriptionEn: 'Khulna winter olives slow-simmered with date jaggery and chili flakes.', descriptionBn: 'খেজুর গুড় ও ভাজা মরিচে তৈরি জলপাই আচার।', category: 'pickles_spices', price: 390, stock: 16, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.pickleSpice], tags: ['jolpai', 'olive', 'achar', 'জলপাই'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-11T12:00:00Z' },
  { id: 'p-403', sellerId: 's-4', nameEn: 'Whole Garlic & Naga Chili Pickle (400g)', nameBn: 'আস্ত রসুন ও নাগা মরিচের আচার (৪০০ গ্রাম)', descriptionEn: 'Fiery roasted garlic cloves pickled in cold-pressed mustard oil.', descriptionBn: 'সরিষার তেলে ভাজা আস্ত রসুন ও নাগা মরিচের ঝাল আচার।', category: 'pickles_spices', price: 450, stock: 7, reservedStock: 2, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.pickleSpice], tags: ['garlic', 'naga', 'roshun', 'রসুন'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-12T12:00:00Z' },
  { id: 'p-404', sellerId: 's-4', nameEn: 'Tamarind Boroi Sweet Chutney (400g)', nameBn: 'তেঁতুল ও বরইয়ের টক-মিষ্টি আচার (৪০০ গ্রাম)', descriptionEn: 'Sun-dried jujube and tamarind blended with roasted cumin.', descriptionBn: 'ভাজা জিরা ও শুকনো বরইয়ের ঐতিহ্যবাহী আচার।', category: 'pickles_spices', price: 360, stock: 19, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.pickleSpice], tags: ['boroi', 'tetul', 'বরই'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-13T12:00:00Z' },

  // Shop 5: Tanvir's Spice House (Sylhet)
  { id: 'p-501', sellerId: 's-5', nameEn: 'Sylheti Shatkora Beef Masala (200g)', nameBn: 'সিলেটি সাতকরা গরুর মাংসের মসলা (২০০ গ্রাম)', descriptionEn: 'Aromatic sun-dried shatkora citrus blended with roasted whole spices.', descriptionBn: 'রোদে শুকানো সাতকরা ও বাছাইকৃত গরম মসলার ঘ্রাণযুক্ত মিক্স।', category: 'pickles_spices', price: 310, stock: 30, reservedStock: 1, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.pickleSpice], tags: ['shatkora', 'mosla', 'spice', 'সাতকরা', 'মসলা'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-10T13:00:00Z' },
  { id: 'p-502', sellerId: 's-5', nameEn: 'Pure Hill Turmeric Powder (500g)', nameBn: 'খাঁটি পাহাড়ি হলুদ গুঁড়া (৫০০ গ্রাম)', descriptionEn: 'Single-origin high-curcumin turmeric with zero artificial color.', descriptionBn: 'কোনো রং বা ভেজাল ছাড়া খাঁটি পাহাড়ি হলুদ গুঁড়া।', category: 'pickles_spices', price: 290, stock: 25, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.pickleSpice], tags: ['holud', 'turmeric', 'হলুদ'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-11T13:00:00Z' },
  { id: 'p-503', sellerId: 's-5', nameEn: 'Roasted Panch Phoron Blend (250g)', nameBn: 'ভাজা পাঁচফোড়ন স্পেশাল প্যাক (২৫০ গ্রাম)', descriptionEn: 'Balanced five-spice whole seed blend cleaned and hand-sorted.', descriptionBn: 'বাছাইকৃত পাঁচটি আস্ত মসলার সুগন্ধি পাঁচফোড়ন।', category: 'pickles_spices', price: 210, stock: 28, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.pickleSpice], tags: ['panch phoron', 'পাঁচফোড়ন'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-12T13:00:00Z' },
  { id: 'p-504', sellerId: 's-5', nameEn: 'Mezbani Garam Masala Tin (200g)', nameBn: 'মেজবানি স্পেশাল গরম মসলা (২০০ গ্রাম)', descriptionEn: 'Traditional stone-milled spice mix for rich festive curries.', descriptionBn: 'ঐতিহ্যবাহী মেজবানি রান্নার জন্য হাতে ভাঙা গরম মসলা।', category: 'pickles_spices', price: 350, stock: 17, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.pickleSpice], tags: ['mezbani', 'garam masala', 'মেজবানি'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-13T13:00:00Z' },

  // Shop 6: Rahim's Tailoring (Dhaka)
  { id: 'p-601', sellerId: 's-6', nameEn: 'Hand-Stitched Nakshi Cotton Panjabi', nameBn: 'হাতে সেলাই নকশি কটন পাঞ্জাবি', descriptionEn: 'Pure breathable Dhaka cotton panjabi with subtle kantha placket stitching.', descriptionBn: 'খাঁটি সুতি কাপড়ে নকশিকাঁথা ফোঁড়ের পাঞ্জাবি।', category: 'tailoring', price: 1650, stock: 12, reservedStock: 1, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.jamdani], tags: ['panjabi', 'kantha', 'পাঞ্জাবি'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-10T14:00:00Z' },
  { id: 'p-602', sellerId: 's-6', nameEn: 'Custom Jamdani-Trimmed Saree Blouse', nameBn: 'জামদানি পাড় দেওয়া কাস্টম শাড়ি ব্লাউজ', descriptionEn: 'Tailored cotton-lined festive blouse with custom sleeve measurements.', descriptionBn: 'সুতি আস্তরসহ কাস্টম মাপের উৎসবের ব্লাউজ।', category: 'tailoring', price: 850, stock: 15, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.jamdani], tags: ['blouse', 'tailoring', 'ব্লাউজ'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-11T14:00:00Z' },
  { id: 'p-603', sellerId: 's-6', nameEn: 'Handloom Fatua with Wooden Buttons', nameBn: 'কাঠের বোতামযুক্ত তাঁতের ফতুয়া', descriptionEn: 'Everyday summer comfort fatua crafted from handloom cotton.', descriptionBn: 'গরমে আরামদায়ক তাঁতের কাপড়ের ফতুয়া।', category: 'tailoring', price: 980, stock: 10, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.hero], tags: ['fatua', 'cotton', 'ফতুয়া'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-12T14:00:00Z' },
  { id: 'p-604', sellerId: 's-6', nameEn: 'Embroidered Cushion Cover Pair', nameBn: 'নকশিকাঁথা কুশন কভার (জোড়া)', descriptionEn: 'Two 16x16 inch cotton cushion covers stitched by local artisans.', descriptionBn: '১৬×১৬ ইঞ্চি হাতে সেলাই করা এক জোড়া কুশন কভার।', category: 'tailoring', price: 720, stock: 20, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.jamdani], tags: ['cushion', 'kantha', 'কুশন'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-13T14:00:00Z' },

  // Shop 7: Sajeda's Honey (Netrokona)
  { id: 'p-701', sellerId: 's-7', nameEn: 'Raw Sundarbans & Wildflower Honey (500g)', nameBn: 'খাঁটি প্রাকৃতিক চাকের মধু (৫০০ গ্রাম)', descriptionEn: 'Unheated raw golden honey with natural pollen aroma in glass jar.', descriptionBn: 'কোনো তাপ বা চিনি ছাড়া সংগৃহীত খাঁটি প্রাকৃতিক মধু।', category: 'honey_farm', price: 720, compareAtPrice: 800, stock: 20, reservedStock: 1, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.honeyBakery], tags: ['modhu', 'honey', 'raw', 'মধু'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-10T15:00:00Z' },
  { id: 'p-702', sellerId: 's-7', nameEn: 'Mustard Blossom Honey (1kg)', nameBn: 'সরিষা ফুলের খাঁটি মধু (১ কেজি)', descriptionEn: 'Creamy winter mustard flower honey harvested in Netrokona.', descriptionBn: 'নেত্রকোণার শীতকালীন সরিষা ফুলের ঘন মধু।', category: 'honey_farm', price: 1050, stock: 14, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.honeyBakery], tags: ['mustard', 'modhu', 'সরিষা মধু'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-11T15:00:00Z' },
  { id: 'p-703', sellerId: 's-7', nameEn: 'Honey & Black Seed Wellness Jar (350g)', nameBn: 'কালিজিরা ও মধুর মিক্স জার (৩৫০ গ্রাম)', descriptionEn: 'Raw blossom honey infused with crushed black cumin seeds.', descriptionBn: 'খাঁটি মধু ও বাছাইকৃত কালিজিরার স্বাস্থ্যকর মিশ্রণ।', category: 'honey_farm', price: 590, stock: 12, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.hero], tags: ['kalojira', 'honey', 'কালিজিরা'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-12T15:00:00Z' },
  { id: 'p-704', sellerId: 's-7', nameEn: 'Raw Honeycomb Chunk Jar (300g)', nameBn: 'মৌচাকসহ খাঁটি মধু (৩০০ গ্রাম)', descriptionEn: 'Natural wax honeycomb cut fresh and submerged in wildflower honey.', descriptionBn: 'আস্ত মৌচাকসহ তাজা কাটা চাকের মধু।', category: 'honey_farm', price: 680, stock: 5, reservedStock: 1, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.honeyBakery], tags: ['honeycomb', 'modhu', 'মৌচাক'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-13T15:00:00Z' },

  // Shop 8: Karim's Handmade Tech Accessories (Rajshahi)
  { id: 'p-801', sellerId: 's-8', nameEn: 'Carved Teak Smartphone Stand', nameBn: 'খোদাইকৃত সেগুন কাঠের ফোন স্ট্যান্ড', descriptionEn: 'Ergonomic desktop phone dock with charging cable slot and floral relief carving.', descriptionBn: 'চার্জিং স্লট ও ঐতিহ্যবাহী নকশা খোদাই করা সেগুন কাঠের ফোন স্ট্যান্ড।', category: 'home_accessories', price: 580, compareAtPrice: 680, stock: 19, reservedStock: 1, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.woodTech], tags: ['phone stand', 'wood', 'tech', 'ফোন স্ট্যান্ড', 'কাঠ'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-10T16:00:00Z' },
  { id: 'p-802', sellerId: 's-8', nameEn: 'Wooden 4-Slot Cable Organizer Block', nameBn: 'কাঠের ৪-স্লট ক্যাবল অর্গানাইজার', descriptionEn: 'Weighted mahogany desk block that keeps USB-C and charger cables tangle-free.', descriptionBn: 'ডেস্কের চার্জার ও ডেটা ক্যাবল গুছিয়ে রাখার মেহগনি কাঠের অর্গানাইজার।', category: 'home_accessories', price: 420, stock: 16, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.woodTech], tags: ['cable', 'organizer', 'desk', 'ক্যাবল'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-11T16:00:00Z' },
  { id: 'p-803', sellerId: 's-8', nameEn: 'Minimalist Teak Laptop Riser', nameBn: 'সেগুন কাঠের ল্যাপটপ রাইজার', descriptionEn: 'Ventilated handcrafted wooden stand for 13–16 inch laptops.', descriptionBn: '১৩ থেকে ১৬ ইঞ্চি ল্যাপটপের জন্য বাতাস চলাচলযোগ্য কাঠের স্ট্যান্ড।', category: 'home_accessories', price: 1490, stock: 8, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.woodTech], tags: ['laptop', 'stand', 'ল্যাপটপ'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-12T16:00:00Z' },
  { id: 'p-804', sellerId: 's-8', nameEn: 'Handcrafted Headphone & Watch Valet', nameBn: 'কাঠের হেডফোন ও ঘড়ি স্ট্যান্ড', descriptionEn: 'Clean desk organizer combining headphone arc and carved watch tray.', descriptionBn: 'হেডফোন ও হাতঘড়ি রাখার সুন্দর ডেস্ক অর্গানাইজার।', category: 'home_accessories', price: 1120, stock: 11, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.woodTech], tags: ['headphone', 'watch', 'desk'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-13T16:00:00Z' },

  // Shop 9: Jamal's Woodwork (Mymensingh)
  { id: 'p-901', sellerId: 's-9', nameEn: 'Hand-Finished Teak Serving Tray', nameBn: 'সেগুন কাঠের সার্ভিং ট্রে', descriptionEn: 'Food-safe beeswax-finished solid teak tray with carved side handles.', descriptionBn: 'খাঁটি বিসওয়াক্স পলিশ করা মজবুত সেগুন কাঠের সার্ভিং ট্রে।', category: 'crafts', price: 1250, stock: 13, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.woodTech], tags: ['tray', 'wood', 'ট্রে', 'কাঠ'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-10T17:00:00Z' },
  { id: 'p-902', sellerId: 's-9', nameEn: '7-Chamber Wooden Spice Box (Mosladani)', nameBn: '৭-খোপের কাঠের মসলাদানি', descriptionEn: 'Traditional kitchen masala box carved with lid and tiny wooden spoon.', descriptionBn: 'ঢাকনা ও কাঠের চামচসহ ঐতিহ্যবাহী ৭-খোপের মসলাদানি।', category: 'crafts', price: 980, stock: 9, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.woodTech], tags: ['spice box', 'mosladani', 'মসলাদানি'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-11T17:00:00Z' },
  { id: 'p-903', sellerId: 's-9', nameEn: 'Solid Wood Cutting & Cheese Board', nameBn: 'কাঠের কাটিং ও সার্ভিং বোর্ড', descriptionEn: 'Thick oiled hardwood chopping board resistant to knife grooves.', descriptionBn: 'মজবুত কাঠের কাটিং ও সার্ভিং বোর্ড।', category: 'crafts', price: 790, stock: 14, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.woodTech], tags: ['cutting board', 'kitchen'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-12T17:00:00Z' },
  { id: 'p-904', sellerId: 's-9', nameEn: 'Carved Tea Coaster Set (6 pcs)', nameBn: 'খোদাই করা কাঠের কোস্টার সেট (৬ পিস)', descriptionEn: 'Floral-carved wooden coasters with neat tabletop storage rack.', descriptionBn: 'স্ট্যান্ডসহ ৬ পিস ফুলেল নকশার কাঠের চা-কোস্টার।', category: 'crafts', price: 460, stock: 21, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.hero], tags: ['coaster', 'tea', 'কোস্টার'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-13T17:00:00Z' },

  // Shop 10: Shilpi's Bakery (Barishal)
  { id: 'p-1001', sellerId: 's-10', nameEn: 'Cardamom Butter Cookies Tin (400g)', nameBn: 'এলাচ বাটার কুকিজ টিন (৪০০ গ্রাম)', descriptionEn: 'Melt-in-mouth homemade butter cookies fragrant with green cardamom.', descriptionBn: 'খাঁটি মাখন ও সবুজ এলাচের ঘ্রাণে ঘরে বেক করা কুকিজ।', category: 'bakery', price: 440, stock: 17, reservedStock: 1, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.honeyBakery], tags: ['cookies', 'bakery', 'biscuit', 'কুকিজ', 'বেকারি'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-10T18:00:00Z' },
  { id: 'p-1002', sellerId: 's-10', nameEn: 'Khejur Gur Date-Jaggery Pound Cake (500g)', nameBn: 'খেজুর গুড়ের পাউন্ড কেক (৫০০ গ্রাম)', descriptionEn: 'Moist tea-time loaf sweetened naturally with Barishal date jaggery.', descriptionBn: 'বরিশালের খাঁটি খেজুর গুড়ে বেক করা নরম পাউন্ড কেক।', category: 'bakery', price: 560, stock: 11, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.honeyBakery], tags: ['cake', 'gur', 'কেক'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-11T18:00:00Z' },
  { id: 'p-1003', sellerId: 's-10', nameEn: 'Roasted Peanut & Sesame Biscuits (350g)', nameBn: 'বাদাম ও তিলের মচমচে বিস্কুট (৩৫০ গ্রাম)', descriptionEn: 'Low-sugar whole-wheat tea biscuits topped with roasted sesame.', descriptionBn: 'কম চিনির আটা, বাদাম ও ভাজা তিলে তৈরি বিস্কুট।', category: 'bakery', price: 340, stock: 22, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.honeyBakery], tags: ['biscuit', 'sesame', 'বিস্কুট'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-12T18:00:00Z' },
  { id: 'p-1004', sellerId: 's-10', nameEn: 'Dry Fruit Festive Brownie Box (6 pcs)', nameBn: 'ড্রাই ফ্রুট ব্রাউনি বক্স (৬ পিস)', descriptionEn: 'Fudgy dark chocolate brownies studded with walnuts and raisins.', descriptionBn: 'আখরোট ও কিশমিশসহ ঘরে তৈরি চকলেট ব্রাউনি।', category: 'bakery', price: 620, stock: 9, reservedStock: 0, lowStockThreshold: 5, restockIncrement: 5, photos: [IMAGES.honeyBakery], tags: ['brownie', 'chocolate', 'ব্রাউনি'], isPublished: true, isApproved: true, isFlashSale: false, isDemo: true, createdAt: '2026-10-13T18:00:00Z' },
];

export const INITIAL_RESELLER_INVITES: ResellerInvite[] = [
  {
    id: 'inv-1', sellerId: 's-2', token: 'KUTIRO-INV-2026-AYESHA',
    commissionRate: 0.10, expiresAt: '2027-06-30T23:59:59Z',
    usedBy: null, usedAt: null, isRevoked: false, isDemo: true, createdAt: '2026-11-20T09:00:00Z',
  },
  {
    id: 'inv-2', sellerId: 's-1', token: 'KUTIRO-INV-2026-RINA',
    commissionRate: 0.08, expiresAt: '2027-06-30T23:59:59Z',
    usedBy: 'u-reseller-1', usedAt: '2026-11-01T10:00:00Z', isRevoked: false, isDemo: true, createdAt: '2026-10-25T09:00:00Z',
  },
  {
    id: 'inv-3', sellerId: 's-3', token: 'KUTIRO-INV-EXPIRED',
    commissionRate: 0.08, expiresAt: '2026-01-01T00:00:00Z',
    usedBy: null, usedAt: null, isRevoked: false, isDemo: true, createdAt: '2025-12-01T09:00:00Z',
  },
];

export const INITIAL_RESELLERS: Reseller[] = [
  {
    id: 'res-1', profileId: 'u-reseller-1', sellerId: 's-1', inviteId: 'inv-2',
    referralCode: 'MIM-RINA-01', resellerName: 'Mim Akter (Reseller)', resellerEmail: 'reseller1@kutiro.demo',
    commissionRate: 0.08, isApproved: true, isDemo: true, createdAt: '2026-11-01T10:00:00Z',
  },
  {
    id: 'res-2', profileId: 'u-reseller-1', sellerId: 's-2', inviteId: null,
    referralCode: 'MIM-AYESHA-02', resellerName: 'Mim Akter (Reseller)', resellerEmail: 'reseller1@kutiro.demo',
    commissionRate: 0.10, isApproved: true, isDemo: true, createdAt: '2026-11-05T10:00:00Z',
  },
];

// 16 Synthetic Orders spanning all 10 shops & order/payment states
export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-1', orderNumber: 'KT-261125-A101', sellerId: 's-1', buyerId: 'u-buyer-1', customerId: 'cust-1', resellerId: 'res-1',
    status: 'delivered', source: 'storefront', customerName: 'Nadia Rahman', customerPhone: '01711000101',
    customerAddress: 'House 12, Road 4, Banani, Dhaka', buyerDistrict: 'Dhaka', sellerDistrictSnapshot: 'Dhaka',
    deliveryMethod: 'self_delivery', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 70, itemSubtotal: 960, grandTotal: 1030,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0.08, idempotencyKey: 'seed-ord-1',
    stockDeducted: true, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-1', orderId: 'ord-1', productId: 'p-101', productNameEn: 'Nokshi Pitha Gift Box (12 pcs)', productNameBn: 'নকশি পিঠা গিফট বক্স (১২ পিস)', unitPrice: 480, quantity: 2, lineTotal: 960 }],
    events: [
      { id: 'oe-1', orderId: 'ord-1', actorId: 'u-buyer-1', actorRole: 'buyer', fromStatus: null, toStatus: 'placed', note: 'Placed online (Demo)', createdAt: '2026-11-25T10:00:00Z' },
      { id: 'oe-2', orderId: 'ord-1', actorId: 'u-seller-1', actorRole: 'seller', fromStatus: 'placed', toStatus: 'delivered', note: 'Delivered in Dhaka (Demo)', createdAt: '2026-11-26T15:00:00Z' },
    ],
    createdAt: '2026-11-25T10:00:00Z', updatedAt: '2026-11-26T15:00:00Z',
  },
  {
    id: 'ord-2', orderNumber: 'KT-261126-B202', sellerId: 's-2', buyerId: 'u-buyer-1', customerId: 'cust-2', resellerId: 'res-2',
    status: 'delivered', source: 'storefront', customerName: 'Nadia Rahman', customerPhone: '01711000101',
    customerAddress: 'House 12, Road 4, Banani, Dhaka', buyerDistrict: 'Dhaka', sellerDistrictSnapshot: 'Narayanganj',
    deliveryMethod: 'courier', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 120, itemSubtotal: 4650, grandTotal: 4770,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0.10, idempotencyKey: 'seed-ord-2',
    stockDeducted: true, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-2', orderId: 'ord-2', productId: 'p-201', productNameEn: 'Crimson Gold Half-Silk Dhakai Jamdani', productNameBn: 'লাল-সোনালী হাফ-সিল্ক ঢাকাই জামদানি শাড়ি', unitPrice: 4650, quantity: 1, lineTotal: 4650 }],
    events: [
      { id: 'oe-3', orderId: 'ord-2', actorId: 'u-buyer-1', actorRole: 'buyer', fromStatus: null, toStatus: 'placed', note: 'Placed online (Demo)', createdAt: '2026-11-26T09:00:00Z' },
      { id: 'oe-4', orderId: 'ord-2', actorId: 'u-seller-2', actorRole: 'seller', fromStatus: 'shipped', toStatus: 'delivered', note: 'Delivered via courier (Demo)', createdAt: '2026-11-28T13:00:00Z' },
    ],
    createdAt: '2026-11-26T09:00:00Z', updatedAt: '2026-11-28T13:00:00Z',
  },
  {
    id: 'ord-3', orderNumber: 'KT-261128-C303', sellerId: 's-1', buyerId: null, customerId: 'cust-3', resellerId: null,
    status: 'placed', source: 'facebook_chat', customerName: 'Sharmin Akter (FB Chat)', customerPhone: '01755000303',
    customerAddress: 'Block C, Lalmatia, Dhaka', buyerDistrict: 'Dhaka', sellerDistrictSnapshot: 'Dhaka',
    deliveryMethod: 'self_delivery', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 70, itemSubtotal: 840, grandTotal: 910,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-3',
    stockDeducted: false, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-3', orderId: 'ord-3', productId: 'p-102', productNameEn: 'Patishapta Pitha (8 pcs)', productNameBn: 'ক্ষীরসা পাটিসাপটা পিঠা (৮ পিস)', unitPrice: 420, quantity: 2, lineTotal: 840 }],
    events: [{ id: 'oe-5', orderId: 'ord-3', actorId: 'u-seller-1', actorRole: 'seller', fromStatus: null, toStatus: 'placed', note: 'Entered from Facebook inbox (buyer_id=null)', createdAt: '2026-11-28T11:30:00Z' }],
    createdAt: '2026-11-28T11:30:00Z', updatedAt: '2026-11-28T11:30:00Z',
  },
  {
    id: 'ord-4', orderNumber: 'KT-261129-D404', sellerId: 's-3', buyerId: 'u-buyer-3', customerId: 'cust-4', resellerId: null,
    status: 'shipped', source: 'storefront', customerName: 'Tasnim Jahan', customerPhone: '01911000103',
    customerAddress: 'Agrabad Access Road, Chattogram', buyerDistrict: 'Chattogram', sellerDistrictSnapshot: 'Chattogram',
    deliveryMethod: 'courier', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 70, itemSubtotal: 690, grandTotal: 760,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-4',
    stockDeducted: false, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-4', orderId: 'ord-4', productId: 'p-301', productNameEn: 'Alpana Terracotta Necklace & Jhumka Set', productNameBn: 'আলপনা টেরাকোটা মালা ও ঝুমকা সেট', unitPrice: 690, quantity: 1, lineTotal: 690 }],
    events: [{ id: 'oe-6', orderId: 'ord-4', actorId: 'u-seller-3', actorRole: 'seller', fromStatus: 'processing', toStatus: 'shipped', note: 'Dispatched with local courier', createdAt: '2026-11-29T12:00:00Z' }],
    createdAt: '2026-11-29T08:00:00Z', updatedAt: '2026-11-29T12:00:00Z',
  },
  {
    id: 'ord-5', orderNumber: 'KT-261129-E505', sellerId: 's-4', buyerId: 'u-buyer-2', customerId: 'cust-5', resellerId: null,
    status: 'confirmed', source: 'storefront', customerName: 'Farhan Kabir', customerPhone: '01811000102',
    customerAddress: 'Chashara, Narayanganj', buyerDistrict: 'Narayanganj', sellerDistrictSnapshot: 'Khulna',
    deliveryMethod: 'courier', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 120, itemSubtotal: 840, grandTotal: 960,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-5',
    stockDeducted: false, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-5', orderId: 'ord-5', productId: 'p-401', productNameEn: 'Sun-Cured Kashmiri Mango Aachar (500g)', productNameBn: 'রোদে শুকানো আমের টক-ঝাল আচার (৫০০ গ্রাম)', unitPrice: 420, quantity: 2, lineTotal: 840 }],
    events: [{ id: 'oe-7', orderId: 'ord-5', actorId: 'u-seller-4', actorRole: 'seller', fromStatus: 'placed', toStatus: 'confirmed', note: 'Order confirmed', createdAt: '2026-11-29T14:00:00Z' }],
    createdAt: '2026-11-29T10:00:00Z', updatedAt: '2026-11-29T14:00:00Z',
  },
  {
    id: 'ord-6', orderNumber: 'KT-261124-F606', sellerId: 's-5', buyerId: 'u-buyer-4', customerId: 'cust-6', resellerId: null,
    status: 'delivered', source: 'storefront', customerName: 'Mahmudul Hasan', customerPhone: '01611000104',
    customerAddress: 'Amberkhana, Sylhet', buyerDistrict: 'Sylhet', sellerDistrictSnapshot: 'Sylhet',
    deliveryMethod: 'pickup', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 0, itemSubtotal: 600, grandTotal: 600,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-6',
    stockDeducted: true, stockReleased: false, isDemo: true,
    items: [
      { id: 'oi-6', orderId: 'ord-6', productId: 'p-501', productNameEn: 'Sylheti Shatkora Beef Masala (200g)', productNameBn: 'সিলেটি সাতকরা গরুর মাংসের মসলা (২০০ গ্রাম)', unitPrice: 310, quantity: 1, lineTotal: 310 },
      { id: 'oi-7', orderId: 'ord-6', productId: 'p-502', productNameEn: 'Pure Hill Turmeric Powder (500g)', productNameBn: 'খাঁটি পাহাড়ি হলুদ গুঁড়া (৫০০ গ্রাম)', unitPrice: 290, quantity: 1, lineTotal: 290 },
    ],
    events: [{ id: 'oe-8', orderId: 'ord-6', actorId: 'u-seller-5', actorRole: 'seller', fromStatus: 'confirmed', toStatus: 'delivered', note: 'Picked up at shop', createdAt: '2026-11-24T17:00:00Z' }],
    createdAt: '2026-11-24T11:00:00Z', updatedAt: '2026-11-24T17:00:00Z',
  },
  {
    id: 'ord-7', orderNumber: 'KT-261127-G707', sellerId: 's-6', buyerId: 'u-buyer-1', customerId: 'cust-7', resellerId: null,
    status: 'processing', source: 'whatsapp', customerName: 'Nadia Rahman', customerPhone: '01711000101',
    customerAddress: 'House 12, Road 4, Banani, Dhaka', buyerDistrict: 'Dhaka', sellerDistrictSnapshot: 'Dhaka',
    deliveryMethod: 'courier', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 70, itemSubtotal: 1650, grandTotal: 1720,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-7',
    stockDeducted: false, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-8', orderId: 'ord-7', productId: 'p-601', productNameEn: 'Hand-Stitched Nakshi Cotton Panjabi', productNameBn: 'হাতে সেলাই নকশি কটন পাঞ্জাবি', unitPrice: 1650, quantity: 1, lineTotal: 1650 }],
    events: [{ id: 'oe-9', orderId: 'ord-7', actorId: 'u-seller-6', actorRole: 'seller', fromStatus: 'confirmed', toStatus: 'processing', note: 'Tailoring finishing in progress', createdAt: '2026-11-27T16:00:00Z' }],
    createdAt: '2026-11-27T09:00:00Z', updatedAt: '2026-11-27T16:00:00Z',
  },
  {
    id: 'ord-8', orderNumber: 'KT-261123-H808', sellerId: 's-7', buyerId: 'u-buyer-5', customerId: 'cust-8', resellerId: null,
    status: 'delivered', source: 'storefront', customerName: 'Sumaiya Akter', customerPhone: '01711000105',
    customerAddress: 'Upashahar, Rajshahi', buyerDistrict: 'Rajshahi', sellerDistrictSnapshot: 'Netrokona',
    deliveryMethod: 'courier', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 120, itemSubtotal: 1050, grandTotal: 1170,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-8',
    stockDeducted: true, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-9', orderId: 'ord-8', productId: 'p-702', productNameEn: 'Mustard Blossom Honey (1kg)', productNameBn: 'সরিষা ফুলের খাঁটি মধু (১ কেজি)', unitPrice: 1050, quantity: 1, lineTotal: 1050 }],
    events: [{ id: 'oe-10', orderId: 'ord-8', actorId: 'u-seller-7', actorRole: 'seller', fromStatus: 'shipped', toStatus: 'delivered', note: 'Delivered safely', createdAt: '2026-11-25T15:00:00Z' }],
    createdAt: '2026-11-23T08:30:00Z', updatedAt: '2026-11-25T15:00:00Z',
  },
  {
    id: 'ord-9', orderNumber: 'KT-261128-I909', sellerId: 's-8', buyerId: 'u-buyer-5', customerId: 'cust-9', resellerId: null,
    status: 'delivered', source: 'storefront', customerName: 'Sumaiya Akter', customerPhone: '01711000105',
    customerAddress: 'Upashahar, Rajshahi', buyerDistrict: 'Rajshahi', sellerDistrictSnapshot: 'Rajshahi',
    deliveryMethod: 'self_delivery', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 70, itemSubtotal: 1000, grandTotal: 1070,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-9',
    stockDeducted: true, stockReleased: false, isDemo: true,
    items: [
      { id: 'oi-10', orderId: 'ord-9', productId: 'p-801', productNameEn: 'Carved Teak Smartphone Stand', productNameBn: 'খোদাইকৃত সেগুন কাঠের ফোন স্ট্যান্ড', unitPrice: 580, quantity: 1, lineTotal: 580 },
      { id: 'oi-11', orderId: 'ord-9', productId: 'p-802', productNameEn: 'Wooden 4-Slot Cable Organizer Block', productNameBn: 'কাঠের ৪-স্লট ক্যাবল অর্গানাইজার', unitPrice: 420, quantity: 1, lineTotal: 420 },
    ],
    events: [{ id: 'oe-11', orderId: 'ord-9', actorId: 'u-seller-8', actorRole: 'seller', fromStatus: 'shipped', toStatus: 'delivered', note: 'Same-district hand delivery', createdAt: '2026-11-29T16:00:00Z' }],
    createdAt: '2026-11-28T09:00:00Z', updatedAt: '2026-11-29T16:00:00Z',
  },
  {
    id: 'ord-10', orderNumber: 'KT-261122-J010', sellerId: 's-9', buyerId: 'u-buyer-2', customerId: 'cust-10', resellerId: null,
    status: 'delivered', source: 'storefront', customerName: 'Farhan Kabir', customerPhone: '01811000102',
    customerAddress: 'Chashara, Narayanganj', buyerDistrict: 'Narayanganj', sellerDistrictSnapshot: 'Mymensingh',
    deliveryMethod: 'courier', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 120, itemSubtotal: 1250, grandTotal: 1370,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-10',
    stockDeducted: true, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-12', orderId: 'ord-10', productId: 'p-901', productNameEn: 'Hand-Finished Teak Serving Tray', productNameBn: 'সেগুন কাঠের সার্ভিং ট্রে', unitPrice: 1250, quantity: 1, lineTotal: 1250 }],
    events: [{ id: 'oe-12', orderId: 'ord-10', actorId: 'u-seller-9', actorRole: 'seller', fromStatus: 'shipped', toStatus: 'delivered', note: 'Delivered', createdAt: '2026-11-24T12:00:00Z' }],
    createdAt: '2026-11-22T10:00:00Z', updatedAt: '2026-11-24T12:00:00Z',
  },
  {
    id: 'ord-11', orderNumber: 'KT-261129-K111', sellerId: 's-10', buyerId: 'u-buyer-3', customerId: 'cust-11', resellerId: null,
    status: 'placed', source: 'facebook_live', customerName: 'Tasnim Jahan', customerPhone: '01911000103',
    customerAddress: 'Agrabad Access Road, Chattogram', buyerDistrict: 'Chattogram', sellerDistrictSnapshot: 'Barishal',
    deliveryMethod: 'courier', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 120, itemSubtotal: 440, grandTotal: 560,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-11',
    stockDeducted: false, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-13', orderId: 'ord-11', productId: 'p-1001', productNameEn: 'Cardamom Butter Cookies Tin (400g)', productNameBn: 'এলাচ বাটার কুকিজ টিন (৪০০ গ্রাম)', unitPrice: 440, quantity: 1, lineTotal: 440 }],
    events: [{ id: 'oe-13', orderId: 'ord-11', actorId: 'u-seller-10', actorRole: 'seller', fromStatus: null, toStatus: 'placed', note: 'Captured from Facebook Live comment', createdAt: '2026-11-29T19:00:00Z' }],
    createdAt: '2026-11-29T19:00:00Z', updatedAt: '2026-11-29T19:00:00Z',
  },
  {
    id: 'ord-12', orderNumber: 'KT-261121-L112', sellerId: 's-2', buyerId: 'u-buyer-3', customerId: 'cust-12', resellerId: null,
    status: 'return_requested', source: 'storefront', customerName: 'Tasnim Jahan', customerPhone: '01911000103',
    customerAddress: 'Agrabad Access Road, Chattogram', buyerDistrict: 'Chattogram', sellerDistrictSnapshot: 'Narayanganj',
    deliveryMethod: 'courier', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 120, itemSubtotal: 3800, grandTotal: 3920,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-12',
    stockDeducted: true, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-14', orderId: 'ord-12', productId: 'p-202', productNameEn: 'Off-White Cotton Jamdani Saree', productNameBn: 'অফ-হোয়াইট কটন ঢাকাই জামদানি', unitPrice: 3800, quantity: 1, lineTotal: 3800 }],
    events: [{ id: 'oe-14', orderId: 'ord-12', actorId: 'u-buyer-3', actorRole: 'buyer', fromStatus: 'delivered', toStatus: 'return_requested', note: 'Color shade slightly lighter than expected', createdAt: '2026-11-28T10:00:00Z' }],
    createdAt: '2026-11-21T10:00:00Z', updatedAt: '2026-11-28T10:00:00Z',
  },
  {
    id: 'ord-13', orderNumber: 'KT-261120-M113', sellerId: 's-4', buyerId: 'u-buyer-4', customerId: 'cust-13', resellerId: null,
    status: 'delivered', source: 'storefront', customerName: 'Mahmudul Hasan', customerPhone: '01611000104',
    customerAddress: 'Amberkhana, Sylhet', buyerDistrict: 'Sylhet', sellerDistrictSnapshot: 'Khulna',
    deliveryMethod: 'courier', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 120, itemSubtotal: 450, grandTotal: 570,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-13',
    stockDeducted: true, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-15', orderId: 'ord-13', productId: 'p-403', productNameEn: 'Whole Garlic & Naga Chili Pickle (400g)', productNameBn: 'আস্ত রসুন ও নাগা মরিচের আচার (৪০০ গ্রাম)', unitPrice: 450, quantity: 1, lineTotal: 450 }],
    events: [{ id: 'oe-15', orderId: 'ord-13', actorId: 'u-seller-4', actorRole: 'seller', fromStatus: 'shipped', toStatus: 'delivered', note: 'Delivered', createdAt: '2026-11-23T14:00:00Z' }],
    createdAt: '2026-11-20T10:00:00Z', updatedAt: '2026-11-23T14:00:00Z',
  },
  {
    id: 'ord-14', orderNumber: 'KT-261119-N114', sellerId: 's-1', buyerId: 'u-buyer-2', customerId: 'cust-14', resellerId: null,
    status: 'cancelled', source: 'storefront', customerName: 'Farhan Kabir', customerPhone: '01811000102',
    customerAddress: 'Chashara, Narayanganj', buyerDistrict: 'Narayanganj', sellerDistrictSnapshot: 'Dhaka',
    deliveryMethod: 'courier', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 120, itemSubtotal: 390, grandTotal: 510,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-14',
    stockDeducted: false, stockReleased: true, isDemo: true,
    items: [{ id: 'oi-16', orderId: 'ord-14', productId: 'p-103', productNameEn: 'Frozen Beef Samosa Pack (15 pcs)', productNameBn: 'ফ্রোজেন বিফ সমুচা প্যাক (১৫ পিস)', unitPrice: 390, quantity: 1, lineTotal: 390 }],
    events: [{ id: 'oe-16', orderId: 'ord-14', actorId: 'u-seller-1', actorRole: 'seller', fromStatus: 'placed', toStatus: 'cancelled', note: 'Buyer requested cancel; stock released once', createdAt: '2026-11-19T14:00:00Z' }],
    createdAt: '2026-11-19T11:00:00Z', updatedAt: '2026-11-19T14:00:00Z',
  },
  {
    id: 'ord-15', orderNumber: 'KT-261130-O115', sellerId: 's-7', buyerId: 'u-buyer-1', customerId: 'cust-15', resellerId: null,
    status: 'placed', source: 'storefront', customerName: 'Nadia Rahman', customerPhone: '01711000101',
    customerAddress: 'House 12, Road 4, Banani, Dhaka', buyerDistrict: 'Dhaka', sellerDistrictSnapshot: 'Netrokona',
    deliveryMethod: 'courier', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 120, itemSubtotal: 720, grandTotal: 840,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-15',
    stockDeducted: false, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-17', orderId: 'ord-15', productId: 'p-701', productNameEn: 'Raw Sundarbans & Wildflower Honey (500g)', productNameBn: 'খাঁটি প্রাকৃতিক চাকের মধু (৫০০ গ্রাম)', unitPrice: 720, quantity: 1, lineTotal: 720 }],
    events: [{ id: 'oe-17', orderId: 'ord-15', actorId: 'u-buyer-1', actorRole: 'buyer', fromStatus: null, toStatus: 'placed', note: 'bKash TrxID submitted awaiting review', createdAt: '2026-11-30T09:00:00Z' }],
    createdAt: '2026-11-30T09:00:00Z', updatedAt: '2026-11-30T09:00:00Z',
  },
  {
    id: 'ord-16', orderNumber: 'KT-261130-P116', sellerId: 's-8', buyerId: 'u-buyer-4', customerId: 'cust-16', resellerId: null,
    status: 'confirmed', source: 'storefront', customerName: 'Mahmudul Hasan', customerPhone: '01611000104',
    customerAddress: 'Amberkhana, Sylhet', buyerDistrict: 'Sylhet', sellerDistrictSnapshot: 'Rajshahi',
    deliveryMethod: 'courier', deliveryRuleVersion: 'v1-demo-2026', deliveryFee: 120, itemSubtotal: 580, grandTotal: 700,
    platformCommissionRateSnapshot: 0.05, resellerCommissionRateSnapshot: 0, idempotencyKey: 'seed-ord-16',
    stockDeducted: false, stockReleased: false, isDemo: true,
    items: [{ id: 'oi-18', orderId: 'ord-16', productId: 'p-801', productNameEn: 'Carved Teak Smartphone Stand', productNameBn: 'খোদাইকৃত সেগুন কাঠের ফোন স্ট্যান্ড', unitPrice: 580, quantity: 1, lineTotal: 580 }],
    events: [{ id: 'oe-18', orderId: 'ord-16', actorId: 'u-seller-8', actorRole: 'seller', fromStatus: 'placed', toStatus: 'confirmed', note: 'COD confirmed', createdAt: '2026-11-30T11:00:00Z' }],
    createdAt: '2026-11-30T10:00:00Z', updatedAt: '2026-11-30T11:00:00Z',
  },
];

export const INITIAL_PAYMENTS: Payment[] = INITIAL_ORDERS.map((o, idx) => {
  const method = idx % 3 === 0 ? 'bkash_manual' : idx % 3 === 1 ? 'nagad_manual' : 'cod';
  const derivedStatus =
    o.status === 'delivered'
      ? method === 'cod'
        ? 'cod_collected'
        : 'verified'
      : o.status === 'cancelled'
        ? 'unpaid'
        : method === 'cod'
          ? 'unpaid'
          : 'submitted';
  const trxId = method === 'cod' ? null : `DEMO-TRX-${1001 + idx}`;
  return {
    id: `pay-${idx + 1}`,
    orderId: o.id,
    sellerId: o.sellerId,
    method,
    derivedStatus,
    amount: o.grandTotal,
    trxId,
    sellerPaymentNumberSnapshot: method === 'cod' ? null : `01722-00020${(idx % 9) + 1} (Demo)`,
    isDemo: true,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
});

export const INITIAL_PAYMENT_EVENTS: PaymentEvent[] = INITIAL_PAYMENTS.map((p, idx) => ({
  id: `pe-${idx + 1}`,
  paymentId: p.id,
  orderId: p.orderId,
  eventType:
    p.derivedStatus === 'verified'
      ? 'verified'
      : p.derivedStatus === 'cod_collected'
        ? 'cod_collected'
        : p.derivedStatus === 'submitted'
          ? 'trx_submitted'
          : 'created',
  amount: p.amount,
  trxId: p.trxId,
  actorId: 'u-admin-1',
  actorRole: 'admin',
  note: 'Seeded synthetic demo ledger event',
  idempotencyKey: `seed-pe-${idx + 1}`,
  createdAt: p.createdAt,
}));

export const INITIAL_DELIVERIES: Delivery[] = INITIAL_ORDERS.map((o, idx) => ({
  id: `del-${idx + 1}`,
  orderId: o.id,
  sellerId: o.sellerId,
  method: o.deliveryMethod,
  sellerDistrict: o.sellerDistrictSnapshot,
  buyerDistrict: o.buyerDistrict,
  ruleVersion: o.deliveryRuleVersion,
  fee: o.deliveryFee,
  courierName: o.deliveryMethod === 'courier' ? 'Demo Courier Express' : o.deliveryMethod === 'self_delivery' ? 'Shop Rider (Demo)' : null,
  trackingCode: o.status === 'shipped' || o.status === 'delivered' ? `KTRK-DEMO-${201 + idx}` : null,
  shippedAt: o.status === 'shipped' || o.status === 'delivered' ? o.updatedAt : null,
  deliveredAt: o.status === 'delivered' ? o.updatedAt : null,
}));

export const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'cust-1', sellerId: 's-1', buyerId: 'u-buyer-1', name: 'Nadia Rahman', phone: '01711000101', district: 'Dhaka', address: 'House 12, Road 4, Banani, Dhaka', notes: 'Prefers less spicy pitha box', totalOrders: 1, totalSpent: 1030, isDemo: true, createdAt: '2026-11-25T10:00:00Z' },
  { id: 'cust-2', sellerId: 's-2', buyerId: 'u-buyer-1', name: 'Nadia Rahman', phone: '01711000101', district: 'Dhaka', address: 'House 12, Road 4, Banani, Dhaka', notes: 'Repeat Jamdani buyer', totalOrders: 1, totalSpent: 4770, isDemo: true, createdAt: '2026-11-26T09:00:00Z' },
  { id: 'cust-3', sellerId: 's-1', buyerId: null, name: 'Sharmin Akter (FB Chat)', phone: '01755000303', district: 'Dhaka', address: 'Block C, Lalmatia, Dhaka', notes: 'Ordered via Facebook inbox', totalOrders: 1, totalSpent: 910, isDemo: true, createdAt: '2026-11-28T11:30:00Z' },
  { id: 'cust-4', sellerId: 's-3', buyerId: 'u-buyer-3', name: 'Tasnim Jahan', phone: '01911000103', district: 'Chattogram', address: 'Agrabad Access Road, Chattogram', notes: 'Loves terracotta sets', totalOrders: 1, totalSpent: 760, isDemo: true, createdAt: '2026-11-29T08:00:00Z' },
  { id: 'cust-5', sellerId: 's-4', buyerId: 'u-buyer-2', name: 'Farhan Kabir', phone: '01811000102', district: 'Narayanganj', address: 'Chashara, Narayanganj', notes: '', totalOrders: 1, totalSpent: 960, isDemo: true, createdAt: '2026-11-29T10:00:00Z' },
];

export const INITIAL_COMMISSIONS: CommissionEntry[] = [
  // Delivered ord-1 (s-1, subtotal 960, platform 5% = 48, reseller 8% = 77)
  { id: 'ce-1', orderId: 'ord-1', orderNumber: 'KT-261125-A101', sellerId: 's-1', resellerId: null, entryKind: 'platform_commission', amount: 48, rateSnapshot: 0.05, baseItemSubtotal: 960, platformStatus: 'earned', reversalOfId: null, idempotencyKey: 'seed-ce-1', isDemo: true, createdAt: '2026-11-26T15:00:00Z' },
  { id: 'ce-2', orderId: 'ord-1', orderNumber: 'KT-261125-A101', sellerId: 's-1', resellerId: 'res-1', entryKind: 'reseller_commission', amount: 77, rateSnapshot: 0.08, baseItemSubtotal: 960, resellerStatus: 'earned', reversalOfId: null, idempotencyKey: 'seed-ce-2', isDemo: true, createdAt: '2026-11-26T15:00:00Z' },
  // Delivered ord-2 (s-2, subtotal 4650, platform 5% = 233, reseller 10% = 465)
  { id: 'ce-3', orderId: 'ord-2', orderNumber: 'KT-261126-B202', sellerId: 's-2', resellerId: null, entryKind: 'platform_commission', amount: 233, rateSnapshot: 0.05, baseItemSubtotal: 4650, platformStatus: 'partially_settled', reversalOfId: null, idempotencyKey: 'seed-ce-3', isDemo: true, createdAt: '2026-11-28T13:00:00Z' },
  { id: 'ce-4', orderId: 'ord-2', orderNumber: 'KT-261126-B202', sellerId: 's-2', resellerId: 'res-2', entryKind: 'reseller_commission', amount: 465, rateSnapshot: 0.10, baseItemSubtotal: 4650, resellerStatus: 'partially_paid', reversalOfId: null, idempotencyKey: 'seed-ce-4', isDemo: true, createdAt: '2026-11-28T13:00:00Z' },
  // Delivered ord-6 (s-5, subtotal 600, platform 5% = 30)
  { id: 'ce-5', orderId: 'ord-6', orderNumber: 'KT-261124-F606', sellerId: 's-5', resellerId: null, entryKind: 'platform_commission', amount: 30, rateSnapshot: 0.05, baseItemSubtotal: 600, platformStatus: 'settled', reversalOfId: null, idempotencyKey: 'seed-ce-5', isDemo: true, createdAt: '2026-11-24T17:00:00Z' },
  // Delivered ord-8 (s-7, subtotal 1050, platform 5% = 53)
  { id: 'ce-6', orderId: 'ord-8', orderNumber: 'KT-261123-H808', sellerId: 's-7', resellerId: null, entryKind: 'platform_commission', amount: 53, rateSnapshot: 0.05, baseItemSubtotal: 1050, platformStatus: 'earned', reversalOfId: null, idempotencyKey: 'seed-ce-6', isDemo: true, createdAt: '2026-11-25T15:00:00Z' },
  // Delivered ord-9 (s-8, subtotal 1000, platform 5% = 50)
  { id: 'ce-7', orderId: 'ord-9', orderNumber: 'KT-261128-I909', sellerId: 's-8', resellerId: null, entryKind: 'platform_commission', amount: 50, rateSnapshot: 0.05, baseItemSubtotal: 1000, platformStatus: 'earned', reversalOfId: null, idempotencyKey: 'seed-ce-7', isDemo: true, createdAt: '2026-11-29T16:00:00Z' },
];

export const INITIAL_SETTLEMENT_PAYOUTS: SettlementPayout[] = [
  {
    id: 'sp-1', direction: 'seller_to_platform', sellerId: 's-2', resellerId: null,
    amount: 100, attemptNumber: 1, status: 'completed', referenceNote: 'Partial manual demo settlement via bKash (Demo)',
    previousAttemptId: null, idempotencyKey: 'seed-sp-1', isDemo: true,
    createdAt: '2026-11-29T10:00:00Z', updatedAt: '2026-11-29T10:30:00Z',
  },
  {
    id: 'sp-2', direction: 'platform_to_reseller', sellerId: null, resellerId: 'res-2',
    amount: 200, attemptNumber: 1, status: 'completed', referenceNote: 'Partial reseller payout demo transfer',
    previousAttemptId: null, idempotencyKey: 'seed-sp-2', isDemo: true,
    createdAt: '2026-11-29T12:00:00Z', updatedAt: '2026-11-29T12:15:00Z',
  },
  {
    id: 'sp-3', direction: 'seller_to_platform', sellerId: 's-5', resellerId: null,
    amount: 30, attemptNumber: 1, status: 'completed', referenceNote: 'Full settlement for KT-261124-F606 (Demo)',
    previousAttemptId: null, idempotencyKey: 'seed-sp-3', isDemo: true,
    createdAt: '2026-11-26T11:00:00Z', updatedAt: '2026-11-26T11:20:00Z',
  },
];

export const INITIAL_PAYOUT_EVENTS: PayoutEvent[] = [
  { id: 'pev-1', settlementPayoutId: 'sp-1', direction: 'seller_to_platform', sellerId: 's-2', resellerId: null, amount: 100, eventStatus: 'completed', actorId: 'u-admin-1', note: 'Verified partial seller settlement (Demo)', reversalOfId: null, idempotencyKey: 'seed-pev-1', isDemo: true, createdAt: '2026-11-29T10:30:00Z' },
  { id: 'pev-2', settlementPayoutId: 'sp-2', direction: 'platform_to_reseller', sellerId: null, resellerId: 'res-2', amount: 200, eventStatus: 'completed', actorId: 'u-admin-1', note: 'Completed partial reseller payout (Demo)', reversalOfId: null, idempotencyKey: 'seed-pev-2', isDemo: true, createdAt: '2026-11-29T12:15:00Z' },
  { id: 'pev-3', settlementPayoutId: 'sp-3', direction: 'seller_to_platform', sellerId: 's-5', resellerId: null, amount: 30, eventStatus: 'completed', actorId: 'u-admin-1', note: 'Full settlement verified (Demo)', reversalOfId: null, idempotencyKey: 'seed-pev-3', isDemo: true, createdAt: '2026-11-26T11:20:00Z' },
];

// 22 Bilingual Sample Reviews (All explicitly isDemo=true)
const reviewSeeds: [string, string, string, string, number, string, string, string?][] = [
  ['p-101', 's-1', 'u-buyer-1', 'Nadia Rahman', 5, 'নকশি পিঠাগুলো দারুণ মচমচে ছিল, একদম ঘরের তৈরি স্বাদ! (নমুনা রিভিউ)', 'Super crisp nokshi pitha with authentic date-jaggery glaze. (Demo review)', 'অনেক ধন্যবাদ আপু! আবারও অর্ডার করবেন।'],
  ['p-102', 's-1', 'u-buyer-2', 'Farhan Kabir', 5, 'ক্ষীরসা পাটিসাপটা খুব নরম আর মিষ্টিও একদম পরিমিত। (নমুনা)', 'Soft patishapta with balanced sweetness. (Demo)'],
  ['p-103', 's-1', 'u-buyer-3', 'Tasnim Jahan', 4, 'প্যাকেজিং ভালো ছিল, ভাজার পর দারুণ লেগেছে। (নমুনা)', 'Clean frozen packaging and crispy after frying. (Demo)'],
  ['p-201', 's-2', 'u-buyer-1', 'Nadia Rahman', 5, 'লাল-সোনালী জামদানির বুনন চমৎকার, ছবির মতোই রঙ! (নমুনা)', 'Exquisite crimson-gold Jamdani weave, exact color match. (Demo)', 'কৃতজ্ঞতা আপু! রূপগঞ্জের তাঁতিদের পক্ষ থেকে শুভেচ্ছা।'],
  ['p-202', 's-2', 'u-buyer-5', 'Sumaiya Akter', 5, 'সুতি জামদানিটা খুব হালকা ও আরামদায়ক। (নমুনা)', 'Breathable lightweight cotton Jamdani. (Demo)'],
  ['p-203', 's-2', 'u-buyer-3', 'Tasnim Jahan', 4, 'ওড়নার পাড়ের কাজ খুব সুন্দর। (নমুনা)', 'Lovely woven gold border on the dupatta. (Demo)'],
  ['p-301', 's-3', 'u-buyer-3', 'Tasnim Jahan', 5, 'টেরাকোটা মালা ও ঝুমকাটা খুব হালকা আর রঙটা উজ্জ্বল। (নমুনা)', 'Lightweight hand-painted clay jewelry with rich maroon finish. (Demo)'],
  ['p-302', 's-3', 'u-buyer-1', 'Nadia Rahman', 5, 'মাটির চোকারটা পহেলা বৈশাখের জন্য দারুণ। (নমুনা)', 'Beautiful folk clay choker for festive outfits. (Demo)'],
  ['p-401', 's-4', 'u-buyer-2', 'Farhan Kabir', 5, 'আমের আচারে খাঁটি সরিষার তেলের ঘ্রাণ পাওয়া গেছে। (নমুনা)', 'Authentic mustard oil aroma in the mango pickle. (Demo)'],
  ['p-402', 's-4', 'u-buyer-4', 'Mahmudul Hasan', 5, 'জলপাইয়ের টক-মিষ্টি স্বাদ দারুণ! (নমুনা)', 'Balanced sweet and tangy olive pickle. (Demo)'],
  ['p-403', 's-4', 'u-buyer-4', 'Mahmudul Hasan', 4, 'রসুন আর নাগা মরিচের ঝাল একদম পারফেক্ট। (নমুনা)', 'Great spicy kick with tender garlic cloves. (Demo)'],
  ['p-501', 's-5', 'u-buyer-4', 'Mahmudul Hasan', 5, 'সাতকরা মসলা দিয়ে গরুর মাংস দারুণ সুগন্ধি হয়েছে। (নমুনা)', 'Aromatic Sylheti shatkora spice made our beef curry shine. (Demo)'],
  ['p-502', 's-5', 'u-buyer-1', 'Nadia Rahman', 5, 'হলুদের রঙ আর ঘ্রাণ একদম খাঁটি। (নমুনা)', 'Vibrant pure turmeric with zero fillers. (Demo)'],
  ['p-601', 's-6', 'u-buyer-2', 'Farhan Kabir', 5, 'পাঞ্জাবির ফিটিং ও কাঁথা স্টিচ দুটোই খুব সুন্দর। (নমুনা)', 'Clean tailoring fit and neat kantha placket work. (Demo)'],
  ['p-602', 's-6', 'u-buyer-1', 'Nadia Rahman', 4, 'ব্লাউজের মাপ ঠিকঠাক এসেছে। (নমুনা)', 'Accurate custom measurements and neat lining. (Demo)'],
  ['p-701', 's-7', 'u-buyer-5', 'Sumaiya Akter', 5, 'মধুটা খুব ঘন ও খাঁটি, চিনির কোনো গন্ধ নেই। (নমুনা)', 'Thick raw wildflower honey with genuine blossom aroma. (Demo)'],
  ['p-702', 's-7', 'u-buyer-4', 'Mahmudul Hasan', 5, 'সরিষা ফুলের মধু শীতকালে চমৎকার। (নমুনা)', 'Creamy Netrokona mustard blossom honey. (Demo)'],
  ['p-801', 's-8', 'u-buyer-5', 'Sumaiya Akter', 5, 'কাঠের ফোন স্ট্যান্ডটা খুব মজবুত আর ফিনিশিং চমৎকার। (নমুনা)', 'Sturdy carved teak stand with smooth finish. (Demo)'],
  ['p-802', 's-8', 'u-buyer-2', 'Farhan Kabir', 5, 'ক্যাবল অর্গানাইজার দিয়ে টেবিলটা একদম গোছানো হয়েছে। (নমুনা)', 'Keeps all my desk charging cables neatly in place. (Demo)'],
  ['p-901', 's-9', 'u-buyer-2', 'Farhan Kabir', 5, 'সেগুন কাঠের ট্রেটা ভারী ও দৃষ্টিনন্দন। (নমুনা)', 'Solid teak serving tray with clean beeswax polish. (Demo)'],
  ['p-1001', 's-10', 'u-buyer-3', 'Tasnim Jahan', 5, 'এলাচ বাটার কুকিজ চায়ের সাথে অসাধারণ! (নমুনা)', 'Fragrant cardamom butter cookies, baked fresh. (Demo)'],
  ['p-1002', 's-10', 'u-buyer-1', 'Nadia Rahman', 5, 'খেজুর গুড়ের কেকটা খুব নরম ছিল। (নমুনা)', 'Moist jaggery pound cake with rich aroma. (Demo)'],
];

export const INITIAL_REVIEWS: Review[] = reviewSeeds.map((r, i) => ({
  id: `rev-${i + 1}`,
  orderId: i === 0 ? 'ord-1' : i === 3 ? 'ord-2' : null,
  productId: r[0],
  sellerId: r[1],
  buyerId: r[2],
  buyerName: r[3],
  rating: r[4],
  commentBn: r[5],
  commentEn: r[6],
  sellerReply: r[7],
  isApproved: true,
  isDemo: true,
  createdAt: `2026-11-${String(10 + (i % 18)).padStart(2, '0')}T12:00:00Z`,
}));

export const INITIAL_CONVERSATIONS: Conversation[] = [
  { id: 'conv-1', sellerId: 's-1', buyerId: 'u-buyer-1', buyerName: 'Nadia Rahman', orderId: 'ord-1', unreadForSeller: 1, unreadForBuyer: 0, isDemo: true, updatedAt: '2026-11-30T08:15:00Z' },
  { id: 'conv-2', sellerId: 's-2', buyerId: 'u-buyer-1', buyerName: 'Nadia Rahman', orderId: 'ord-2', unreadForSeller: 1, unreadForBuyer: 0, isDemo: true, updatedAt: '2026-11-30T09:10:00Z' },
];

export const INITIAL_MESSAGES: Message[] = [
  { id: 'msg-1', conversationId: 'conv-1', senderId: 'u-buyer-1', senderRole: 'buyer', body: 'আসসালামু আলাইকুম আপু, নকশি পিঠা বক্স কি শুক্রবার সকাল ১০টার মধ্যে ঢাকায় ডেলিভারি দেওয়া যাবে?', aiAssisted: false, sellerApproved: true, createdAt: '2026-11-30T08:15:00Z' },
  { id: 'msg-2', conversationId: 'conv-2', senderId: 'u-buyer-1', senderRole: 'buyer', body: 'লাল-সোনালী জামদানিটার সাথে কি ম্যাচিং ব্লাউজ পিস আছে?', aiAssisted: false, sellerApproved: true, createdAt: '2026-11-30T09:10:00Z' },
];

export const INITIAL_LIVE_SESSIONS: LiveSession[] = [
  {
    id: 'live-1', sellerId: 's-2',
    titleBn: 'শীতকালীন ঢাকাই জামদানি ও মসলিন কালেকশন ফেসবুক লাইভ',
    titleEn: 'Winter Dhakai Jamdani & Muslin Facebook Live Showcase',
    facebookLiveUrl: 'https://www.facebook.com/ayeshas-boutique-demo/live',
    scheduledAt: '2026-12-02T14:00:00Z',
    status: 'live',
    pinnedProductIds: ['p-201', 'p-202', 'p-203'],
    capturedNotes: [
      { id: 'ln-1', viewerName: 'Farzana Akter', comment: 'Red Jamdani 1 piece, Uttara Dhaka, 01712345678, COD', createdAt: '2026-11-30T14:15:00Z' },
    ],
    isDemo: true,
  },
  {
    id: 'live-2', sellerId: 's-1',
    titleBn: 'পিঠা উৎসব প্রি-অর্ডার ফেসবুক লাইভ — রিনার রান্নাঘর',
    titleEn: 'Winter Pitha Festival Pre-Order Live — Rina’s Kitchen',
    facebookLiveUrl: 'https://www.facebook.com/rinas-kitchen-demo/live',
    scheduledAt: '2026-12-03T13:00:00Z',
    status: 'scheduled',
    pinnedProductIds: ['p-101', 'p-102'],
    capturedNotes: [],
    isDemo: true,
  },
];

export const INITIAL_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'kb-1', sellerId: 's-1', topic: 'প্যাকেজিং ও সংরক্ষণ',
    questionBn: 'নকশি পিঠা কতদিন ভালো থাকে?',
    answerBn: 'এয়ারটাইট বক্সে নরমাল তাপমাত্রায় ৫ দিন এবং ফ্রিজে ১০ দিন পর্যন্ত নকশি পিঠা মচমচে থাকে।',
    answerEn: 'Nokshi pitha stays crisp for 5 days at room temperature in an airtight jar and up to 10 days refrigerated.',
    isApproved: true, isDemo: true, createdAt: '2026-11-01T10:00:00Z',
  },
  {
    id: 'kb-2', sellerId: 's-2', topic: 'ব্লাউজ পিস ও যত্ন',
    questionBn: 'জামদানি শাড়ির সাথে কি ব্লাউজ পিস থাকে এবং কীভাবে ধুতে হবে?',
    answerBn: 'প্রতিটি হাফ-সিল্ক ও কটন জামদানির সাথে ম্যাচিং রানিং ব্লাউজ পিস থাকে। প্রথমবার ড্রাই ওয়াশ বা কাটা ওয়াশ করার পরামর্শ দেওয়া হয়।',
    answerEn: 'Every Jamdani saree includes a matching running blouse piece. Dry-clean or gentle kata-wash is recommended.',
    isApproved: true, isDemo: true, createdAt: '2026-11-02T10:00:00Z',
  },
  {
    id: 'kb-3', sellerId: 's-4', topic: 'সরিষার তেল ও প্রিজারভেটিভ',
    questionBn: 'আচারে কি কোনো রাসায়নিক প্রিজারভেটিভ আছে?',
    answerBn: 'না, ফাতেমার আচারে কোনো কৃত্রিম প্রিজারভেটিভ নেই; খাঁটি ঘানি ভাঙা সরিষার তেল ও রোদে শুকানোর মাধ্যমে সংরক্ষণ করা হয়।',
    answerEn: 'No synthetic preservatives — cured naturally with sun-drying and cold-pressed mustard oil.',
    isApproved: true, isDemo: true, createdAt: '2026-11-03T10:00:00Z',
  },
];

export const INITIAL_AGENT_MEMORY: AgentMemoryItem[] = [
  { id: 'mem-1', ownerId: 'u-seller-1', sellerId: 's-1', agentScope: 'copy_subagent', memoryKey: 'brand_tone', memoryValue: 'উষ্ণ ঘরোয়া ও আন্তরিক বাংলা ভাষা', approvedByOwner: true, createdAt: '2026-11-15T10:00:00Z' },
  { id: 'mem-2', ownerId: 'u-seller-2', sellerId: 's-2', agentScope: 'seller_assistant', memoryKey: 'dispatch_cutoff', memoryValue: 'বিকাল ৪টার পর অর্ডার পরদিন কুরিয়ারে পাঠানো হয়', approvedByOwner: true, createdAt: '2026-11-16T10:00:00Z' },
];

export const INITIAL_MARKETING: MarketingContent[] = [
  {
    id: 'mkt-1', sellerId: 's-1', productId: 'p-101', channel: 'facebook_post', language: 'bn',
    draftText: 'শীতের সকালে চায়ের সাথে ঘরে তৈরি খেজুর গুড়ের নকশি পিঠা! ১২ পিসের বক্স মাত্র ৳৪৮০। সরাসরি অর্ডার করতে আমাদের কুটিরো শপ লিংকে ক্লিক করুন।',
    isApproved: true, approvedAt: '2026-11-28T10:00:00Z', providerLabel: 'non-ai-template', isDemo: true, createdAt: '2026-11-28T09:50:00Z',
  },
];

export const INITIAL_RETURNS: ReturnRequest[] = [
  {
    id: 'ret-1', orderId: 'ord-12', orderNumber: 'KT-261121-L112', sellerId: 's-2', buyerId: 'u-buyer-3',
    reason: 'Color shade slightly lighter than expected (Demo return request)', status: 'requested',
    decidedBy: null, decisionNote: null, restockedAt: null, commissionReversed: false, isDemo: true, createdAt: '2026-11-28T10:00:00Z',
  },
];

export const INITIAL_REPORTS: ModerationReport[] = [
  {
    id: 'rep-1', reporterId: 'u-buyer-2', targetType: 'review', targetId: 'rev-1',
    reason: 'Demo moderation sample check — verify demo badge display', status: 'open', isDemo: true, createdAt: '2026-11-29T10:00:00Z',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id: 'aud-1', correlationId: 'corr-seed-01', eventType: 'order_placed', actorId: 'u-buyer-1', actorRole: 'buyer', entityType: 'order', entityId: 'ord-1', shopSlug: 'rinas-kitchen', action: 'place_shop_order', status: 'success', isDemo: true, createdAt: '2026-11-25T10:00:00Z' },
  { id: 'aud-2', correlationId: 'corr-seed-02', eventType: 'payment_verified', actorId: 'u-seller-1', actorRole: 'seller', entityType: 'payment', entityId: 'pay-1', shopSlug: 'rinas-kitchen', action: 'review_manual_payment', status: 'success', isDemo: true, createdAt: '2026-11-25T11:00:00Z' },
  { id: 'aud-3', correlationId: 'corr-seed-03', eventType: 'commission_accrued', actorId: 'u-seller-2', actorRole: 'seller', entityType: 'commission_entry', entityId: 'ce-3', shopSlug: 'ayeshas-boutique', action: 'deliver_order', status: 'success', isDemo: true, createdAt: '2026-11-28T13:00:00Z' },
  { id: 'aud-4', correlationId: 'corr-seed-04', eventType: 'settlement_completed', actorId: 'u-admin-1', actorRole: 'admin', entityType: 'settlement_payout', entityId: 'sp-1', shopSlug: 'ayeshas-boutique', action: 'record_payout_event', status: 'success', isDemo: true, createdAt: '2026-11-29T10:30:00Z' },
  { id: 'aud-5', correlationId: 'corr-seed-05', eventType: 'ai_copy_approved', actorId: 'u-seller-1', actorRole: 'seller', entityType: 'marketing_content', entityId: 'mkt-1', shopSlug: 'rinas-kitchen', action: 'approve_copy', status: 'success', isDemo: true, createdAt: '2026-11-28T10:00:00Z' },
  { id: 'aud-6', correlationId: 'corr-seed-06', eventType: 'return_requested', actorId: 'u-buyer-3', actorRole: 'buyer', entityType: 'return', entityId: 'ret-1', shopSlug: 'ayeshas-boutique', action: 'request_return', status: 'success', isDemo: true, createdAt: '2026-11-28T10:05:00Z' },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 'not-1', recipientId: 'u-seller-1', titleBn: 'কম স্টক সতর্কতা', titleEn: 'Low Stock Alert', bodyBn: 'ক্ষীরসা পাটিসাপটা পিঠা-এর উপলব্ধ স্টক ৪টি (সীমা ৫)। এক-ট্যাপ রিস্টক করুন।', bodyEn: 'Patishapta Pitha available stock is 4 (threshold 5). Use one-tap Restock.', category: 'stock', isRead: false, createdAt: '2026-11-30T08:00:00Z' },
  { id: 'not-2', recipientId: 'u-buyer-1', titleBn: 'অর্ডার ডেলিভারি সম্পন্ন', titleEn: 'Order Delivered', bodyBn: 'রিনার রান্নাঘর-এর অর্ডার KT-261125-A101 ডেলিভারি হয়েছে। রিভিউ দিন!', bodyEn: 'Order KT-261125-A101 from Rina’s Kitchen was delivered. Leave a review!', category: 'delivery', isRead: false, createdAt: '2026-11-26T15:05:00Z' },
];
