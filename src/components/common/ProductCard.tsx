import React, { useState } from 'react';
import { Heart, Star, ShoppingBag, Eye, Check } from 'lucide-react';
import { Product } from '../../types';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';

interface ProductCardProps {
  product: Product;
  onSelect: (productId: string) => void;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect, onQuickView }) => {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [isHovered, setIsHovered] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'Standard');
  const [addedAnimation, setAddedAnimation] = useState(false);

  const isFavorited = isInWishlist(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, selectedSize, product.colors[0]?.name || 'Royal Standard', 1);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1600);
  };

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <div
      onClick={() => onSelect(product.id)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative rounded-3xl overflow-hidden cursor-pointer foam-card flex flex-col h-full transition-all duration-300 transform hover:-translate-y-1.5 dark:border-[#D4AF70]/25"
    >
      {/* Badges Overlay */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
        {product.discount > 0 && (
          <span className="px-2.5 py-1 rounded-full bg-[#8B112B] text-[#FFF9F0] text-[10px] font-bold tracking-wider uppercase shadow-md border border-[#D4AF70]/40">
            {product.discount}% OFF
          </span>
        )}
        {product.isWeddingSpecial && (
          <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-[#D4AF70] to-[#B88E4B] text-[#171414] text-[10px] font-extrabold tracking-wider uppercase shadow-md">
            Wedding Special
          </span>
        )}
        {product.isNewArrival && (
          <span className="px-2.5 py-1 rounded-full bg-[#171414]/90 dark:bg-[#25121A] text-[#FFF9F0] text-[10px] font-bold tracking-wider uppercase shadow-sm border border-[#D4AF70]/20">
            New Arrival
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <button
        onClick={handleHeartClick}
        aria-label="Save to Wishlist"
        className={`absolute top-3 right-3 z-20 w-9 h-9 rounded-full flex items-center justify-center transition shadow-lg ${
          isFavorited 
            ? 'bg-[#8B112B] text-[#D4AF70] border border-[#D4AF70]' 
            : 'bg-white/85 dark:bg-[#1A0B11]/90 text-[#8B112B] dark:text-[#D4AF70] hover:scale-110 backdrop-blur-sm'
        }`}
      >
        <Heart className={`w-4 h-4 ${isFavorited ? 'fill-[#D4AF70]' : ''}`} />
      </button>

      {/* Product Image Stage */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EDE1D0]/40 dark:bg-[#1A0F14]">
        <img
          src={product.images[0]}
          alt={product.productName}
          loading="lazy"
          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Hover Quick Actions Bar */}
        <div className={`absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 via-black/40 to-transparent transition-opacity duration-300 flex items-center justify-between gap-2 ${
          isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}>
          {onQuickView && (
            <button
              onClick={(e) => { e.stopPropagation(); onQuickView(product); }}
              className="flex-1 py-2 px-3 rounded-xl bg-white/90 dark:bg-[#1E0F15]/90 hover:bg-white dark:hover:bg-[#2C141E] text-[#171414] dark:text-[#FFF9F0] text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md backdrop-blur-sm transition border border-transparent dark:border-[#D4AF70]/30"
            >
              <Eye className="w-3.5 h-3.5 text-[#8B112B] dark:text-[#D4AF70]" /> Quick View
            </button>
          )}
          <button
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition ${
              addedAnimation
                ? 'bg-emerald-600 text-white'
                : product.stock <= 0
                ? 'bg-gray-400 text-white cursor-not-allowed'
                : 'foam-button-primary'
            }`}
          >
            {addedAnimation ? (
              <>
                <Check className="w-3.5 h-3.5" /> Added!
              </>
            ) : product.stock <= 0 ? (
              'Out of Stock'
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 text-[#D4AF70]" /> Quick Add
              </>
            )}
          </button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-4 sm:p-5 flex flex-col flex-grow justify-between bg-white/60 dark:bg-[#140A0E]/90 transition-colors">
        <div>
          {/* Department & Category */}
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#8B112B] dark:text-[#D4AF70] uppercase tracking-wider mb-1">
            <span>{product.department}'s • {product.category}</span>
            {product.rating > 0 && (
              <div className="flex items-center gap-1 text-[#171414] dark:text-[#FFF9F0]">
                <Star className="w-3 h-3 fill-[#D4AF70] text-[#D4AF70]" />
                <span className="font-bold text-xs">{product.rating.toFixed(1)}</span>
                <span className="text-[10px] text-gray-500 dark:text-gray-400">({product.reviewsCount})</span>
              </div>
            )}
          </div>

          {/* Product Title */}
          <h3 className="font-serif-luxury text-base sm:text-lg font-bold text-[#171414] dark:text-[#FFF9F0] line-clamp-1 group-hover:text-[#8B112B] dark:group-hover:text-[#D4AF70] transition">
            {product.productName}
          </h3>

          {/* Fabric Subtitle */}
          <p className="text-xs text-[#171414]/70 dark:text-[#FFF9F0]/60 line-clamp-1 mt-0.5">
            {product.fabric}
          </p>
        </div>

        {/* Sizes Chip Preview */}
        <div className="mt-3 flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium mr-1">Sizes:</span>
          {product.sizes.slice(0, 4).map((size) => (
            <span
              key={size}
              onClick={(e) => { e.stopPropagation(); setSelectedSize(size); }}
              className={`text-[10px] px-2 py-0.5 rounded-md font-semibold transition cursor-pointer ${
                selectedSize === size
                  ? 'bg-[#8B112B] text-[#FFF9F0] ring-1 ring-[#D4AF70]/60'
                  : 'bg-[#EDE1D0]/70 dark:bg-[#201016] text-[#171414] dark:text-[#EDE1D0] hover:bg-[#EDE1D0] dark:hover:bg-[#2A151D]'
              }`}
            >
              {size}
            </span>
          ))}
          {product.sizes.length > 4 && (
            <span className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">+{product.sizes.length - 4}</span>
          )}
        </div>

        {/* Price & Cart footer */}
        <div className="mt-4 pt-3 border-t border-[#EDE1D0]/70 dark:border-[#2A141D] flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base sm:text-lg font-black text-[#8B112B] dark:text-[#D4AF70]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-xs text-gray-400 dark:text-gray-500 line-through font-medium">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            {product.stock <= 4 && product.stock > 0 && (
              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 animate-pulse block">
                Only {product.stock} left in royal vault!
              </span>
            )}
            {product.stock === 0 && (
              <span className="text-[10px] font-bold text-red-600 dark:text-red-400 block">
                Currently Out of Stock
              </span>
            )}
          </div>

          <button
            onClick={(e) => { e.stopPropagation(); onSelect(product.id); }}
            className="text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] hover:underline flex items-center gap-1 transition"
          >
            Details →
          </button>
        </div>
      </div>
    </div>
  );
};
