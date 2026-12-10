import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Trash2, 
  ArrowRight, 
  Tag, 
  Sparkles, 
  Crown, 
  Truck
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { SafeImage } from '../components/common/SafeImage';
import { resolveProductImage, resolveDepartmentFallbackImage } from '../utils/royalMedia';

interface CartPageProps {
  onNavigate: (path: string) => void;
  onSelectProduct: (productId: string) => void;
}

export const CartPage: React.FC<CartPageProps> = ({ onNavigate, onSelectProduct }) => {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    discount,
    couponCode,
    applyCoupon,
    removeCoupon,
    deliveryCharge,
    finalTotal,
    freeShippingThreshold
  } = useCart();

  const [inputCoupon, setInputCoupon] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;
    const res = applyCoupon(inputCoupon);
    setCouponFeedback(res);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-[#EFE7DA] dark:bg-[#1C1015] border border-[#D4AF70]/40 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-9 h-9 text-[#7D1128] dark:text-[#D4AF70]" />
        </div>
        <h2 className="font-royal text-3xl font-bold text-[#171414] dark:text-[#F6F1EA]">Your Shopping Bag is Empty</h2>
        <p className="text-sm text-[#574D4B] dark:text-[#C9BCB8] max-w-md mx-auto">
          Explore our wedding sherwanis, bridal lehengas, sarees, and festive occasionwear for Men, Women, Boys, and Girls.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/wedding')}
            className="px-8 py-3.5 rounded-xl bg-[#7D1128] hover:bg-[#5E0B1D] text-[#FAF7F2] font-semibold text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Crown className="w-4 h-4 text-[#D4AF70]" />
            <span>Shop Wedding Edit</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E6DDD0] dark:border-[#2B1B20]">
        <div>
          <h1 className="font-royal text-2xl sm:text-4xl font-bold text-[#171414] dark:text-[#F6F1EA]">
            Shopping Bag
          </h1>
          <p className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4] mt-1">Review selected garments, sizes, and delivery charges</p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear Bag
        </button>
      </div>

      {/* Free Shipping Tracker */}
      <div className="p-4 rounded-xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-2">
        <div className="flex items-center justify-between text-xs gap-3">
          <div className="flex items-center gap-2 text-[#171414] dark:text-[#F6F1EA] font-medium tabular-nums">
            <Truck className="w-4 h-4 text-[#7D1128] dark:text-[#D4AF70] shrink-0" />
            <span>
              {amountNeededForFreeShipping === 0
                ? 'Your order qualifies for complimentary shipping.'
                : `Add ₹${amountNeededForFreeShipping.toLocaleString('en-IN')} more for complimentary shipping.`}
            </span>
          </div>
          <span className="font-semibold text-xs text-[#7D1128] dark:text-[#D4AF70] tabular-nums shrink-0">{freeShippingProgress}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#EFE7DA] dark:bg-[#24171C] overflow-hidden">
          <div
            className="h-full bg-[#7D1128] dark:bg-[#D4AF70] transition-all duration-500"
            style={{ width: `${freeShippingProgress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left: Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] flex flex-col sm:flex-row gap-5 items-center"
            >
              {/* Product Thumbnail */}
              <div
                onClick={() => onSelectProduct(item.productId)}
                className="w-24 h-32 rounded-xl overflow-hidden bg-[#EFE7DA] dark:bg-[#1C1015] shrink-0 cursor-pointer"
              >
                <SafeImage
                  src={resolveProductImage({ images: [item.image], department: item.department, category: item.category })}
                  fallbackSrc={resolveDepartmentFallbackImage(item.department)}
                  alt={item.productName}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {/* Product Info */}
              <div className="flex-1 w-full space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-[#8B112B] dark:text-[#D4AF70] uppercase tracking-wider">
                      {item.department}'s • {item.category}
                    </span>
                    <h3
                      onClick={() => onSelectProduct(item.productId)}
                      className="font-serif-luxury text-base sm:text-lg font-bold text-[#171414] dark:text-[#FFF9F0] hover:text-[#8B112B] dark:hover:text-[#D4AF70] cursor-pointer"
                    >
                      {item.productName}
                    </h3>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 transition"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 dark:text-gray-300">
                  <div className="flex items-center gap-1">
                    <span className="font-medium text-gray-400">Size:</span>
                    <span className="font-bold text-[#8B112B] dark:text-[#D4AF70] px-2 py-0.5 rounded bg-[#EDE1D0]/60 dark:bg-[#251019]">{item.size}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="font-medium text-gray-400">Color:</span>
                    <span className="font-bold text-[#171414] dark:text-[#FFF9F0]">{item.color}</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-[#EDE1D0]/60 dark:border-[#2A141D]">
                  {/* Quantity Stepper */}
                  <div className="flex items-center border border-[#D4AF70]/40 rounded-xl bg-[#FFF9F0] dark:bg-[#1C0E14] overflow-hidden">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="px-3 py-1 font-bold text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/60 dark:hover:bg-[#251019]"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-xs font-bold text-gray-900 dark:text-gray-100">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="px-3 py-1 font-bold text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/60 dark:hover:bg-[#251019]"
                    >
                      +
                    </button>
                  </div>

                  {/* Price Subtotal */}
                  <div className="text-right">
                    <span className="text-base font-extrabold text-[#8B112B] dark:text-[#D4AF70]">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                    {item.originalPrice > item.price && (
                      <span className="block text-[11px] text-gray-400 line-through">
                        ₹{(item.originalPrice * item.quantity).toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Order Summary Card */}
        <div className="space-y-6">
          <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-6">
            <h2 className="font-royal text-xl font-bold text-[#171414] dark:text-[#F6F1EA] pb-3 border-b border-[#E6DDD0] dark:border-[#2B1B20]">
              Order Summary
            </h2>

            {/* Coupon Code Section */}
            <div>
              <label className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] block mb-2 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#7D1128] dark:text-[#D4AF70]" /> Coupon Code
              </label>
              {couponCode ? (
                <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <span className="font-semibold text-emerald-800 dark:text-emerald-300">{couponCode} applied</span>
                      <p className="text-[11px] text-emerald-600 dark:text-emerald-400 tabular-nums">Saved ₹{discount.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApply} className="flex gap-2">
                  <input
                    type="text"
                    value={inputCoupon}
                    onChange={(e) => setInputCoupon(e.target.value)}
                    placeholder="e.g. ROYAL10"
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#D6CBB8] dark:border-[#36242A] bg-transparent text-[#171414] dark:text-[#F6F1EA] placeholder-[#8A7D7A] focus:outline-none focus:border-[#7D1128] uppercase"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#7D1128] text-white font-semibold text-xs hover:bg-[#5E0B1D] transition-colors shrink-0 cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
              )}
              {couponFeedback && !couponCode && (
                <p className={`text-xs mt-1.5 ${couponFeedback.success ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {couponFeedback.message}
                </p>
              )}
            </div>

            {/* Price Calculations */}
            <div className="space-y-3 pt-3 border-t border-[#E6DDD0] dark:border-[#2B1B20] text-xs tabular-nums">
              <div className="flex justify-between text-[#574D4B] dark:text-[#C9BCB8]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#171414] dark:text-[#F6F1EA]">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-semibold">
                  <span>Discount</span>
                  <span>− ₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between text-[#574D4B] dark:text-[#C9BCB8]">
                <span>Shipping</span>
                <span>
                  {deliveryCharge === 0 ? (
                    <strong className="text-emerald-700 dark:text-emerald-400">FREE</strong>
                  ) : (
                    `₹${deliveryCharge}`
                  )}
                </span>
              </div>

              <div className="pt-3 border-t border-[#E6DDD0] dark:border-[#2B1B20] flex justify-between items-baseline">
                <span className="font-royal text-base font-bold text-[#171414] dark:text-[#F6F1EA]">Total</span>
                <span className="font-bold text-2xl text-[#171414] dark:text-[#F6F1EA]">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              type="button"
              onClick={() => onNavigate('/checkout')}
              className="w-full py-4 rounded-xl bg-[#7D1128] hover:bg-[#5E0B1D] text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/wedding')}
              className="w-full py-2 text-center text-xs font-semibold text-[#7D1128] dark:text-[#D4AF70] hover:underline cursor-pointer"
            >
              ← Continue Shopping
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
