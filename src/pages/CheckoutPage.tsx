import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Lock, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Crown,
  MapPin
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../services/orderService';
import { ShippingAddress, Order, PaymentMethod } from '../types';

interface CheckoutPageProps {
  onNavigate: (path: string, param?: string) => void;
  onOrderSuccess: (orderId: string, orderNumber: string) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate, onOrderSuccess }) => {
  const { items, subtotal, discount, couponCode, deliveryCharge, finalTotal, clearCart } = useCart();
  const { currentUser, userProfile } = useAuth();

  const [address, setAddress] = useState<ShippingAddress>({
    fullName: userProfile?.displayName || currentUser?.displayName || '',
    phone: userProfile?.phone || '',
    email: userProfile?.email || currentUser?.email || '',
    addressLine: userProfile?.address || '',
    city: userProfile?.city || '',
    state: userProfile?.state || '',
    pinCode: userProfile?.pinCode || '',
    landmark: ''
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [onlineGatewayType, setOnlineGatewayType] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<{ id: string; orderNumber: string; deliveryDate: string } | null>(null);

  if (items.length === 0 && !placedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <Crown className="w-12 h-12 text-[#D4AF70] mx-auto" />
        <h2 className="font-royal text-2xl font-bold text-[#171414] dark:text-[#FFF9F0]">Your Bag is Empty</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">Please select garments before proceeding to checkout.</p>
        <button
          onClick={() => onNavigate('/wedding')}
          className="px-6 py-2.5 rounded-xl foam-button-primary text-xs font-bold uppercase"
        >
          Explore Collection
        </button>
      </div>
    );
  }

  const validateForm = () => {
    if (!address.fullName.trim()) return 'Please enter your full name.';
    if (!address.email.trim() || !address.email.includes('@')) return 'Please enter a valid email address.';
    if (!address.phone.trim() || address.phone.replace(/\D/g, '').length < 10) return 'Please enter a valid 10-digit mobile number.';
    if (!address.addressLine.trim()) return 'Please provide your street delivery address.';
    if (!address.city.trim()) return 'Please enter your city.';
    if (!address.state.trim()) return 'Please select or enter your state.';
    if (!address.pinCode.trim() || address.pinCode.replace(/\D/g, '').length !== 6) return 'Please enter a valid 6-digit Indian PIN code.';
    if (paymentMethod === 'online' && onlineGatewayType === 'upi' && !upiId.includes('@')) {
      return 'Please enter a valid UPI ID (e.g. yourname@okhdfcbank or yourname@paytm).';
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
      const randomOrderNum = `RT-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      const randomTracking = `RTRK-IND-${Math.floor(100000 + Math.random() * 900000)}`;
      
      const estimatedDate = new Date();
      estimatedDate.setDate(estimatedDate.getDate() + 5);
      const formattedEstimated = estimatedDate.toLocaleDateString('en-IN', {
        weekday: 'long',
        month: 'short',
        day: 'numeric'
      });

      const orderData: Omit<Order, 'id'> = {
        orderNumber: randomOrderNum,
        userId: currentUser?.uid || 'guest_checkout',
        customerName: address.fullName,
        customerEmail: address.email,
        customerPhone: address.phone,
        shippingAddress: address,
        items,
        subtotal,
        discount,
        couponCode: couponCode || undefined,
        deliveryCharge,
        finalTotal,
        paymentMethod,
        paymentStatus: paymentMethod === 'online' ? 'paid' : 'pending',
        orderStatus: 'Confirmed',
        trackingNumber: randomTracking,
        estimatedDelivery: formattedEstimated,
        createdAt: new Date().toISOString()
      };

      const docId = await createOrder(orderData);
      
      try {
        confetti({
          particleCount: 110,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#8B112B', '#D4AF70', '#E5C388', '#5E0619', '#FFF9F0']
        });
      } catch (confettiErr) {
        // harmless
      }

      clearCart();
      setPlacedOrder({
        id: docId,
        orderNumber: randomOrderNum,
        deliveryDate: formattedEstimated
      });
      onOrderSuccess(docId, randomOrderNum);
    } catch (err) {
      console.error('Order creation error:', err);
      setFormError('Failed to place order. Please verify your internet connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESS CONFIRMATION VIEW
  if (placedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-8 animate-in fade-in duration-300">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#8B112B] to-[#5E0619] text-[#D4AF70] flex items-center justify-center mx-auto shadow-2xl border-2 border-[#D4AF70]">
          <Crown className="w-10 h-10" />
        </div>

        <div>
          <span className="text-xs font-bold text-[#D4AF70] uppercase tracking-widest bg-[#8B112B] px-3.5 py-1 rounded-full">
            Ceremonial Order Confirmed
          </span>
          <h1 className="font-royal text-3xl sm:text-4xl font-black text-[#171414] dark:text-[#FFF9F0] mt-4">
            Congratulations, Royal Patron!
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 max-w-md mx-auto">
            Your celebration garments have been reserved in the royal registry and forwarded to our master tailor atelier.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#140A0E] border border-[#D4AF70]/40 shadow-xl max-w-md mx-auto text-left space-y-3 foam-card">
          <div className="flex justify-between text-xs pb-2 border-b border-[#EDE1D0] dark:border-[#2A141D]">
            <span className="text-gray-500 dark:text-gray-400">Order Number:</span>
            <strong className="text-[#8B112B] dark:text-[#D4AF70] font-mono text-sm">{placedOrder.orderNumber}</strong>
          </div>
          <div className="flex justify-between text-xs pb-2 border-b border-[#EDE1D0] dark:border-[#2A141D]">
            <span className="text-gray-500 dark:text-gray-400">Estimated Delivery:</span>
            <strong className="text-gray-900 dark:text-gray-100">{placedOrder.deliveryDate}</strong>
          </div>
          <div className="flex justify-between text-xs pb-2 border-b border-[#EDE1D0] dark:border-[#2A141D]">
            <span className="text-gray-500 dark:text-gray-400">Payment Type:</span>
            <strong className="capitalize text-gray-900 dark:text-gray-100">{paymentMethod === 'cod' ? 'Cash on Delivery (₹' + finalTotal.toLocaleString('en-IN') + ')' : 'Online Verified'}</strong>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-500 dark:text-gray-400">Status:</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Order Confirmed
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={() => onNavigate('/track-order', placedOrder.orderNumber)}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl foam-button-gold text-[#171414] font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2"
          >
            <span>Live Royal Order Tracking</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => onNavigate('/orders')}
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white dark:bg-[#160B10] border border-[#D4AF70]/50 text-[#8B112B] dark:text-[#D4AF70] font-bold text-xs uppercase tracking-wider hover:bg-[#EDE1D0]/40"
          >
            View in Order History
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="font-royal text-2xl sm:text-4xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">
          Royal Checkout & Delivery Address
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Complete your ceremonial order with encrypted security and white-glove courier
        </p>
      </div>

      {formError && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Guest vs Member Notice */}
      {!currentUser && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#8B112B]/10 via-[#D4AF70]/15 to-[#8B112B]/10 border border-[#D4AF70]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <Crown className="w-5 h-5 text-[#8B112B] dark:text-[#D4AF70] shrink-0" />
            <div>
              <p className="font-bold text-[#171414] dark:text-[#FFF9F0]">
                Ordering as a Guest Patron
              </p>
              <p className="text-gray-500 dark:text-gray-400 text-[11px] mt-0.5">
                Log in to automatically save this ceremonial order to your Royal Profile & Order History.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            className="px-4 py-2 rounded-xl bg-[#8B112B] hover:bg-[#A81B3A] text-white font-bold text-xs shrink-0 transition"
          >
            Log In / Register
          </button>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left: Shipping & Payment Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Customer Shipping Address Form */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#140A0E] border border-[#D4AF70]/30 shadow-sm space-y-6 foam-card">
            <h3 className="font-royal text-base font-bold text-[#8B112B] dark:text-[#D4AF70] flex items-center gap-2 pb-3 border-b border-[#EDE1D0] dark:border-[#2A141D]">
              <MapPin className="w-4 h-4 text-[#D4AF70]" /> Delivery Destination
            </h3>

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
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Mobile Phone Number *</label>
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
                    placeholder="98765 43210"
                    className="w-full px-3.5 py-2.5 text-xs rounded-r-xl border border-[#D4AF70]/40 bg-transparent dark:bg-[#1A0D13] text-gray-900 dark:text-gray-100 focus:outline-none focus:border-[#8B112B]"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Email Address (for Order Updates & Invoicing) *</label>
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
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Street Address / Palace / Apartment *</label>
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
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">PIN Code (6 digits) *</label>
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
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Landmark (Optional)</label>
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

          {/* Payment Method Selector */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#140A0E] border border-[#D4AF70]/30 shadow-sm space-y-6 foam-card">
            <h3 className="font-royal text-base font-bold text-[#8B112B] dark:text-[#D4AF70] flex items-center gap-2 pb-3 border-b border-[#EDE1D0] dark:border-[#2A141D]">
              <CreditCard className="w-4 h-4 text-[#D4AF70]" /> Payment Selection
            </h3>

            <div className="space-y-3">
              {/* Cash On Delivery Option */}
              <label className={`block p-4 rounded-2xl border-2 transition cursor-pointer ${
                paymentMethod === 'cod' 
                  ? 'border-[#8B112B] bg-[#EDE1D0]/40 dark:bg-[#201016] shadow-sm' 
                  : 'border-[#EDE1D0] dark:border-[#2A141D] bg-white dark:bg-[#140A0E] hover:bg-gray-50 dark:hover:bg-[#1A0D13]'
              }`}>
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

              {/* Online Payment Option */}
              <label className={`block p-4 rounded-2xl border-2 transition cursor-pointer ${
                paymentMethod === 'online' 
                  ? 'border-[#8B112B] bg-[#EDE1D0]/40 dark:bg-[#201016] shadow-sm' 
                  : 'border-[#EDE1D0] dark:border-[#2A141D] bg-white dark:bg-[#140A0E] hover:bg-gray-50 dark:hover:bg-[#1A0D13]'
              }`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'online'}
                    onChange={() => setPaymentMethod('online')}
                    className="w-4 h-4 accent-[#8B112B]"
                  />
                  <div>
                    <span className="font-bold text-xs text-[#171414] dark:text-[#FFF9F0] block">
                      Prepaid Online Payment (UPI / Cards / Net Banking)
                    </span>
                    <span className="text-[11px] text-gray-500 dark:text-gray-400">
                      Zero convenience fee, priority tailor queue, and instant digital receipt.
                    </span>
                  </div>
                </div>

                {paymentMethod === 'online' && (
                  <div className="mt-4 pt-3 border-t border-[#D4AF70]/30 space-y-3 pl-7">
                    <div className="flex gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setOnlineGatewayType('upi')}
                        className={`px-3 py-1.5 rounded-lg font-bold border transition ${
                          onlineGatewayType === 'upi' ? 'bg-[#8B112B] text-white border-[#8B112B]' : 'bg-white dark:bg-[#160B10] border-gray-300 dark:border-gray-700'
                        }`}
                      >
                        Instant UPI
                      </button>
                      <button
                        type="button"
                        onClick={() => setOnlineGatewayType('card')}
                        className={`px-3 py-1.5 rounded-lg font-bold border transition ${
                          onlineGatewayType === 'card' ? 'bg-[#8B112B] text-white border-[#8B112B]' : 'bg-white dark:bg-[#160B10] border-gray-300 dark:border-gray-700'
                        }`}
                      >
                        Credit / Debit Card
                      </button>
                    </div>

                    {onlineGatewayType === 'upi' && (
                      <div>
                        <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block mb-1">Enter UPI ID</label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="e.g. user@okhdfcbank or 9876543210@paytm"
                          className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent text-gray-900 dark:text-gray-100 focus:outline-none focus:border-[#8B112B]"
                        />
                      </div>
                    )}
                  </div>
                )}
              </label>
            </div>
          </div>

        </div>

        {/* Right: Items in Bag & Final Total */}
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#140A0E] border border-[#D4AF70]/40 shadow-xl space-y-5 foam-card">
            <h3 className="font-royal text-base font-bold text-[#8B112B] dark:text-[#D4AF70] pb-2 border-b border-[#EDE1D0] dark:border-[#2A141D]">
              Garments in Order ({items.length})
            </h3>

            {/* Compact items list */}
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map(item => (
                <div key={item.id} className="flex items-center gap-3 text-xs">
                  <img src={item.image} alt="" className="w-12 h-16 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#171414] dark:text-[#FFF9F0] truncate">{item.productName}</p>
                    <p className="text-[11px] text-gray-400">Size: {item.size} • Qty: {item.quantity}</p>
                    <span className="font-extrabold text-[#8B112B] dark:text-[#D4AF70]">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="pt-3 border-t border-[#EDE1D0] dark:border-[#2A141D] space-y-2 text-xs">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Subtotal:</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-semibold">
                  <span>Coupon ({couponCode}):</span>
                  <span>- ₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Insured Courier:</span>
                <span>{deliveryCharge === 0 ? <strong className="text-emerald-700 dark:text-emerald-400">FREE</strong> : `₹${deliveryCharge}`}</span>
              </div>
              <div className="pt-2 border-t border-[#EDE1D0] dark:border-[#2A141D] flex justify-between items-baseline">
                <span className="font-royal font-bold text-sm text-gray-900 dark:text-gray-100">Grand Total:</span>
                <span className="font-black text-2xl text-[#8B112B] dark:text-[#D4AF70]">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Place Order CTA */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-2xl foam-button-primary text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition transform hover:scale-[1.02]"
            >
              <Crown className="w-4 h-4 text-[#D4AF70]" />
              {isSubmitting ? 'Securing Your Royal Order...' : `Place Royal Order (₹${finalTotal.toLocaleString('en-IN')})`}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-gray-400">
              <Lock className="w-3 h-3" />
              <span>256-Bit Encrypted Royal Checkout</span>
            </div>
          </div>
        </div>

      </form>

    </div>
  );
};
