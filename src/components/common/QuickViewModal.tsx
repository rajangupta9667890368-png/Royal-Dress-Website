import React, { useState } from 'react';
import { X, Star, Heart, ShoppingBag, Ruler } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

interface QuickViewModalProps {
  product: Product;
  onClose: () => void;
  onNavigateToDetails: (id: string) => void;
  onOpenSizeGuide: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  onClose,
  onNavigateToDetails,
  onOpenSizeGuide
}) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [selectedImage, setSelectedImage] = useState<string>(product.images[0]);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'Standard');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0]?.name || 'Standard');
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState<boolean>(false);

  const isFavorited = isInWishlist(product.id);

  const handleAddToCart = () => {
    if (product.stock <= 0) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-4xl bg-[#FFF9F0] dark:bg-[#140A0E] rounded-3xl shadow-2xl border border-[#D4AF70]/40 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/80 dark:bg-[#1E0F15]/90 hover:bg-white text-gray-800 dark:text-gray-200 flex items-center justify-center shadow-lg transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* Gallery Side */}
          <div className="p-6 bg-[#EDE1D0]/30 dark:bg-[#1C0E14]/60 flex flex-col justify-between">
            <div className="aspect-[3/4] w-full rounded-2xl overflow-hidden bg-white dark:bg-[#12070A] shadow-inner mb-4">
              <img
                src={selectedImage}
                alt={product.productName}
                className="w-full h-full object-cover object-top"
              />
            </div>

            {/* Thumbnail carousel */}
            {product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition ${
                      selectedImage === img ? 'border-[#8B112B] ring-2 ring-[#D4AF70]/40 shadow-md scale-105' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Side */}
          <div className="p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[85vh]">
            <div>
              {/* Department & Reviews */}
              <div className="flex items-center justify-between text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] uppercase tracking-wider mb-2">
                <span>{product.department}'s Collection</span>
                <div className="flex items-center gap-1 text-[#171414] dark:text-[#FFF9F0]">
                  <Star className="w-3.5 h-3.5 fill-[#D4AF70] text-[#D4AF70]" />
                  <span className="font-bold">{product.rating.toFixed(1)}</span>
                  <span className="text-gray-400">({product.reviewsCount} reviews)</span>
                </div>
              </div>

              {/* Title */}
              <h2 className="font-royal text-xl sm:text-2xl font-bold text-[#171414] dark:text-[#FFF9F0] leading-snug">
                {product.productName}
              </h2>

              {/* Pricing */}
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl font-extrabold text-[#8B112B] dark:text-[#D4AF70]">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.originalPrice > product.price && (
                  <>
                    <span className="text-sm text-gray-400 dark:text-gray-500 line-through">
                      ₹{product.originalPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs font-bold text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60">
                      {product.discount}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* Fabric & Occasion */}
              <div className="mt-4 p-3 rounded-2xl bg-[#EDE1D0]/50 dark:bg-[#1E0F15] border border-[#D4AF70]/20 space-y-1 text-xs">
                <p><strong className="text-[#8B112B] dark:text-[#D4AF70]">Fabric:</strong> <span className="text-gray-800 dark:text-gray-200">{product.fabric}</span></p>
                <p><strong className="text-[#8B112B] dark:text-[#D4AF70]">Occasion:</strong> <span className="text-gray-800 dark:text-gray-200">{product.occasion}</span></p>
              </div>

              {/* Color Selector */}
              {product.colors.length > 0 && (
                <div className="mt-5">
                  <span className="text-xs font-bold text-[#171414] dark:text-[#FFF9F0] uppercase tracking-wide block mb-2">
                    Color: <span className="text-[#8B112B] dark:text-[#D4AF70]">{selectedColor}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    {product.colors.map(col => (
                      <button
                        key={col.name}
                        onClick={() => setSelectedColor(col.name)}
                        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition ${
                          selectedColor === col.name ? 'border-[#8B112B] scale-110 shadow-md ring-2 ring-[#D4AF70]/50' : 'border-gray-300 dark:border-gray-700'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selector with Size Chart Link */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#171414] dark:text-[#FFF9F0] uppercase tracking-wide">
                    Select Size: <span className="text-[#8B112B] dark:text-[#D4AF70]">{selectedSize}</span>
                  </span>
                  <button
                    onClick={onOpenSizeGuide}
                    className="text-xs font-semibold text-[#8B112B] dark:text-[#D4AF70] hover:underline flex items-center gap-1"
                  >
                    <Ruler className="w-3.5 h-3.5" /> Royal Size Guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        selectedSize === size
                          ? 'bg-[#8B112B] text-[#FFF9F0] shadow-md'
                          : 'bg-white dark:bg-[#1E0F15] border border-[#D4AF70]/40 text-[#171414] dark:text-[#EDE1D0] hover:bg-[#EDE1D0]/60 dark:hover:bg-[#251019]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="mt-5 flex items-center gap-4">
                <span className="text-xs font-bold text-[#171414] dark:text-[#FFF9F0] uppercase tracking-wide">
                  Quantity:
                </span>
                <div className="flex items-center border border-[#D4AF70]/50 rounded-xl bg-white dark:bg-[#1E0F15] overflow-hidden shadow-inner">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1 text-base font-bold text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/50 dark:hover:bg-[#251019]"
                  >
                    -
                  </button>
                  <span className="px-4 py-1 text-xs font-bold text-gray-900 dark:text-gray-100">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                    className="px-3 py-1 text-base font-bold text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/50 dark:hover:bg-[#251019] disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-gray-400">
                  ({product.stock} available in vault)
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 space-y-3 pt-4 border-t border-[#EDE1D0] dark:border-[#2A141D]">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock <= 0}
                  className={`flex-1 py-3.5 px-6 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition ${
                    isAdded
                      ? 'bg-emerald-600 text-white'
                      : product.stock <= 0
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'foam-button-primary'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4 text-[#D4AF70]" />
                  {isAdded ? 'Added to Royal Bag!' : product.stock <= 0 ? 'Out of Stock' : 'Add to Bag'}
                </button>

                <button
                  onClick={() => toggleWishlist(product)}
                  className={`p-3.5 rounded-2xl border transition shadow-md ${
                    isFavorited 
                      ? 'bg-[#8B112B] text-[#D4AF70] border-[#8B112B]' 
                      : 'bg-white dark:bg-[#1E0F15] border-[#D4AF70]/60 text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#FFF9F0]'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isFavorited ? 'fill-[#D4AF70]' : ''}`} />
                </button>
              </div>

              <button
                onClick={() => { onClose(); onNavigateToDetails(product.id); }}
                className="w-full py-2.5 text-center text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] hover:underline uppercase tracking-wider"
              >
                View Full Royal Specifications & Reviews →
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
