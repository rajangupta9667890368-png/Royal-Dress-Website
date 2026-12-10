import React, { useState, useEffect } from 'react';
import { X, Star, Heart, ShoppingBag, Ruler } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { resolveDepartmentFallbackImage, resolveProductGallery } from '../../utils/royalMedia';
import { SafeImage } from './SafeImage';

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
  onOpenSizeGuide,
}) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const gallery = resolveProductGallery(product);
  const fallbackImage = resolveDepartmentFallbackImage(product.department);

  const [selectedImage, setSelectedImage] = useState<string>(gallery[0]);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || 'Standard');
  const [selectedColor, setSelectedColor] = useState<string>(
    product.colors?.[0]?.name || 'Standard'
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState<boolean>(false);

  const isFavorited = isInWishlist(product.id);
  const hasDiscount =
    typeof product.originalPrice === 'number' &&
    product.originalPrice > product.price &&
    typeof product.discount === 'number' &&
    product.discount > 0;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleAddToCart = () => {
    if (product.stock <= 0) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${product.productName}`}
    >
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-4xl bg-[#FAF7F2] dark:bg-[#150D10] rounded-2xl shadow-2xl border border-[#E5DCCD] dark:border-[#2B1B22] overflow-hidden z-10">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-3.5 right-3.5 z-10 min-w-[44px] min-h-[44px] rounded-full bg-white/90 dark:bg-[#1E1317]/90 text-[#171414] dark:text-[#F6F1EA] flex items-center justify-center shadow-sm cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Gallery */}
          <div className="p-5 sm:p-6 bg-[#F3EDE3] dark:bg-[#1B1014] flex flex-col justify-between gap-3">
            <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-white dark:bg-[#12090C]">
              <SafeImage
                src={selectedImage}
                fallbackSrc={fallbackImage}
                alt={product.productName}
                className="w-full h-full object-cover object-top"
              />
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {gallery.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    aria-label={`View image ${idx + 1}`}
                    className={`w-14 h-18 rounded-lg overflow-hidden shrink-0 border-2 cursor-pointer ${
                      selectedImage === img
                        ? 'border-[#7D1128] dark:border-[#D4AF70]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={img}
                      fallbackSrc={fallbackImage}
                      alt=""
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[85vh]">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs text-[#6B5D5A] dark:text-[#B8A8A4] uppercase tracking-wider pr-8">
                <span>
                  {product.department} · {product.category}
                </span>
                {product.reviewsCount > 0 && (
                  <span className="flex items-center gap-1 text-[#171414] dark:text-[#F6F1EA] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#D4AF70] text-[#D4AF70]" />
                    <span className="font-semibold">{product.rating.toFixed(1)}</span>
                    <span className="text-[#6B5D5A] dark:text-[#B8A8A4]">
                      ({product.reviewsCount})
                    </span>
                  </span>
                )}
              </div>

              <h2 className="font-royal text-2xl sm:text-3xl font-semibold text-[#171414] dark:text-[#F6F1EA] leading-snug">
                {product.productName}
              </h2>

              <div className="flex items-baseline gap-3 tabular-nums">
                <span className="text-2xl font-bold text-[#171414] dark:text-[#F6F1EA]">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-sm text-[#7B6E6B] dark:text-[#8E7E7A] line-through">
                      ₹{product.originalPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs font-semibold text-[#7D1128] dark:text-[#E5C17A]">
                      {product.discount}% off
                    </span>
                  </>
                )}
              </div>

              {(product.fabric || product.occasion) && (
                <div className="p-3.5 rounded-xl bg-white dark:bg-[#1B1014] border border-[#E8DFD1] dark:border-[#2A1C21] space-y-1 text-xs">
                  {product.fabric && (
                    <p className="text-[#4E4442] dark:text-[#C9BCB8]">
                      <strong className="text-[#171414] dark:text-[#F6F1EA]">Fabric:</strong>{' '}
                      {product.fabric}
                    </p>
                  )}
                  {product.occasion && (
                    <p className="text-[#4E4442] dark:text-[#C9BCB8]">
                      <strong className="text-[#171414] dark:text-[#F6F1EA]">Occasion:</strong>{' '}
                      {product.occasion}
                    </p>
                  )}
                </div>
              )}

              {product.colors && product.colors.length > 0 && (
                <div>
                  <span className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider block mb-2">
                    Color: <span className="font-normal">{selectedColor}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    {product.colors.map((col) => (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => setSelectedColor(col.name)}
                        aria-label={`Select color ${col.name}`}
                        className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                          selectedColor === col.name
                            ? 'border-[#7D1128] dark:border-[#D4AF70] ring-2 ring-[#7D1128]/25'
                            : 'border-stone-300 dark:border-zinc-700'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {product.sizes && product.sizes.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider">
                      Size: <span className="font-normal">{selectedSize}</span>
                    </span>
                    <button
                      type="button"
                      onClick={onOpenSizeGuide}
                      className="text-xs font-semibold text-[#7D1128] dark:text-[#D4AF70] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Ruler className="w-3.5 h-3.5" /> Size Guide
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          selectedSize === size
                            ? 'bg-[#7D1128] text-white'
                            : 'bg-white dark:bg-[#1B1014] border border-[#D6CBB8] dark:border-[#36242A] text-[#171414] dark:text-[#F6F1EA]'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4 pt-1">
                <span className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider">
                  Quantity
                </span>
                <div className="flex items-center border border-[#D6CBB8] dark:border-[#36242A] rounded-lg bg-white dark:bg-[#1B1014] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 font-semibold text-[#171414] dark:text-[#F6F1EA] hover:bg-[#EFE8DC] dark:hover:bg-[#26171C] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="px-3 text-xs font-semibold tabular-nums text-[#171414] dark:text-[#F6F1EA]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                    aria-label="Increase quantity"
                    className="w-9 h-9 font-semibold text-[#171414] dark:text-[#F6F1EA] hover:bg-[#EFE8DC] dark:hover:bg-[#26171C] disabled:opacity-40 cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4] tabular-nums">
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#E8DFD1] dark:border-[#2A1C21] space-y-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={product.stock <= 0}
                  className={`flex-1 min-h-[46px] px-5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    isAdded
                      ? 'bg-emerald-700 text-white'
                      : product.stock <= 0
                      ? 'bg-stone-300 dark:bg-zinc-800 text-stone-500 cursor-not-allowed'
                      : 'btn-royal-primary'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {isAdded
                      ? `Added · ${selectedSize}`
                      : product.stock <= 0
                      ? 'Out of Stock'
                      : 'Add to Bag'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label={isFavorited ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`min-w-[46px] min-h-[46px] rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    isFavorited
                      ? 'bg-[#7D1128] text-white border-[#7D1128]'
                      : 'bg-white dark:bg-[#1B1014] border-[#D6CBB8] dark:border-[#36242A] text-[#171414] dark:text-[#F6F1EA]'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToDetails(product.id);
                }}
                className="w-full py-2 text-center text-xs font-semibold text-[#7D1128] dark:text-[#D4AF70] hover:underline cursor-pointer"
              >
                View Full Garment Details →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
