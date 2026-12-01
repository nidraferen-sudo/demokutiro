import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ShoppingBag } from 'lucide-react';
import { Product, Seller } from '../types/kutiro';
import { useKutiro } from '../lib/store';
import { CATEGORY_LABELS, districtLabel, formatNumber, formatTaka } from '../lib/i18n';

interface ProductCardProps {
  product: Product;
  seller?: Seller;
  compact?: boolean;
}

export function ProductCard({ product, seller, compact = false }: ProductCardProps) {
  const { lang, addToCart } = useKutiro();
  const [added, setAdded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const available = Math.max(0, product.stock - product.reservedStock);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = addToCart(product.id, 1);
    if (!res.ok) {
      setErrorMsg(res.error || 'Cannot add');
      setTimeout(() => setErrorMsg(null), 3200);
      return;
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="group bg-white rounded-2xl border border-[#E8D7BE] overflow-hidden flex flex-col hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <Link to={`/product/${product.id}`} className="block relative aspect-[4/3] bg-[#F6E9D2] overflow-hidden">
        {!imgError && product.photos[0] ? (
          <img
            src={product.photos[0]}
            alt={lang === 'bn' ? product.nameBn : product.nameEn}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#F6E9D2] to-[#FFF7E9]">
            <span className="font-display text-lg font-bold text-[#8A2E1C]">কুটিরো</span>
            <span className="text-xs text-[#6E5041] mt-1 line-clamp-2">
              {lang === 'bn' ? product.nameBn : product.nameEn}
            </span>
          </div>
        )}
      </Link>

      <div className={`${compact ? 'p-2.5 sm:p-3.5' : 'p-3.5 sm:p-4'} flex-1 flex flex-col justify-between gap-2`}>
        <div className="space-y-1">
          <div className="flex items-center flex-wrap gap-x-1.5 text-[11px] text-[#6E5041]">
            <span className="truncate max-w-[120px]">
              {seller ? (lang === 'bn' ? seller.shopNameBn : seller.shopNameEn) : CATEGORY_LABELS[product.category][lang]}
            </span>
            {seller && (
              <>
                <span aria-hidden="true">·</span>
                <span>{districtLabel(seller.district, lang)}</span>
              </>
            )}
            {product.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#8A2E1C] font-medium">{lang === 'bn' ? 'নমুনা' : 'Demo'}</span>
              </>
            )}
          </div>

          <Link
            to={`/product/${product.id}`}
            className={`block font-semibold text-[#3A2115] group-hover:text-[#8A2E1C] transition-colors leading-snug line-clamp-2 ${
              compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            }`}
          >
            {lang === 'bn' ? product.nameBn : product.nameEn}
          </Link>
        </div>

        <div className="pt-1 space-y-1.5">
          <div className="flex items-baseline justify-between gap-1">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className={`font-bold text-[#8A2E1C] ${compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'}`}>
                {formatTaka(product.price, lang)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-[11px] text-[#8E7363] line-through">
                  {formatTaka(product.compareAtPrice, lang)}
                </span>
              )}
            </div>
            <span className={`text-[11px] tabular-nums ${available <= product.lowStockThreshold ? 'text-[#B45309] font-medium' : 'text-[#1B5E4B]'}`}>
              {available > 0
                ? lang === 'bn'
                  ? `স্টক ${formatNumber(available, lang)}`
                  : `${available} left`
                : lang === 'bn'
                  ? 'স্টক শেষ'
                  : 'Out'}
            </span>
          </div>

          {errorMsg && <p className="text-[11px] text-[#991B1B] leading-tight">{errorMsg}</p>}

          <button
            type="button"
            disabled={available <= 0}
            onClick={handleAdd}
            className={`w-full min-h-[36px] sm:min-h-[40px] px-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              added
                ? 'bg-[#1B5E4B] text-white'
                : 'bg-[#FFF7E9] hover:bg-[#8A2E1C] text-[#8A2E1C] hover:text-[#FFF7E9] border border-[#8A2E1C]/30'
            }`}
          >
            {added ? <Check className="w-3.5 h-3.5 shrink-0" /> : <ShoppingBag className="w-3.5 h-3.5 shrink-0" />}
            <span className="truncate">
              {added
                ? lang === 'bn'
                  ? 'কার্টে যোগ হয়েছে'
                  : 'Added'
                : lang === 'bn'
                  ? 'কার্টে যোগ করুন'
                  : 'Add to Cart'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
