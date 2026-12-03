import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Truck, 
  Package, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  Scissors, 
  Crown,
  AlertCircle
} from 'lucide-react';
import { fetchOrderByNumber } from '../services/orderService';
import { Order } from '../types';

interface TrackOrderPageProps {
  initialOrderNumber?: string;
  onNavigate: (path: string) => void;
}

export const TrackOrderPage: React.FC<TrackOrderPageProps> = ({ initialOrderNumber = '', onNavigate }) => {
  const [orderQuery, setOrderQuery] = useState(initialOrderNumber);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!orderQuery.trim()) return;

    setLoading(true);
    setError('');
    setSearched(true);

    try {
      const found = await fetchOrderByNumber(orderQuery);
      setOrder(found);
      if (!found) {
        setError('No order found matching this Royal Order Number. Please check your order ID.');
      }
    } catch (err) {
      console.warn('Track query error:', err);
      setError('Unable to track order at this moment. Please verify your order number.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNumber) {
      setOrderQuery(initialOrderNumber);
      handleSearch();
    }
  }, [initialOrderNumber]);

  // Determine active step based on orderStatus
  const getStepIndex = (status: string) => {
    switch (status) {
      case 'Pending':
        return 0;
      case 'Confirmed':
        return 1;
      case 'Processing':
        return 2;
      case 'Shipped':
        return 3;
      case 'Delivered':
        return 4;
      case 'Cancelled':
        return -1;
      default:
        return 1;
    }
  };

  const steps = [
    { title: 'Order Confirmed', desc: 'Garments reserved in royal vault', icon: CheckCircle2 },
    { title: 'Master Tailoring & QC', desc: 'Artisanal finishing & hand zardozi inspection', icon: Scissors },
    { title: 'Bespoke Heirloom Pack', desc: 'Stored in breathable muslin & seal boxed', icon: Package },
    { title: 'Insured Air Courier', desc: 'Dispatched via premium express line', icon: Truck },
    { title: 'Delivered to Palace', desc: 'White-glove arrival at your doorstep', icon: Crown },
  ];

  const currentStep = order ? getStepIndex(order.orderStatus) : 1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B112B] text-[#D4AF70] text-xs font-bold uppercase tracking-wider shadow-sm">
          <Truck className="w-3.5 h-3.5" />
          <span>Real-Time Royal Shipment Radar</span>
        </div>
        <h1 className="font-royal text-3xl sm:text-4xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">
          Track Your Celebratory Order
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
          Enter your Royal Order Number (e.g. RT-2026-98142) sent via confirmation invoice to monitor tailoring and courier transit.
        </p>
      </div>

      {/* Search Input Bar */}
      <form onSubmit={handleSearch} className="max-w-xl mx-auto">
        <div className="relative flex items-center shadow-lg rounded-2xl bg-white dark:bg-[#160C10] p-2 border border-[#D4AF70]/40">
          <Search className="w-5 h-5 text-gray-400 ml-3 shrink-0" />
          <input
            type="text"
            value={orderQuery}
            onChange={(e) => setOrderQuery(e.target.value)}
            placeholder="Enter Order ID (e.g. RT-2026-12345)..."
            className="w-full px-3 py-2 text-xs sm:text-sm font-semibold uppercase text-gray-900 dark:text-white bg-transparent focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl foam-button-primary text-xs font-bold uppercase tracking-wider shrink-0"
          >
            {loading ? 'Locating...' : 'Track'}
          </button>
        </div>
      </form>

      {error && (
        <div className="max-w-xl mx-auto p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tracking Results View */}
      {order && (
        <div className="space-y-8 animate-in fade-in duration-300">
          
          {/* Order Header Summary Card */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/40 shadow-xl foam-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EDE1D0] dark:border-[#2A1520]">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Royal Order Number</span>
                <p className="font-mono text-lg font-black text-[#8B112B] dark:text-[#E84A6A]">{order.orderNumber}</p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Estimated Arrival</span>
                  <span className="font-bold text-gray-900 dark:text-gray-100">{order.estimatedDelivery}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Insured Docket #</span>
                  <span className="font-mono font-bold text-emerald-800 dark:text-emerald-400">{order.trackingNumber}</span>
                </div>
              </div>
            </div>

            {/* If Order is Cancelled */}
            {order.orderStatus === 'Cancelled' ? (
              <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-300 text-xs space-y-1">
                <p className="font-bold">This ceremonial order was Cancelled.</p>
                <p>Refunds (if prepaid) are processed within 3-5 bank business days to your original payment mode.</p>
              </div>
            ) : (
              /* Milestone Timeline */
              <div className="py-6">
                <div className="relative">
                  {/* Connecting Line */}
                  <div className="hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-[#EDE1D0] dark:bg-[#2A1520] -translate-y-1/2 z-0">
                    <div
                      className="h-full bg-gradient-to-r from-[#8B112B] to-[#D4AF70] transition-all duration-700"
                      style={{ width: `${Math.min(100, (currentStep / (steps.length - 1)) * 100)}%` }}
                    />
                  </div>

                  {/* Steps */}
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative z-10">
                    {steps.map((st, idx) => {
                      const IconComp = st.icon;
                      const isCompleted = idx <= currentStep;
                      const isCurrent = idx === currentStep;
                      return (
                        <div key={st.title} className="flex md:flex-col items-center md:text-center gap-4 md:gap-2">
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 border-2 ${
                              isCurrent
                                ? 'bg-[#8B112B] text-[#D4AF70] border-[#D4AF70] scale-110 shadow-lg ring-4 ring-[#D4AF70]/30'
                                : isCompleted
                                ? 'bg-[#8B112B] text-white border-[#8B112B]'
                                : 'bg-[#EDE1D0]/60 dark:bg-[#200D15] text-gray-400 dark:text-gray-500 border-gray-300 dark:border-zinc-800'
                            }`}
                          >
                            <IconComp className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className={`text-xs font-bold ${isCompleted ? 'text-[#171414] dark:text-[#FFF9F0]' : 'text-gray-400 dark:text-gray-500'}`}>
                              {st.title}
                            </h4>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 max-w-[140px] md:mx-auto">
                              {st.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Destination & Items details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#EDE1D0] dark:border-[#2A1520] text-xs">
              <div className="space-y-1.5 p-4 rounded-2xl bg-[#FFF9F0] dark:bg-[#200D15]">
                <h4 className="font-royal font-bold text-[#8B112B] dark:text-[#E84A6A] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#D4AF70]" /> Destination Palace
                </h4>
                <p className="font-semibold text-gray-900 dark:text-gray-100">{order.customerName}</p>
                <p className="text-gray-600 dark:text-gray-300">{order.shippingAddress.addressLine}</p>
                <p className="text-gray-600 dark:text-gray-300">{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pinCode}</p>
                <p className="text-gray-500 dark:text-gray-400">Phone: +91 {order.customerPhone}</p>
              </div>

              <div className="space-y-2 p-4 rounded-2xl bg-[#FFF9F0] dark:bg-[#200D15]">
                <h4 className="font-royal font-bold text-[#8B112B] dark:text-[#E84A6A] flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-[#D4AF70]" /> Items in Shipment ({order.items.length})
                </h4>
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {order.items.map(item => (
                    <div key={item.id} className="flex items-center justify-between text-[11px]">
                      <span className="truncate max-w-[180px] font-medium text-gray-800 dark:text-gray-200">{item.productName} ({item.size})</span>
                      <span className="font-bold text-[#8B112B] dark:text-[#E84A6A]">Qty: {item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Helpful FAQ for tracking */}
      <div className="p-6 rounded-3xl bg-white/70 dark:bg-[#160C10]/80 border border-[#D4AF70]/30 text-xs text-gray-600 dark:text-gray-300 space-y-2">
        <h3 className="font-bold text-[#8B112B] dark:text-[#E84A6A] font-royal">Need Bespoke Assistance with Delivery?</h3>
        <p>
          Our Royal Delivery Concierge is available 24/7 to coordinate delivery timings with your wedding planner or event venue. Reach us via our Contact Concierge page or call our dedicated priority line.
        </p>
      </div>

    </div>
  );
};
