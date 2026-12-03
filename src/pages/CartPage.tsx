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
        <div className="w-24 h-24 rounded-full bg-[#EDE1D0] dark:bg-[#1C0E14] border-2 border-[#D4AF70] flex items-center justify-center mx-auto shadow-inner">
          <ShoppingBag className="w-10 h-10 text-[#8B112B] dark:text-[#D4AF70]" />
        </div>
        <h2 className="font-royal text-3xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">Your Royal Bag is Empty</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
          Explore our mastercrafted Indian wedding sherwanis, designer lehengas, and royal festive ensembles.
        </p>
        <div className="pt-2">
          <button
            onClick={() => onNavigate('/wedding')}
            className="px-8 py-3.5 rounded-2xl foam-button-primary font-bold text-xs uppercase tracking-wider shadow-xl inline-flex items-center gap-2"
          >
            <Crown className="w-4 h-4 text-[#D4AF70]" />
            <span>Discover Wedding Collection</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-[#D4AF70]/40">
        <div>
          <h1 className="font-royal text-2xl sm:text-4xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">
            Your Royal Shopping Bag
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Review your ceremonial attire selections</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear Bag
        </button>
      </div>

      {/* Free Shipping Tracker */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#160B10] border border-[#D4AF70]/30 shadow-sm space-y-2">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-[#8B112B] dark:text-[#D4AF70] font-bold">
            <Truck className="w-4 h-4 text-[#D4AF70]" />
            <span>
              {amountNeededForFreeShipping === 0
                ? 'Congratulations! You unlocked Complimentary Royal Express Shipping.'
                : `Add ₹${amountNeededForFreeShipping.toLocaleString('en-IN')} more to qualify for Free Royal Delivery!`}
            </span>
          </div>
          <span className="font-bold text-xs text-gray-800 dark:text-gray-200">{freeShippingProgress}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#EDE1D0] dark:bg-[#251019] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#8B112B] to-[#D4AF70] transition-all duration-500"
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
              className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#140A0E] border border-[#D4AF70]/30 shadow-sm flex flex-col sm:flex-row gap-5 items-center foam-card"
            >
              {/* Product Thumbnail */}
              <div
                onClick={() => onSelectProduct(item.productId)}
                className="w-24 h-32 rounded-2xl overflow-hidden bg-[#EDE1D0] dark:bg-[#1C0E14] shrink-0 cursor-pointer shadow-inner"
              >
                <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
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
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#140A0E] border border-[#D4AF70]/40 shadow-xl space-y-6 foam-card">
            <h3 className="font-royal text-lg font-bold text-[#8B112B] dark:text-[#D4AF70] pb-3 border-b border-[#EDE1D0] dark:border-[#2A141D]">
              Palace Invoice Summary
            </h3>

            {/* Coupon Code Section */}
            <div>
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-2 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-[#D4AF70]" /> Have a Royal Coupon Code?
              </label>
              {couponCode ? (
                <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <span className="font-bold text-emerald-800 dark:text-emerald-300">{couponCode} applied</span>
                      <p className="text-[10px] text-emerald-600 dark:text-emerald-400">You saved ₹{discount.toLocaleString('en-IN')}!</p>
                    </div>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline"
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
                    placeholder="e.g. WEDDING20 or ROYAL10"
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent dark:bg-[#1A0D13] text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-[#8B112B] uppercase"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#8B112B] text-[#FFF9F0] font-bold text-xs hover:bg-[#A81B3A] transition shrink-0"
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
            <div className="space-y-3 pt-3 border-t border-[#EDE1D0] dark:border-[#2A141D] text-xs">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Items Subtotal:</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-semibold">
                  <span>Royal Festive Discount:</span>
                  <span>- ₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Insured Royal Courier:</span>
                <span>
                  {deliveryCharge === 0 ? (
                    <strong className="text-emerald-700 dark:text-emerald-400">FREE</strong>
                  ) : (
                    `₹${deliveryCharge}`
                  )}
                </span>
              </div>

              <div className="pt-3 border-t border-[#EDE1D0] dark:border-[#2A141D] flex justify-between items-baseline">
                <span className="font-royal text-base font-bold text-[#171414] dark:text-[#FFF9F0]">Final Grand Total:</span>
                <span className="font-black text-2xl text-[#8B112B] dark:text-[#D4AF70]">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              onClick={() => onNavigate('/checkout')}
              className="w-full py-4 rounded-2xl foam-button-gold text-[#171414] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition transform hover:scale-[1.02]"
            >
              <span>Proceed to Royal Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('/wedding')}
              className="w-full py-2.5 text-center text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] hover:underline"
            >
              ← Continue Shopping
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
