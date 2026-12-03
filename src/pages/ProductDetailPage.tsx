import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  ShoppingBag, 
  Star, 
  Ruler, 
  Truck, 
  ShieldCheck, 
  RefreshCw, 
  Check, 
  ChevronRight, 
  Send
} from 'lucide-react';
import { Product, ProductReview } from '../types';
import { useCart } from '../../src/context/CartContext';
import { useWishlist } from '../../src/context/WishlistContext';
import { useAuth } from '../../src/context/AuthContext';
import { fetchProductReviews, addProductReview } from '../services/reviewService';
import { ProductCard } from '../components/common/ProductCard';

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
  onQuickView
}) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { currentUser } = useAuth();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || '');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0]?.name || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState<boolean>(false);
  const [sizeError, setSizeError] = useState<string>('');

  // Reviews state
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState<boolean>(true);
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewSubmitted, setReviewSubmitted] = useState<boolean>(false);

  const isFavorited = isInWishlist(product.id);

  // Load reviews from Firestore
  useEffect(() => {
    let isMounted = true;
    const loadReviews = async () => {
      try {
        const fetched = await fetchProductReviews(product.id);
        if (isMounted) {
          setReviews(fetched);
          setLoadingReviews(false);
        }
      } catch (e) {
        console.warn('Reviews fetch note:', e);
        if (isMounted) setLoadingReviews(false);
      }
    };
    loadReviews();
    return () => { isMounted = false; };
  }, [product.id]);

  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 5);
  const formattedDelivery = deliveryDate.toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError('Please select a size first');
      return;
    }
    setSizeError('');
    if (product.stock <= 0) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (!selectedSize) {
      setSizeError('Please select a size first');
      return;
    }
    addToCart(product, selectedSize, selectedColor, quantity);
    onNavigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingReview(true);
    try {
      const reviewObj: Omit<ProductReview, 'id'> = {
        productId: product.id,
        userId: currentUser?.uid || 'guest_user',
        userName: currentUser?.displayName || 'Royal Patron',
        rating: newRating,
        comment: newComment.trim(),
        createdAt: new Date().toISOString()
      };
      const docId = await addProductReview(reviewObj);
      setReviews(prev => [{ id: docId, ...reviewObj }, ...prev]);
      setNewComment('');
      setReviewSubmitted(true);
      setTimeout(() => setReviewSubmitted(false), 4000);
    } catch (err) {
      console.warn('Review submit fallback:', err);
      setReviews(prev => [{
        id: `rev_${Date.now()}`,
        productId: product.id,
        userId: currentUser?.uid || 'guest',
        userName: currentUser?.displayName || 'Royal Patron',
        rating: newRating,
        comment: newComment.trim(),
        createdAt: new Date().toISOString()
      }, ...prev]);
      setNewComment('');
      setReviewSubmitted(true);
    } finally {
      setSubmittingReview(false);
    }
  };

  const relatedProducts = allProducts
    .filter(p => p.id !== product.id && (p.department === product.department || p.category === product.category))
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
      
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 font-medium">
        <button onClick={() => onNavigate('/')} className="hover:text-[#8B112B] dark:hover:text-[#D4AF70]">Home</button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button onClick={() => onNavigate(`/${product.department}`)} className="hover:text-[#8B112B] dark:hover:text-[#D4AF70] capitalize">
          {product.department}'s Collection
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-400 dark:text-gray-500 capitalize">{product.category}</span>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#8B112B] dark:text-[#D4AF70] font-semibold truncate max-w-xs">{product.productName}</span>
      </nav>

      {/* Main Product Showcase Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* Left: Gallery & Zoom Showcase */}
        <div className="space-y-4">
          <div className="relative aspect-[3/4] w-full rounded-3xl overflow-hidden bg-[#EDE1D0]/30 dark:bg-[#14090E] shadow-2xl border border-[#D4AF70]/30 group">
            <img
              src={product.images[activeImageIndex] || product.images[0]}
              alt={product.productName}
              className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
            />
            {/* Wishlist Button */}
            <button
              onClick={() => toggleWishlist(product)}
              className={`absolute top-4 right-4 z-10 w-11 h-11 rounded-full flex items-center justify-center transition shadow-xl ${
                isFavorited 
                  ? 'bg-[#8B112B] text-[#D4AF70] border border-[#D4AF70]' 
                  : 'bg-white/85 dark:bg-[#1C0F15]/90 hover:bg-white text-[#8B112B] dark:text-[#D4AF70]'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-[#D4AF70]' : ''}`} />
            </button>
          </div>

          {/* Thumbnails list */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-20 h-24 rounded-2xl overflow-hidden shrink-0 border-2 transition ${
                    activeImageIndex === idx 
                      ? 'border-[#8B112B] ring-2 ring-[#D4AF70]/50 shadow-md scale-105' 
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Trust Guarantees */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#EDE1D0] dark:border-[#2C141D] text-center text-[11px] text-[#171414] dark:text-[#EDE1D0]">
            <div className="p-3 rounded-2xl bg-white/70 dark:bg-[#140A0E] border border-[#D4AF70]/20 space-y-1">
              <Truck className="w-4 h-4 text-[#8B112B] dark:text-[#D4AF70] mx-auto" />
              <p className="font-bold">Complimentary Shipping</p>
              <p className="text-gray-400 text-[10px]">Above ₹5,000</p>
            </div>
            <div className="p-3 rounded-2xl bg-white/70 dark:bg-[#140A0E] border border-[#D4AF70]/20 space-y-1">
              <ShieldCheck className="w-4 h-4 text-[#8B112B] dark:text-[#D4AF70] mx-auto" />
              <p className="font-bold">100% Authentic Silk</p>
              <p className="text-gray-400 text-[10px]">Certified Masterloom</p>
            </div>
            <div className="p-3 rounded-2xl bg-white/70 dark:bg-[#140A0E] border border-[#D4AF70]/20 space-y-1">
              <RefreshCw className="w-4 h-4 text-[#8B112B] dark:text-[#D4AF70] mx-auto" />
              <p className="font-bold">7-Day Fit Guarantee</p>
              <p className="text-gray-400 text-[10px]">Free Size Exchange</p>
            </div>
          </div>
        </div>

        {/* Right: Specifications, Selection & Order Actions */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] uppercase tracking-wider mb-2">
              <span>{product.department}'s Collection • {product.category}</span>
              <div className="flex items-center gap-1.5 text-[#171414] dark:text-[#FFF9F0]">
                <Star className="w-4 h-4 fill-[#D4AF70] text-[#D4AF70]" />
                <span className="font-bold">{product.rating.toFixed(1)}</span>
                <span className="text-gray-400">({product.reviewsCount} reviews)</span>
              </div>
            </div>

            <h1 className="font-royal text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#171414] dark:text-[#FFF9F0] leading-tight">
              {product.productName}
            </h1>

            {/* Price section */}
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-black text-[#8B112B] dark:text-[#D4AF70]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-lg text-gray-400 dark:text-gray-500 line-through">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 font-extrabold text-xs">
                    {product.discount}% OFF
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-gray-400 mt-1">Inclusive of all taxes & luxury keepsake packaging</p>
          </div>

          {/* Description */}
          <div className="p-4 rounded-2xl bg-[#EDE1D0]/40 dark:bg-[#160B10] border border-[#D4AF70]/30 text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed font-serif-luxury">
            {product.description}
          </div>

          {/* Available Colors */}
          {product.colors.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[#171414] dark:text-[#FFF9F0] uppercase tracking-wider">
                  Colorway: <span className="text-[#8B112B] dark:text-[#D4AF70]">{selectedColor}</span>
                </span>
              </div>
              <div className="flex items-center gap-3">
                {product.colors.map(col => (
                  <button
                    key={col.name}
                    onClick={() => setSelectedColor(col.name)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 transition ${
                      selectedColor === col.name 
                        ? 'border-[#8B112B] bg-[#EDE1D0]/60 dark:bg-[#201016] shadow-sm' 
                        : 'border-transparent bg-white dark:bg-[#160B10] hover:bg-gray-50 dark:hover:bg-[#201016]'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: col.hex }}></span>
                    <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">{col.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Available Sizes & Size Chart */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#171414] dark:text-[#FFF9F0] uppercase tracking-wider">
                Select Size: <span className="text-[#8B112B] dark:text-[#D4AF70]">{selectedSize || 'Choose below'}</span>
              </span>
              <button
                onClick={onOpenSizeGuide}
                className="text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] hover:underline flex items-center gap-1"
              >
                <Ruler className="w-3.5 h-3.5" /> Royal Size Guide
              </button>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map(size => (
                <button
                  key={size}
                  onClick={() => { setSelectedSize(size); setSizeError(''); }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                    selectedSize === size
                      ? 'bg-[#8B112B] text-[#FFF9F0] ring-2 ring-[#D4AF70]/60'
                      : 'bg-white dark:bg-[#160B10] border border-[#D4AF70]/40 text-[#171414] dark:text-[#EDE1D0] hover:bg-[#EDE1D0]/60 dark:hover:bg-[#241018]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            {sizeError && (
              <p className="text-xs text-red-600 dark:text-red-400 font-bold mt-1.5">{sizeError}</p>
            )}
          </div>

          {/* Quantity & Stock Status */}
          <div className="flex items-center gap-6 pt-2">
            <div>
              <span className="text-xs font-bold text-[#171414] dark:text-[#FFF9F0] uppercase tracking-wider block mb-1.5">
                Quantity
              </span>
              <div className="flex items-center border border-[#D4AF70]/50 rounded-xl bg-white dark:bg-[#160B10] overflow-hidden shadow-inner">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3.5 py-1.5 font-bold text-sm text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/40 dark:hover:bg-[#201016]"
                >
                  -
                </button>
                <span className="px-4 py-1.5 text-xs font-bold text-gray-900 dark:text-gray-100">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                  className="px-3.5 py-1.5 font-bold text-sm text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/40 dark:hover:bg-[#201016] disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <span className="text-xs font-bold text-[#171414] dark:text-[#FFF9F0] uppercase tracking-wider block mb-1.5">
                Vault Availability
              </span>
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 text-xs font-bold border border-emerald-200 dark:border-emerald-800">
                  <Check className="w-3.5 h-3.5" /> In Stock ({product.stock} units left)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-400 text-xs font-bold border border-red-200 dark:border-red-800">
                  Sold Out
                </span>
              )}
            </div>
          </div>

          {/* Delivery & Pincode Estimate */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#160B10] border border-[#D4AF70]/30 text-xs space-y-1.5">
            <div className="flex items-center gap-2 text-[#8B112B] dark:text-[#D4AF70] font-bold">
              <Truck className="w-4 h-4 text-[#D4AF70]" />
              <span>Estimated Delivery to Your Palace:</span>
            </div>
            <p className="text-gray-700 dark:text-gray-300">
              Orders placed today arrive by <strong className="text-[#171414] dark:text-[#FFF9F0]">{formattedDelivery}</strong> with signature required courier.
            </p>
          </div>

          {/* Action Buttons: Add to Cart & Buy Now */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className={`flex-1 py-4 px-6 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition transform hover:-translate-y-0.5 ${
                isAdded 
                  ? 'bg-emerald-600 text-white' 
                  : product.stock <= 0 
                  ? 'bg-gray-400 text-white cursor-not-allowed' 
                  : 'foam-button-primary'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-[#D4AF70]" />
              {isAdded ? 'Added to Royal Bag!' : 'Add to Bag'}
            </button>

            <button
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
              className="flex-1 py-4 px-6 rounded-2xl foam-button-gold text-[#171414] text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition transform hover:-translate-y-0.5"
            >
              <span>Buy Now</span>
            </button>
          </div>

          {/* Product Specifications Table */}
          <div className="pt-6 border-t border-[#EDE1D0] dark:border-[#2C141D] space-y-3">
            <h3 className="font-royal text-sm font-bold text-[#8B112B] dark:text-[#D4AF70]">
              Atelier Specifications
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-white/60 dark:bg-[#160B10]">
                <strong className="text-gray-500 dark:text-gray-400 block text-[10px] uppercase tracking-wider">Fabric & Weave:</strong> 
                <span className="text-gray-800 dark:text-gray-200 font-semibold">{product.fabric}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/60 dark:bg-[#160B10]">
                <strong className="text-gray-500 dark:text-gray-400 block text-[10px] uppercase tracking-wider">Work Technique:</strong> 
                <span className="text-gray-800 dark:text-gray-200 font-semibold">{product.workTechnique || 'Handcrafted Zardozi'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/60 dark:bg-[#160B10]">
                <strong className="text-gray-500 dark:text-gray-400 block text-[10px] uppercase tracking-wider">Occasion:</strong> 
                <span className="text-gray-800 dark:text-gray-200 font-semibold">{product.occasion}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/60 dark:bg-[#160B10]">
                <strong className="text-gray-500 dark:text-gray-400 block text-[10px] uppercase tracking-wider">Dispatch Window:</strong> 
                <span className="text-gray-800 dark:text-gray-200 font-semibold">{product.dispatchWindow || 'Ready to Ship (24-48 Hours)'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/60 dark:bg-[#160B10] col-span-2">
                <strong className="text-gray-500 dark:text-gray-400 block text-[10px] uppercase tracking-wider">Care Instructions:</strong> 
                <span className="text-gray-800 dark:text-gray-200">{product.careInstructions || 'Professional Dry clean recommended. Store in breathable muslin cover.'}</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Customer Reviews Section */}
      <section className="pt-12 border-t border-[#D4AF70]/30 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-royal text-2xl font-bold text-[#171414] dark:text-[#FFF9F0]">Patron Reviews & Ratings</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Verified reviews from royal patrons across India</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center text-[#D4AF70]">
              {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-4 h-4 fill-current" />)}
            </div>
            <span className="text-sm font-black text-[#8B112B] dark:text-[#D4AF70]">{product.rating.toFixed(1)} / 5.0</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Write Review Form */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#160B10] border border-[#D4AF70]/30 shadow-sm space-y-4">
            <h3 className="font-royal text-sm font-bold text-[#8B112B] dark:text-[#D4AF70]">Write a Review</h3>
            {reviewSubmitted && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 text-xs font-semibold">
                Thank you! Your royal review has been added.
              </div>
            )}
            <form onSubmit={handleReviewSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block mb-1">Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setNewRating(star)}
                      className="p-1 hover:scale-110 transition"
                    >
                      <Star className={`w-5 h-5 ${newRating >= star ? 'fill-[#D4AF70] text-[#D4AF70]' : 'text-gray-300 dark:text-gray-600'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block mb-1">Your Thoughts on the Silhouette & Fabric</label>
                <textarea
                  rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Describe the fabric quality, stitching, embroidery detail..."
                  required
                  className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-[#8B112B]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-2.5 rounded-xl foam-button-primary text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5 text-[#D4AF70]" />
                {submittingReview ? 'Submitting...' : 'Post Review'}
              </button>
            </form>
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-2 space-y-4">
            {loadingReviews ? (
              <div className="space-y-3">
                <div className="h-20 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse"></div>
                <div className="h-20 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse"></div>
              </div>
            ) : reviews.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[#EDE1D0]/30 dark:bg-[#160B10] text-xs text-gray-500">
                Be the first royal patron to review this exquisite garment!
              </div>
            ) : (
              reviews.map(rev => (
                <div key={rev.id} className="p-4 rounded-2xl bg-white dark:bg-[#160B10] border border-[#EDE1D0] dark:border-[#2C141D] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#171414] dark:text-[#FFF9F0]">{rev.userName}</span>
                    <div className="flex items-center gap-0.5 text-[#D4AF70]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-700 dark:text-gray-300">{rev.comment}</p>
                  <p className="text-[10px] text-gray-400">{new Date(rev.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
              ))
            )}
          </div>

        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-12 border-t border-[#D4AF70]/30 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-royal text-2xl font-bold text-[#171414] dark:text-[#FFF9F0]">Coordinated Ensembles</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Complete the celebration look with matching regal attire</p>
            </div>
            <button
              onClick={() => onNavigate(`/${product.department}`)}
              className="text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] hover:underline flex items-center gap-1"
            >
              View All In {product.department} →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map(p => (
              <ProductCard
                key={p.id}
                product={p}
                onSelect={onSelectProduct}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        </section>
      )}

    </div>
  );
};
