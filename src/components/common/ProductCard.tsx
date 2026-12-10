import React, { useState } from 'react';
import { Heart, ShoppingBag, Eye, Check } from 'lucide-react';
import { Product } from '../../types';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { resolveDepartmentFallbackImage, resolveProductImage } from '../../utils/royalMedia';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  onSelect: (productId: string) => void;
  onQuickView?: (product: Product) => void;
}

const DEPT_LABEL: Record<string, string> = {
  men: 'Men',
  women: 'Women',
  boys: 'Boys',
  girls: 'Girls',
};

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect, onQuickView }) => {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [addedFeedback, setAddedFeedback] = useState(false);

  const isFavorited = isInWishlist(product.id);
  const primaryImage = resolveProductImage(product, 0);
  const fallbackImage = resolveDepartmentFallbackImage(product.department);
  const defaultSize = product.sizes?.[0] || 'Standard';
  const defaultColor = product.colors?.[0]?.name || 'Standard';
  const hasDiscount =
    typeof product.originalPrice === 'number' &&
    product.originalPrice > product.price &&
    typeof product.discount === 'number' &&
    product.discount > 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock <= 0) return;
    addToCart(product, defaultSize, defaultColor, 1);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <article className="group flex flex-col bg-white dark:bg-[#150D10] border border-[#E8DFD1] dark:border-[#2A1C21] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C7B293] dark:hover:border-[#4B3038] hover:shadow-md">
      {/* Product Photography */}
      <div
        onClick={() => onSelect(product.id)}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#F3EDE3] dark:bg-[#1B1014] cursor-pointer"
      >
        <SafeImage
          src={primaryImage}
          fallbackSrc={fallbackImage}
          alt={product.productName}
          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {/* Single Wishlist Control */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={
            isFavorited
              ? `Remove ${product.productName} from wishlist`
              : `Save ${product.productName} to wishlist`
          }
          aria-pressed={isFavorited}
          className={`absolute top-2.5 right-2.5 z-10 min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-sm ${
            isFavorited
              ? 'bg-[#7D1128] text-white'
              : 'bg-white/90 dark:bg-[#150D10]/90 text-[#171414] dark:text-[#F6F1EA] hover:bg-white dark:hover:bg-[#24161B]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
        </button>

        {product.stock <= 0 && (
          <div className="absolute inset-x-0 bottom-0 bg-black/75 text-white text-[11px] font-medium py-1.5 text-center">
            Out of Stock
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-grow justify-between gap-3">
        <div
          onClick={() => onSelect(product.id)}
          className="cursor-pointer space-y-1.5"
        >
          <p className="text-[11px] sm:text-xs font-medium text-[#6B5D5A] dark:text-[#B8A8A4] uppercase tracking-wider truncate">
            {DEPT_LABEL[product.department] || product.department}
            <span aria-hidden="true"> · </span>
            {product.category}
          </p>

          <h3 className="text-sm sm:text-[15px] font-semibold text-[#171414] dark:text-[#F6F1EA] leading-snug line-clamp-2 group-hover:text-[#7D1128] dark:group-hover:text-[#D4AF70] transition-colors">
            {product.productName}
          </h3>

          {product.sizes && product.sizes.length > 0 && (
            <p className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4] tabular-nums">
              {product.sizes.length === 1
                ? product.sizes[0]
                : `${product.sizes.length} sizes (${product.sizes[0]}–${product.sizes[product.sizes.length - 1]})`}
            </p>
          )}

          {product.colors && product.colors.length > 0 && (
            <div className="flex items-center gap-1.5 pt-0.5" aria-label="Available colorways">
              {product.colors.slice(0, 4).map((col) => (
                <span
                  key={col.name}
                  title={col.name}
                  className="w-3.5 h-3.5 rounded-full border border-stone-300 dark:border-zinc-600 shrink-0"
                  style={{ backgroundColor: col.hex }}
                />
              ))}
              {product.colors.length > 4 && (
                <span className="text-[11px] text-[#6B5D5A] dark:text-[#B8A8A4] tabular-nums">
                  +{product.colors.length - 4}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="space-y-3 pt-1">
          {/* Pricing (strictly data-driven) */}
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 tabular-nums">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-[15px] sm:text-base font-bold text-[#171414] dark:text-[#F6F1EA]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-xs text-[#7B6E6B] dark:text-[#8E7E7A] line-through">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-semibold text-[#7D1128] dark:text-[#E5C17A]">
                    {product.discount}% off
                  </span>
                </>
              )}
            </div>
            {product.stock > 0 && product.stock <= 3 && (
              <span className="text-[11px] font-medium text-[#7D1128] dark:text-[#E5C17A]">
                Only {product.stock} left
              </span>
            )}
          </div>

          {/* Touch-friendly Card Actions (always reachable without hover) */}
          <div className="flex items-center gap-2 pt-2 border-t border-[#EFE8DC] dark:border-[#24171C]">
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={product.stock <= 0}
              className={`flex-1 min-h-[38px] px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                addedFeedback
                  ? 'bg-emerald-700 text-white'
                  : product.stock <= 0
                  ? 'bg-stone-200 dark:bg-zinc-800 text-stone-500 dark:text-zinc-500 cursor-not-allowed'
                  : 'bg-[#7D1128] hover:bg-[#5E0B1D] text-white'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Added · {defaultSize}</span>
                </>
              ) : product.stock <= 0 ? (
                <span>Unavailable</span>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                  <span>Quick Add</span>
                </>
              )}
            </button>

            {onQuickView && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickView(product);
                }}
                aria-label={`Quick view ${product.productName}`}
                className="min-w-[38px] min-h-[38px] px-2.5 rounded-lg border border-[#D6CBB8] dark:border-[#36242A] text-[#171414] dark:text-[#F6F1EA] hover:border-[#7D1128] dark:hover:border-[#D4AF70] flex items-center justify-center transition-colors cursor-pointer"
                title="Quick View"
              >
                <Eye className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
