import React, { useState, useEffect } from 'react';
import {
  Lock,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Crown,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { createOrder } from '../services/orderService';
import { validateCheckoutWithBackend } from '../services/checkoutApi';
import { ShippingAddress, Order, PaymentMethod } from '../types';
import { SafeImage } from '../components/common/SafeImage';
import { resolveProductImage, resolveDepartmentFallbackImage } from '../utils/royalMedia';

interface CheckoutPageProps {
  onNavigate: (path: string, param?: string) => void;
  onOrderSuccess: (orderId: string, orderNumber: string) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate, onOrderSuccess }) => {
  const { items, subtotal, discount, taxAmount, couponCode, deliveryCharge, finalTotal, clearCart } = useCart();
  const { currentUser, userProfile } = useAuth();
  const { settings } = useStore();

  const [address, setAddress] = useState<ShippingAddress>({
    fullName: userProfile?.displayName || currentUser?.displayName || '',
    phone: userProfile?.phone || '',
    email: userProfile?.email || currentUser?.email || '',
    addressLine: userProfile?.address || '',
    city: userProfile?.city || '',
    state: userProfile?.state || '',
    pinCode: userProfile?.pinCode || '',
    landmark: '',
  });

  // Populate address fields when userProfile finishes loading asynchronously
  useEffect(() => {
    if (!userProfile && !currentUser) return;
    setAddress((prev) => ({
      ...prev,
      fullName: prev.fullName || userProfile?.displayName || currentUser?.displayName || '',
      phone: prev.phone || userProfile?.phone || '',
      email: prev.email || userProfile?.email || currentUser?.email || '',
      addressLine: prev.addressLine || userProfile?.address || '',
      city: prev.city || userProfile?.city || '',
      state: prev.state || userProfile?.state || '',
      pinCode: prev.pinCode || userProfile?.pinCode || '',
    }));
  }, [userProfile, currentUser]);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    settings.codEnabled ? 'cod' : 'online'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<{
    id: string;
    orderNumber: string;
    deliveryDate: string;
    verifiedTotal: number;
  } | null>(null);

  if (items.length === 0 && !placedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <Crown className="w-10 h-10 text-[#D4AF70] mx-auto" />
        <h2 className="font-royal text-2xl font-bold text-[#171414] dark:text-[#F6F1EA]">Your Bag is Empty</h2>
        <p className="text-sm text-[#574D4B] dark:text-[#C9BCB8]">
          Select garments from our collection before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/wedding')}
          className="px-6 py-3 rounded-xl bg-[#7D1128] hover:bg-[#5E0B1D] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        >
          Explore Collection
        </button>
      </div>
    );
  }

  const validateForm = () => {
    if (!address.fullName.trim()) return 'Please enter your full name.';
    if (!address.email.trim() || !address.email.includes('@')) return 'Please enter a valid email address.';
    if (!address.phone.trim() || address.phone.replace(/\D/g, '').length < 10)
      return 'Please enter a valid 10-digit mobile number.';
    if (!address.addressLine.trim()) return 'Please provide your street delivery address.';
    if (!address.city.trim()) return 'Please enter your city.';
    if (!address.state.trim()) return 'Please select or enter your state.';
    if (!address.pinCode.trim() || address.pinCode.replace(/\D/g, '').length !== 6)
      return 'Please enter a valid 6-digit Indian PIN code.';
    if (paymentMethod === 'cod' && !settings.codEnabled) {
      return 'Cash on Delivery is currently disabled in Store Configuration.';
    }
    if (paymentMethod === 'online' && !settings.onlinePaymentEnabled) {
      return 'Online payment gateway is not enabled yet. Please select Cash on Delivery.';
    }
    return '';
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateForm();
    if (error) {
      setFormError(error);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setFormError('');
    setIsSubmitting(true);

    try {
      // Authoritative backend price, stock, tax, and fulfillment verification
      const verifiedQuote = await validateCheckoutWithBackend({
        items: items.map((i) => ({
          productId: i.productId,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
        })),
        couponCode: couponCode || undefined,
        paymentMethod,
      });

      const randomOrderNum = `RT-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      const randomTracking = `RTRK-IND-${Math.floor(100000 + Math.random() * 900000)}`;

      const estimatedDate = new Date();
      estimatedDate.setDate(estimatedDate.getDate() + 5);
      const formattedEstimated = estimatedDate.toLocaleDateString('en-IN', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      });

      const orderData: Omit<Order, 'id'> = {
        orderNumber: randomOrderNum,
        userId: currentUser?.uid || 'guest_checkout',
        customerName: address.fullName.trim(),
        customerEmail: address.email.trim(),
        customerPhone: address.phone.trim(),
        shippingAddress: address,
        items: verifiedQuote.items,
        subtotal: verifiedQuote.subtotal,
        discount: verifiedQuote.discount,
        couponCode: verifiedQuote.couponCode || '',
        taxAmount: verifiedQuote.taxAmount,
        deliveryCharge: verifiedQuote.deliveryCharge,
        finalTotal: verifiedQuote.finalTotal,
        paymentMethod,
        paymentStatus: 'pending', // Never mark paid without verified payment gateway callback
        orderStatus: 'Confirmed',
        fulfillmentType: verifiedQuote.fulfillmentType,
        supplierId: verifiedQuote.supplierId || '',
        vendorId: verifiedQuote.vendorId || '',
        serverVerified: verifiedQuote.serverVerified,
        quoteSignature: verifiedQuote.quoteSignature,
        trackingNumber: randomTracking,
        estimatedDelivery: formattedEstimated,
        createdAt: new Date().toISOString(),
      };

      const docId = await createOrder(orderData);

      try {
        const { default: confetti } = await import('canvas-confetti');
        confetti({
          particleCount: 110,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#8B112B', '#D4AF70', '#E5C388', '#5E0619', '#FFF9F0'],
        });
      } catch {
        // harmless
      }

      clearCart();
      setPlacedOrder({
        id: docId,
        orderNumber: randomOrderNum,
        deliveryDate: formattedEstimated,
        verifiedTotal: verifiedQuote.finalTotal,
      });
      onOrderSuccess(docId, randomOrderNum);
    } catch (err) {
      console.error('Order creation error:', err);
      setFormError(
        err instanceof Error
          ? err.message
          : 'Failed to place order. Please verify your internet connection and try again.'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-8">
        <div className="w-16 h-16 rounded-full bg-[#7D1128] text-[#D4AF70] flex items-center justify-center mx-auto border border-[#D4AF70]/40">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div>
          <p className="text-xs font-semibold text-[#7D1128] dark:text-[#D4AF70] uppercase tracking-[0.16em]">
            Order Confirmed
          </p>
          <h1 className="font-royal text-3xl sm:text-4xl font-bold text-[#171414] dark:text-[#F6F1EA] mt-2">
            Thank You for Your Order
          </h1>
          <p className="text-sm text-[#574D4B] dark:text-[#C9BCB8] mt-2 max-w-md mx-auto">
            Your garment selection and pricing have been verified and recorded under your order number.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] max-w-md mx-auto text-left space-y-3 tabular-nums">
          <div className="flex justify-between text-xs pb-2 border-b border-[#EFE7DA] dark:border-[#24171C]">
            <span className="text-[#6B5D5A] dark:text-[#B8A8A4]">Order Number</span>
            <strong className="text-[#7D1128] dark:text-[#D4AF70] font-mono text-sm">
              {placedOrder.orderNumber}
            </strong>
          </div>
          <div className="flex justify-between text-xs pb-2 border-b border-[#EFE7DA] dark:border-[#24171C]">
            <span className="text-[#6B5D5A] dark:text-[#B8A8A4]">Estimated Window</span>
            <strong className="text-[#171414] dark:text-[#F6F1EA]">{placedOrder.deliveryDate}</strong>
          </div>
          <div className="flex justify-between text-xs pb-2 border-b border-[#EFE7DA] dark:border-[#24171C]">
            <span className="text-[#6B5D5A] dark:text-[#B8A8A4]">Payment Mode</span>
            <strong className="text-[#171414] dark:text-[#F6F1EA]">
              {paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online'} ({settings.currencySymbol}
              {placedOrder.verifiedTotal.toLocaleString('en-IN')})
            </strong>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-[#6B5D5A] dark:text-[#B8A8A4]">Status</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Server-Verified &amp; Confirmed
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/track-order', placedOrder.orderNumber)}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#7D1128] hover:bg-[#5E0B1D] text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Track Order Status</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/orders')}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white dark:bg-[#150D10] border border-[#D6CBB8] dark:border-[#36242A] text-[#171414] dark:text-[#F6F1EA] font-semibold text-xs uppercase tracking-wider hover:border-[#7D1128] cursor-pointer"
          >
            Order History
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-royal text-2xl sm:text-4xl font-bold text-[#171414] dark:text-[#F6F1EA]">
          Checkout &amp; Delivery Address
        </h1>
        <p className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4] mt-1">
          Complete your delivery details and confirm order totals
        </p>
      </div>

      {formError && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {!currentUser && (
        <div className="p-4 sm:p-5 rounded-xl bg-[#F3EDE3] dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <Crown className="w-5 h-5 text-[#7D1128] dark:text-[#D4AF70] shrink-0" />
            <div>
              <p className="font-semibold text-[#171414] dark:text-[#F6F1EA]">Guest Checkout</p>
              <p className="text-[#6B5D5A] dark:text-[#B8A8A4] text-[11px] mt-0.5">
                Sign in to save this order directly to your account order history.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            className="px-4 py-2 rounded-lg bg-[#7D1128] hover:bg-[#5E0B1D] text-white font-semibold text-xs shrink-0 transition-colors cursor-pointer"
          >
            Sign In / Register
          </button>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-6">
            <h2 className="font-royal text-lg font-bold text-[#171414] dark:text-[#F6F1EA] flex items-center gap-2 pb-3 border-b border-[#E6DDD0] dark:border-[#2B1B20]">
              <MapPin className="w-4 h-4 text-[#7D1128] dark:text-[#D4AF70]" /> Delivery Destination
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  placeholder="e.g. Rohan Sharma"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent dark:bg-[#1A0D13] text-gray-900 dark:text-gray-100 focus:outline-none focus:border-[#8B112B]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Mobile Phone Number *
                </label>
                <div className="flex">
                  <span className="px-3 py-2.5 bg-[#EDE1D0]/60 dark:bg-[#201016] border border-r-0 border-[#D4AF70]/40 rounded-l-xl text-xs font-bold text-gray-700 dark:text-gray-300">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value.replace(/\D/g, '') })}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 text-xs rounded-r-xl border border-[#D4AF70]/40 bg-transparent dark:bg-[#1A0D13] text-gray-900 dark:text-gray-100 focus:outline-none focus:border-[#8B112B]"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Email Address (for Order Updates & Invoicing) *
                </label>
                <input
                  type="email"
                  required
                  value={address.email}
                  onChange={(e) => setAddress({ ...address, email: e.target.value })}
                  placeholder="rohan@example.com"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent dark:bg-[#1A0D13] text-gray-900 dark:text-gray-100 focus:outline-none focus:border-[#8B112B]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Street Address / Palace / Apartment *
                </label>
                <textarea
                  rows={2}
                  required
                  value={address.addressLine}
                  onChange={(e) => setAddress({ ...address, addressLine: e.target.value })}
                  placeholder="House / Flat No., Road / Street, Locality"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent dark:bg-[#1A0D13] text-gray-900 dark:text-gray-100 focus:outline-none focus:border-[#8B112B]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  placeholder="e.g. Mumbai, Jaipur, Delhi"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent dark:bg-[#1A0D13] text-gray-900 dark:text-gray-100 focus:outline-none focus:border-[#8B112B]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  placeholder="e.g. Rajasthan, Maharashtra"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent dark:bg-[#1A0D13] text-gray-900 dark:text-gray-100 focus:outline-none focus:border-[#8B112B]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  PIN Code (6 digits) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={address.pinCode}
                  onChange={(e) => setAddress({ ...address, pinCode: e.target.value.replace(/\D/g, '') })}
                  placeholder="e.g. 302001"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent dark:bg-[#1A0D13] text-gray-900 dark:text-gray-100 focus:outline-none focus:border-[#8B112B]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={address.landmark}
                  onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                  placeholder="Near Royal Palace / Heritage Fort"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent dark:bg-[#1A0D13] text-gray-900 dark:text-gray-100 focus:outline-none focus:border-[#8B112B]"
                />
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#140A0E] border border-[#D4AF70]/30 shadow-sm space-y-6 foam-card">
            <h3 className="font-royal text-base font-bold text-[#8B112B] dark:text-[#D4AF70] flex items-center gap-2 pb-3 border-b border-[#EDE1D0] dark:border-[#2A141D]">
              <CreditCard className="w-4 h-4 text-[#D4AF70]" /> Payment Selection
            </h3>

            <div className="space-y-3">
              {settings.codEnabled && (
                <label
                  className={`block p-4 rounded-2xl border-2 transition cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'border-[#8B112B] bg-[#EDE1D0]/40 dark:bg-[#201016] shadow-sm'
                      : 'border-[#EDE1D0] dark:border-[#2A141D] bg-white dark:bg-[#140A0E] hover:bg-gray-50 dark:hover:bg-[#1A0D13]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="w-4 h-4 accent-[#8B112B]"
                    />
                    <div>
                      <span className="font-bold text-xs text-[#171414] dark:text-[#FFF9F0] block">
                        Cash on Delivery (COD)
                      </span>
                      <span className="text-[11px] text-gray-500 dark:text-gray-400">
                        Pay securely with cash or UPI on doorstep upon physical inspection of garments.
                      </span>
                    </div>
                  </div>
                </label>
              )}

              <div
                className={`block p-4 rounded-2xl border-2 transition ${
                  !settings.onlinePaymentEnabled
                    ? 'border-[#EDE1D0]/60 dark:border-[#2A141D] bg-gray-50/70 dark:bg-[#12080B] opacity-70 cursor-not-allowed'
                    : paymentMethod === 'online'
                    ? 'border-[#8B112B] bg-[#EDE1D0]/40 dark:bg-[#201016] shadow-sm cursor-pointer'
                    : 'border-[#EDE1D0] dark:border-[#2A141D] bg-white dark:bg-[#140A0E] cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      disabled={!settings.onlinePaymentEnabled}
                      checked={paymentMethod === 'online'}
                      onChange={() => settings.onlinePaymentEnabled && setPaymentMethod('online')}
                      className="w-4 h-4 accent-[#8B112B]"
                    />
                    <div>
                      <span className="font-bold text-xs text-[#171414] dark:text-[#FFF9F0] block">
                        Online Gateway (Razorpay / UPI / Cards)
                      </span>
                      <span className="text-[11px] text-gray-500 dark:text-gray-400">
                        {settings.onlinePaymentEnabled
                          ? 'Instant verification via integrated payment provider.'
                          : 'Online gateway activation pending live merchant credentials.'}
                      </span>
                    </div>
                  </div>
                  {!settings.onlinePaymentEnabled && (
                    <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-bold shrink-0">
                      Coming Soon
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-5">
            <h2 className="font-royal text-lg font-bold text-[#171414] dark:text-[#F6F1EA] pb-2 border-b border-[#E6DDD0] dark:border-[#2B1B20]">
              Garments in Order ({items.length})
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-xs">
                  <div className="w-12 h-16 rounded-lg overflow-hidden bg-[#EFE7DA] dark:bg-[#1B1014] shrink-0">
                    <SafeImage
                      src={resolveProductImage({ images: [item.image], department: item.department, category: item.category })}
                      fallbackSrc={resolveDepartmentFallbackImage(item.department)}
                      alt={item.productName}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#171414] dark:text-[#F6F1EA] truncate">{item.productName}</p>
                    <p className="text-[11px] text-[#6B5D5A] dark:text-[#B8A8A4]">
                      Size: {item.size} · Qty: {item.quantity}
                    </p>
                    <span className="font-semibold text-[#7D1128] dark:text-[#D4AF70] tabular-nums">
                      {settings.currencySymbol}
                      {(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E6DDD0] dark:border-[#2B1B20] space-y-2 text-xs tabular-nums">
              <div className="flex justify-between text-[#574D4B] dark:text-[#C9BCB8]">
                <span>Subtotal</span>
                <span>
                  {settings.currencySymbol}
                  {subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-semibold">
                  <span>Coupon ({couponCode})</span>
                  <span>
                    − {settings.currencySymbol}
                    {discount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              {settings.gstEnabled && (
                <div className="flex justify-between text-[#574D4B] dark:text-[#C9BCB8]">
                  <span>
                    GST ({settings.gstPercent}%{settings.taxInclusive ? ' incl.' : ''})
                  </span>
                  <span>
                    {settings.currencySymbol}
                    {taxAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#574D4B] dark:text-[#C9BCB8]">
                <span>Shipping</span>
                <span>
                  {deliveryCharge === 0 ? (
                    <strong className="text-emerald-700 dark:text-emerald-400">FREE</strong>
                  ) : (
                    `${settings.currencySymbol}${deliveryCharge}`
                  )}
                </span>
              </div>
              <div className="pt-2 border-t border-[#E6DDD0] dark:border-[#2B1B20] flex justify-between items-baseline">
                <span className="font-royal font-bold text-base text-[#171414] dark:text-[#F6F1EA]">Grand Total</span>
                <span className="font-bold text-2xl text-[#171414] dark:text-[#F6F1EA]">
                  {settings.currencySymbol}
                  {finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-xl bg-[#7D1128] hover:bg-[#5E0B1D] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>
                {isSubmitting
                  ? 'Validating & Placing Order...'
                  : `Place Order (${settings.currencySymbol}${finalTotal.toLocaleString('en-IN')})`}
              </span>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6B5D5A] dark:text-[#B8A8A4]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Server-verified pricing &amp; stock check</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
