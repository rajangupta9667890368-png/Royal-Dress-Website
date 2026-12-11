import React, { useState, useEffect, useMemo } from 'react';
import {
  Heart,
  ShoppingBag,
  Star,
  Ruler,
  Truck,
  RefreshCw,
  Check,
  ChevronRight,
  Send,
  AlertCircle,
  Sparkles,
  ZoomIn,
  ZoomOut,
  X,
} from 'lucide-react';
import { Product, ProductReview } from '../types';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { fetchProductReviews, addProductReview } from '../services/reviewService';
import { ProductCard } from '../components/common/ProductCard';
import { SafeImage } from '../components/common/SafeImage';
import { resolveProductGallery, resolveDepartmentFallbackImage } from '../utils/royalMedia';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  onNavigate: (path: string) => void;
  onSelectProduct: (productId: string) => void;
  onOpenSizeGuide: () => void;
  onQuickView: (product: Product) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  allProducts,
  onNavigate,
  onSelectProduct,
  onOpenSizeGuide,
  onQuickView,
}) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { currentUser } = useAuth();
  const { settings } = useStore();

  const gallery = useMemo(() => resolveProductGallery(product), [product]);
  const fallbackImage = resolveDepartmentFallbackImage(product.department);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || '');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors?.[0]?.name || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState<boolean>(false);
  const [sizeError, setSizeError] = useState<string>('');
  const [isZoomOpen, setIsZoomOpen] = useState<boolean>(false);
  const [zoomMagnified, setZoomMagnified] = useState<boolean>(false);

  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState<boolean>(true);
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewSubmitted, setReviewSubmitted] = useState<boolean>(false);
  const [reviewError, setReviewError] = useState<string>('');

  const isFavorited = isInWishlist(product.id);

  // Extract lining description from product fabric if provided in catalog data
  const liningNote = useMemo(() => {
    const match = (product.fabric || '').match(/(?:with\s+)([^,]+lining[^,]*)/i);
    return match ? match[1].trim() : null;
  }, [product.fabric]);

  // Reset image/selection when switching products
  useEffect(() => {
    setActiveImageIndex(0);
    setSelectedSize(product.sizes?.[0] || '');
    setSelectedColor(product.colors?.[0]?.name || '');
    setQuantity(1);
    setSizeError('');
    setIsZoomOpen(false);
    setZoomMagnified(false);
  }, [product]);

  // Escape-to-close zoom viewer
  useEffect(() => {
    if (!isZoomOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsZoomOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isZoomOpen]);

  useEffect(() => {
    let isMounted = true;
    const loadReviews = async () => {
      setLoadingReviews(true);
      try {
        const fetched = await fetchProductReviews(product.id);
        if (isMounted) {
          setReviews(fetched);
        }
      } catch (e) {
        console.warn('Reviews fetch note:', e);
      } finally {
        if (isMounted) setLoadingReviews(false);
      }
    };
    loadReviews();
    return () => {
      isMounted = false;
    };
  }, [product.id]);

  const handleAddToCart = () => {
    if (!selectedSize && product.sizes && product.sizes.length > 0) {
      setSizeError('Please select a size first');
      return;
    }
    setSizeError('');
    if (product.stock <= 0) return;
    addToCart(product, selectedSize || 'Standard', selectedColor || 'Default', quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (!selectedSize && product.sizes && product.sizes.length > 0) {
      setSizeError('Please select a size first');
      return;
    }
    if (product.stock <= 0) return;
    addToCart(product, selectedSize || 'Standard', selectedColor || 'Default', quantity);
    onNavigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setReviewError('Please sign in to submit a product review.');
      return;
    }
    if (!newComment.trim()) return;
    setReviewError('');
    setSubmittingReview(true);
    try {
      const reviewObj: Omit<ProductReview, 'id'> = {
        productId: product.id,
        userId: currentUser.uid,
        userName: currentUser.displayName || 'Verified Shopper',
        rating: newRating,
        comment: newComment.trim(),
        createdAt: new Date().toISOString(),
      };
      const docId = await addProductReview(reviewObj);
      setReviews((prev) => [{ id: docId, ...reviewObj }, ...prev]);
      setNewComment('');
      setReviewSubmitted(true);
      setTimeout(() => setReviewSubmitted(false), 4000);
    } catch (err) {
      console.warn('Review submit error:', err);
      setReviewError('Unable to post review right now. Ensure you are signed in and Firestore rules allow posting.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id && (p.department === product.department || p.category === product.category))
    .slice(0, 4);

  const reviewCount = Math.max(reviews.length, product.reviewsCount || 0);
  const displayedRating =
    reviews.length > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
      : product.rating || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-16">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6B5D5A] dark:text-[#B8A8A4] font-medium flex-wrap">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="hover:text-[#7D1128] dark:hover:text-[#D4AF70] transition-colors cursor-pointer"
        >
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <button
          type="button"
          onClick={() => onNavigate(`/${product.department}`)}
          className="hover:text-[#7D1128] dark:hover:text-[#D4AF70] capitalize transition-colors cursor-pointer"
        >
          {product.department}&apos;s Clothing
        </button>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="capitalize">{product.category}</span>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-[#7D1128] dark:text-[#D4AF70] font-semibold truncate max-w-xs">
          {product.productName}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Left: Sticky Garment Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 lg:self-start space-y-4">
          <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-[#EFE7DA] dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] group">
            <div
              role="button"
              tabIndex={0}
              aria-label={`Zoom photo of ${product.productName}`}
              onClick={() => {
                setZoomMagnified(false);
                setIsZoomOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setZoomMagnified(false);
                  setIsZoomOpen(true);
                }
              }}
              className="w-full h-full cursor-zoom-in"
            >
              <SafeImage
                src={gallery[activeImageIndex] || gallery[0]}
                fallbackSrc={fallbackImage}
                alt={product.productName}
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label={isFavorited ? `Remove ${product.productName} from wishlist` : `Save ${product.productName} to wishlist`}
              className={`absolute top-4 right-4 z-10 w-11 h-11 rounded-full flex items-center justify-center transition-colors shadow-md cursor-pointer ${
                isFavorited
                  ? 'bg-[#7D1128] text-[#D4AF70] border border-[#D4AF70]/50'
                  : 'bg-[#FAF7F2]/95 dark:bg-[#1B1014]/95 hover:bg-white text-[#7D1128] dark:text-[#D4AF70] border border-[#E6DDD0] dark:border-[#2B1B20]'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoomMagnified(false);
                setIsZoomOpen(true);
              }}
              aria-label={`Open full view for ${product.productName}`}
              className="absolute bottom-4 right-4 z-10 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#FAF7F2]/95 dark:bg-[#1B1014]/95 text-[#171414] dark:text-[#F6F1EA] border border-[#E6DDD0] dark:border-[#2B1B20] text-xs font-medium inline-flex items-center gap-1.5 shadow-sm hover:bg-white dark:hover:bg-[#24161B] cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span>Inspect</span>
            </button>
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {gallery.map((img, idx) => (
                <button
                  type="button"
                  key={`${img}-${idx}`}
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View image ${idx + 1} of ${product.productName}`}
                  className={`w-20 h-24 rounded-xl overflow-hidden shrink-0 border-2 transition cursor-pointer ${
                    activeImageIndex === idx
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

          {/* Grounded Store & Garment Summary */}
          <div className="grid grid-cols-3 gap-3 pt-2 text-center text-[11px] text-[#171414] dark:text-[#F6F1EA]">
            <div className="p-3 rounded-xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-1">
              <Truck className="w-4 h-4 text-[#7D1128] dark:text-[#D4AF70] mx-auto" />
              <p className="font-semibold">India Delivery</p>
              <p className="text-[#6B5D5A] dark:text-[#B8A8A4] text-[10px] tabular-nums">
                Free above {settings.currencySymbol}
                {settings.freeShippingThreshold.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-1">
              <Sparkles className="w-4 h-4 text-[#7D1128] dark:text-[#D4AF70] mx-auto" />
              <p className="font-semibold line-clamp-1">{product.fabric}</p>
              <p className="text-[#6B5D5A] dark:text-[#B8A8A4] text-[10px] line-clamp-1">
                {product.workTechnique || 'Atelier Finished'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-1">
              <RefreshCw className="w-4 h-4 text-[#7D1128] dark:text-[#D4AF70] mx-auto" />
              <p className="font-semibold">Size Exchange</p>
              <p className="text-[#6B5D5A] dark:text-[#B8A8A4] text-[10px]">Within 7 days</p>
            </div>
          </div>
        </div>

        {/* Right: Garment Details & Purchase Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#7D1128] dark:text-[#D4AF70] uppercase tracking-[0.14em] mb-2">
              <span>
                {product.department} · {product.category}
              </span>
              {reviewCount > 0 && displayedRating > 0 && (
                <div className="flex items-center gap-1.5 text-[#171414] dark:text-[#F6F1EA] normal-case tracking-normal tabular-nums">
                  <Star className="w-4 h-4 fill-[#D4AF70] text-[#D4AF70]" />
                  <span className="font-semibold">{displayedRating.toFixed(1)}</span>
                  <span className="text-[#6B5D5A] dark:text-[#B8A8A4]">({reviewCount})</span>
                </div>
              )}
            </div>

            <h1 className="font-royal text-3xl sm:text-4xl font-bold text-[#171414] dark:text-[#F6F1EA] leading-tight">
              {product.productName}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-bold text-[#171414] dark:text-[#F6F1EA]">
                {settings.currencySymbol}
                {product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-lg text-[#6B5D5A] dark:text-[#9E8F8C] line-through">
                    {settings.currencySymbol}
                    {product.originalPrice.toLocaleString('en-IN')}
                  </span>
                  {product.discount > 0 && (
                    <span className="px-2.5 py-0.5 rounded-md bg-[#7D1128]/10 dark:bg-[#D4AF70]/15 text-[#7D1128] dark:text-[#D4AF70] font-semibold text-xs">
                      {product.discount}% OFF
                    </span>
                  )}
                </>
              )}
            </div>
            <p className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4] mt-1.5">
              {settings.taxInclusive
                ? 'Inclusive of all taxes.'
                : `Plus applicable ${settings.gstPercent}% GST at checkout.`}
            </p>
          </div>

          <p className="text-sm text-[#4A4240] dark:text-[#D5CBC7] leading-relaxed border-y border-[#E6DDD0] dark:border-[#2B1B20] py-5">
            {product.description}
          </p>

          {product.colors && product.colors.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider">
                  Color: <span className="text-[#7D1128] dark:text-[#D4AF70]">{selectedColor}</span>
                </span>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                {product.colors.map((col) => (
                  <button
                    type="button"
                    key={col.name}
                    onClick={() => setSelectedColor(col.name)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      selectedColor === col.name
                        ? 'border-[#7D1128] dark:border-[#D4AF70] bg-white dark:bg-[#1B1014] text-[#171414] dark:text-[#F6F1EA]'
                        : 'border-[#E6DDD0] dark:border-[#2B1B20] bg-white/70 dark:bg-[#150D10] text-[#574D4B] dark:text-[#C9BCB8] hover:border-[#7D1128]/50'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: col.hex }}
                    />
                    <span>{col.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider">
                Size: <span className="text-[#7D1128] dark:text-[#D4AF70]">{selectedSize || 'Select'}</span>
              </span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="text-xs font-semibold text-[#7D1128] dark:text-[#D4AF70] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" /> Size Guide
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="text-xs font-medium text-[#574D4B] dark:text-[#C9BCB8] hover:text-[#7D1128] dark:hover:text-[#D4AF70] hover:underline cursor-pointer"
                >
                  Fit &amp; Sizing Inquiry
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  type="button"
                  key={size}
                  onClick={() => {
                    setSelectedSize(size);
                    setSizeError('');
                  }}
                  className={`min-w-[48px] px-4 py-2.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedSize === size
                      ? 'bg-[#7D1128] border-[#7D1128] text-[#FAF7F2]'
                      : 'bg-white dark:bg-[#150D10] border-[#E6DDD0] dark:border-[#2B1B20] text-[#171414] dark:text-[#F6F1EA] hover:border-[#7D1128]/60 dark:hover:border-[#D4AF70]/60'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            {sizeError && <p className="text-xs text-red-600 dark:text-red-400 font-semibold mt-1.5">{sizeError}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <div>
              <span className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider block mb-1.5">
                Quantity
              </span>
              <div className="inline-flex items-center border border-[#E6DDD0] dark:border-[#2B1B20] rounded-lg bg-white dark:bg-[#150D10] overflow-hidden">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3.5 py-2 font-semibold text-sm text-[#171414] dark:text-[#F6F1EA] hover:bg-[#EFE7DA] dark:hover:bg-[#1F1418] cursor-pointer"
                >
                  −
                </button>
                <span className="px-4 py-2 text-xs font-semibold tabular-nums text-[#171414] dark:text-[#F6F1EA]">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity(Math.min(Math.max(1, product.stock), quantity + 1))}
                  disabled={quantity >= product.stock}
                  className="px-3.5 py-2 font-semibold text-sm text-[#171414] dark:text-[#F6F1EA] hover:bg-[#EFE7DA] dark:hover:bg-[#1F1418] disabled:opacity-40 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider block mb-1.5">
                Availability
              </span>
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-900 tabular-nums">
                  <Check className="w-3.5 h-3.5" /> In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs font-semibold border border-red-200 dark:border-red-900">
                  Out of Stock
                </span>
              )}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] text-xs space-y-1">
            <div className="flex items-center gap-2 text-[#171414] dark:text-[#F6F1EA] font-semibold">
              <Truck className="w-4 h-4 text-[#7D1128] dark:text-[#D4AF70]" />
              <span>Dispatch & Shipping</span>
            </div>
            <p className="text-[#574D4B] dark:text-[#C9BCB8]">
              {product.dispatchWindow || 'Standard dispatch timing shown at checkout.'}{' '}
              Complimentary shipping on orders above{' '}
              <span className="tabular-nums font-medium">
                {settings.currencySymbol}
                {settings.freeShippingThreshold.toLocaleString('en-IN')}
              </span>
              .
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className={`flex-1 py-4 px-6 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isAdded
                  ? 'bg-emerald-700 text-white'
                  : product.stock <= 0
                  ? 'bg-neutral-400 text-white cursor-not-allowed'
                  : 'bg-[#7D1128] hover:bg-[#5E0B1D] text-[#FAF7F2]'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{isAdded ? 'Added to Bag' : 'Add to Bag'}</span>
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
              className="flex-1 py-4 px-6 rounded-xl border border-[#7D1128] dark:border-[#D4AF70] text-[#7D1128] dark:text-[#D4AF70] hover:bg-[#7D1128]/5 dark:hover:bg-[#D4AF70]/10 disabled:opacity-40 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Proceed to Checkout</span>
            </button>
          </div>

          {/* Garment Specifications */}
          <div className="pt-6 border-t border-[#E6DDD0] dark:border-[#2B1B20] space-y-3">
            <h2 className="font-royal text-lg font-bold text-[#171414] dark:text-[#F6F1EA]">
              Garment Specifications
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20]">
                <strong className="text-[#6B5D5A] dark:text-[#B8A8A4] block text-[10px] uppercase tracking-wider mb-0.5">
                  Fabric
                </strong>
                <span className="text-[#171414] dark:text-[#F6F1EA] font-medium">{product.fabric}</span>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20]">
                <strong className="text-[#6B5D5A] dark:text-[#B8A8A4] block text-[10px] uppercase tracking-wider mb-0.5">
                  Work & Detailing
                </strong>
                <span className="text-[#171414] dark:text-[#F6F1EA] font-medium">
                  {product.workTechnique || 'Atelier Embossed / Embroidered'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20]">
                <strong className="text-[#6B5D5A] dark:text-[#B8A8A4] block text-[10px] uppercase tracking-wider mb-0.5">
                  Occasion
                </strong>
                <span className="text-[#171414] dark:text-[#F6F1EA] font-medium">{product.occasion}</span>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20]">
                <strong className="text-[#6B5D5A] dark:text-[#B8A8A4] block text-[10px] uppercase tracking-wider mb-0.5">
                  Dispatch Window
                </strong>
                <span className="text-[#171414] dark:text-[#F6F1EA] font-medium">
                  {product.dispatchWindow || 'Ready to Ship'}
                </span>
              </div>
              {liningNote && (
                <div className="p-3 rounded-xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20]">
                  <strong className="text-[#6B5D5A] dark:text-[#B8A8A4] block text-[10px] uppercase tracking-wider mb-0.5">
                    Lining
                  </strong>
                  <span className="text-[#171414] dark:text-[#F6F1EA] font-medium capitalize">
                    {liningNote}
                  </span>
                </div>
              )}
              <div className="p-3 rounded-xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20]">
                <strong className="text-[#6B5D5A] dark:text-[#B8A8A4] block text-[10px] uppercase tracking-wider mb-0.5">
                  Returns &amp; Exchange
                </strong>
                <button
                  type="button"
                  onClick={() => onNavigate('/returns-policy')}
                  className="text-[#7D1128] dark:text-[#D4AF70] font-medium hover:underline text-left cursor-pointer"
                >
                  7-day size exchange · View policy
                </button>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] col-span-2">
                <strong className="text-[#6B5D5A] dark:text-[#B8A8A4] block text-[10px] uppercase tracking-wider mb-0.5">
                  Care Instructions
                </strong>
                <span className="text-[#4A4240] dark:text-[#D5CBC7]">
                  {product.careInstructions || 'Dry clean only. Store folded in breathable muslin wrap.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="pt-12 border-t border-[#E6DDD0] dark:border-[#2B1B20] space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-royal text-2xl font-bold text-[#171414] dark:text-[#F6F1EA]">
              Customer Reviews
            </h2>
            <p className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4] mt-1">
              Reviews submitted by signed-in Royal Threads customers
            </p>
          </div>
          {reviewCount > 0 && displayedRating > 0 && (
            <div className="flex items-center gap-2 tabular-nums">
              <div className="flex items-center text-[#D4AF70]">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i <= Math.round(displayedRating) ? 'fill-current' : 'opacity-30'}`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-[#171414] dark:text-[#F6F1EA]">
                {displayedRating.toFixed(1)} / 5.0
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-4">
            <h3 className="font-royal text-lg font-bold text-[#171414] dark:text-[#F6F1EA]">Write a Review</h3>
            {reviewSubmitted && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
                Thank you. Your review has been published.
              </div>
            )}
            {reviewError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{reviewError}</span>
              </div>
            )}

            {!currentUser ? (
              <div className="space-y-3 text-xs text-[#574D4B] dark:text-[#C9BCB8]">
                <p>Sign in to your Royal Threads account to leave feedback on fit, fabric, and finish.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('/login')}
                  className="w-full py-2.5 rounded-xl bg-[#7D1128] hover:bg-[#5E0B1D] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Sign In to Review
                </button>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#171414] dark:text-[#F6F1EA] block mb-1">Rating</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        aria-label={`Rate ${star} stars`}
                        onClick={() => setNewRating(star)}
                        className="p-1 hover:scale-110 transition cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            newRating >= star ? 'fill-[#D4AF70] text-[#D4AF70]' : 'text-gray-300 dark:text-gray-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#171414] dark:text-[#F6F1EA] block mb-1">
                    Your Experience
                  </label>
                  <textarea
                    rows={3}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Share notes on fit, fabric weight, and craftsmanship..."
                    required
                    className="w-full p-3 rounded-xl border border-[#E6DDD0] dark:border-[#2B1B20] bg-transparent text-xs text-[#171414] dark:text-[#F6F1EA] focus:outline-none focus:border-[#7D1128]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full py-2.5 rounded-xl bg-[#7D1128] hover:bg-[#5E0B1D] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingReview ? 'Submitting...' : 'Post Review'}</span>
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-2 space-y-4">
            {loadingReviews ? (
              <div className="space-y-3">
                <div className="h-20 bg-[#EFE7DA] dark:bg-[#1B1014] rounded-2xl animate-pulse" />
                <div className="h-20 bg-[#EFE7DA] dark:bg-[#1B1014] rounded-2xl animate-pulse" />
              </div>
            ) : reviews.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] text-xs text-[#6B5D5A] dark:text-[#B8A8A4]">
                No customer reviews have been posted for this garment yet.
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-[#171414] dark:text-[#F6F1EA]">{rev.userName}</span>
                    <div className="flex items-center gap-0.5 text-[#D4AF70]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-[#4A4240] dark:text-[#D5CBC7]">{rev.comment}</p>
                  <p className="text-[10px] text-[#6B5D5A] dark:text-[#9E8F8C]">
                    {new Date(rev.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="pt-12 border-t border-[#E6DDD0] dark:border-[#2B1B20] space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-royal text-2xl font-bold text-[#171414] dark:text-[#F6F1EA]">
                You May Also Consider
              </h2>
              <p className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4] mt-0.5">
                More {product.department}&apos;s occasionwear from our collection
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(`/${product.department}`)}
              className="text-xs font-semibold text-[#7D1128] dark:text-[#D4AF70] hover:underline capitalize cursor-pointer"
            >
              View All {product.department}&apos;s →
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} onSelect={onSelectProduct} onQuickView={onQuickView} />
            ))}
          </div>
        </section>
      )}

      {/* Image Zoom Lightbox Modal */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex flex-col p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Enlarged garment view: ${product.productName}`}
        >
          <div className="flex items-center justify-between gap-4 text-white pb-3 max-w-5xl w-full mx-auto">
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{product.productName}</p>
              <p className="text-xs text-stone-300 truncate">{product.fabric}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setZoomMagnified((prev) => !prev)}
                aria-label={zoomMagnified ? 'Zoom out to fit' : 'Zoom in 2x'}
                className="min-h-[42px] px-3.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {zoomMagnified ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                <span>{zoomMagnified ? '1x Fit' : '2x Detail'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="Close zoom viewer"
                className="min-w-[44px] min-h-[44px] rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            className="flex-1 overflow-auto flex items-center justify-center max-w-5xl w-full mx-auto rounded-xl"
            onClick={() => setZoomMagnified((prev) => !prev)}
          >
            <SafeImage
              src={gallery[activeImageIndex] || gallery[0]}
              fallbackSrc={fallbackImage}
              alt={product.productName}
              loading="eager"
              className={`max-h-[75vh] w-auto rounded-xl object-contain transition-transform duration-300 cursor-zoom-in ${
                zoomMagnified ? 'scale-150 cursor-zoom-out' : 'scale-100'
              }`}
            />
          </div>

          {gallery.length > 1 && (
            <div className="flex justify-center gap-2 pt-3">
              {gallery.map((img, idx) => (
                <button
                  key={`${img}-zoom-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`Inspect photo ${idx + 1}`}
                  className={`w-14 h-16 rounded-lg overflow-hidden border-2 cursor-pointer ${
                    activeImageIndex === idx ? 'border-[#D4AF70]' : 'border-transparent opacity-60 hover:opacity-100'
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
      )}
    </div>
  );
};
