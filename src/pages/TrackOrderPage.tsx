import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Truck,
  Package,
  CheckCircle2,
  MapPin,
  Scissors,
  Crown,
  AlertCircle,
} from 'lucide-react';
import { fetchOrderTrackingByNumber } from '../services/orderService';
import { OrderTracking } from '../types';
import { useStore } from '../context/StoreContext';

interface TrackOrderPageProps {
  initialOrderNumber?: string;
  onNavigate: (path: string) => void;
}

export const TrackOrderPage: React.FC<TrackOrderPageProps> = ({
  initialOrderNumber = '',
  onNavigate,
}) => {
  const { settings } = useStore();
  const [orderQuery, setOrderQuery] = useState(initialOrderNumber);
  const [tracking, setTracking] = useState<OrderTracking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runTrackingLookup = useCallback(async (queryNum: string) => {
    const clean = queryNum.trim();
    if (!clean) return;

    setLoading(true);
    setError('');

    try {
      const found = await fetchOrderTrackingByNumber(clean);
      setTracking(found);
      if (!found) {
        setError('No order found matching this order number. Please verify your confirmation ID.');
      }
    } catch (err) {
      console.warn('Track query error:', err);
      setError('Unable to check order status right now. Please try again shortly.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await runTrackingLookup(orderQuery);
  };

  useEffect(() => {
    if (initialOrderNumber) {
      setOrderQuery(initialOrderNumber);
      runTrackingLookup(initialOrderNumber);
    }
  }, [initialOrderNumber, runTrackingLookup]);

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
    { title: 'Order Confirmed', desc: 'Order recorded in store system', icon: CheckCircle2 },
    { title: 'Processing & Finish', desc: 'Quality inspection & garment prep', icon: Scissors },
    { title: 'Packed for Dispatch', desc: 'Prepared for courier handoff', icon: Package },
    { title: 'Shipped', desc: 'In transit with courier partner', icon: Truck },
    { title: 'Delivered', desc: 'Order arrived at destination', icon: Crown },
  ];

  const currentStep = tracking ? getStepIndex(tracking.orderStatus) : 1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="text-center space-y-3">
        <p className="text-xs font-semibold text-[#7D1128] dark:text-[#D4AF70] uppercase tracking-[0.16em]">
          Order Status
        </p>
        <h1 className="font-royal text-3xl sm:text-4xl font-bold text-[#171414] dark:text-[#F6F1EA]">
          Track Your Order
        </h1>
        <p className="text-xs sm:text-sm text-[#574D4B] dark:text-[#C9BCB8] max-w-lg mx-auto">
          Enter your {settings.storeName} order number (for example, RT-2026-98142) to view current fulfillment and shipping progress.
        </p>
      </div>

      <form onSubmit={handleSearch} className="max-w-xl mx-auto">
        <div className="relative flex items-center rounded-xl bg-white dark:bg-[#150D10] p-1.5 border border-[#D6CBB8] dark:border-[#36242A]">
          <Search className="w-5 h-5 text-[#7B6E6B] ml-3 shrink-0" />
          <label htmlFor="track-order-input" className="sr-only">
            Order Number
          </label>
          <input
            id="track-order-input"
            type="text"
            value={orderQuery}
            onChange={(e) => setOrderQuery(e.target.value)}
            placeholder="Enter Order Number (e.g. RT-2026-12345)"
            className="w-full px-3 py-2 text-xs sm:text-sm font-medium uppercase text-[#171414] dark:text-[#F6F1EA] bg-transparent focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="min-h-[42px] px-6 rounded-lg bg-[#7D1128] hover:bg-[#5E0B1D] text-white text-xs font-semibold uppercase tracking-wider shrink-0 transition-colors cursor-pointer"
          >
            {loading ? 'Checking...' : 'Track'}
          </button>
        </div>
      </form>

      {error && (
        <div className="max-w-xl mx-auto p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {tracking && (
        <div className="space-y-8">
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFE7DA] dark:border-[#24171C]">
              <div>
                <span className="text-[11px] font-semibold text-[#6B5D5A] dark:text-[#B8A8A4] uppercase tracking-wider">
                  Order Number
                </span>
                <p className="font-mono text-lg font-bold text-[#7D1128] dark:text-[#D4AF70]">
                  {tracking.orderNumber}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-6 text-xs tabular-nums">
                <div>
                  <span className="text-[11px] font-semibold text-[#6B5D5A] dark:text-[#B8A8A4] uppercase tracking-wider block">
                    Estimated Window
                  </span>
                  <span className="font-semibold text-[#171414] dark:text-[#F6F1EA]">
                    {tracking.estimatedDelivery}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-[#6B5D5A] dark:text-[#B8A8A4] uppercase tracking-wider block">
                    Tracking Reference
                  </span>
                  <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    {tracking.trackingNumber}
                  </span>
                </div>
              </div>
            </div>

            {tracking.orderStatus === 'Cancelled' ? (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-300 text-xs space-y-1">
                <p className="font-semibold">This order has been cancelled.</p>
                <p>If you need help with an order replacement, contact store support with your order number.</p>
              </div>
            ) : (
              <div className="py-6">
                <div className="relative">
                  <div className="hidden md:block absolute top-6 left-0 right-0 h-0.5 bg-[#EFE7DA] dark:bg-[#24171C] z-0">
                    <div
                      className="h-full bg-[#7D1128] dark:bg-[#D4AF70] transition-all duration-500"
                      style={{ width: `${Math.min(100, (currentStep / (steps.length - 1)) * 100)}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative z-10">
                    {steps.map((st, idx) => {
                      const IconComp = st.icon;
                      const isCompleted = idx <= currentStep;
                      const isCurrent = idx === currentStep;
                      return (
                        <div key={st.title} className="flex md:flex-col items-center md:text-center gap-4 md:gap-2">
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 border ${
                              isCurrent
                                ? 'bg-[#7D1128] text-[#FAF7F2] border-[#D4AF70] scale-105'
                                : isCompleted
                                ? 'bg-[#7D1128] text-white border-[#7D1128]'
                                : 'bg-[#FAF7F2] dark:bg-[#1B1014] text-[#8A7D7A] dark:text-[#7B6E6B] border-[#E6DDD0] dark:border-[#2B1B20]'
                            }`}
                          >
                            <IconComp className="w-5 h-5" />
                          </div>
                          <div>
                            <h2
                              className={`text-xs font-semibold ${
                                isCompleted ? 'text-[#171414] dark:text-[#F6F1EA]' : 'text-[#7B6E6B] dark:text-[#8E7E7A]'
                              }`}
                            >
                              {st.title}
                            </h2>
                            <p className="text-[11px] text-[#6B5D5A] dark:text-[#B8A8A4] mt-0.5 max-w-[140px] md:mx-auto">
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#EFE7DA] dark:border-[#24171C] text-xs">
              <div className="space-y-1.5 p-4 rounded-xl bg-[#FAF7F2] dark:bg-[#1B1014] border border-[#E6DDD0] dark:border-[#2B1B20]">
                <h3 className="font-semibold text-[#171414] dark:text-[#F6F1EA] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#7D1128] dark:text-[#D4AF70]" /> Destination
                </h3>
                <p className="text-[#4A4240] dark:text-[#D5CBC7] font-medium">
                  {tracking.destinationCity || 'City'}, {tracking.destinationState || 'India'}
                </p>
                <p className="text-[11px] text-[#6B5D5A] dark:text-[#B8A8A4]">
                  Full delivery details are private to your signed-in order history.
                </p>
              </div>

              <div className="space-y-1.5 p-4 rounded-xl bg-[#FAF7F2] dark:bg-[#1B1014] border border-[#E6DDD0] dark:border-[#2B1B20]">
                <h3 className="font-semibold text-[#171414] dark:text-[#F6F1EA] flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-[#7D1128] dark:text-[#D4AF70]" /> Garments
                </h3>
                <p className="text-[#4A4240] dark:text-[#D5CBC7] font-medium tabular-nums">
                  {tracking.itemCount} {tracking.itemCount === 1 ? 'garment' : 'garments'}
                </p>
                <p className="text-[11px] text-[#6B5D5A] dark:text-[#B8A8A4]">
                  Fulfillment: {(tracking.fulfillmentType || 'own_inventory').replace(/_/g, ' ')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="p-6 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <h3 className="font-semibold text-[#171414] dark:text-[#F6F1EA]">
            Need help with an active delivery?
          </h3>
          <p className="text-[#574D4B] dark:text-[#C9BCB8]">
            Contact {settings.storeName} at {settings.contactEmail} or submit an inquiry with your order number.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/contact')}
          className="px-5 py-2.5 rounded-lg border border-[#7D1128] dark:border-[#D4AF70] text-[#7D1128] dark:text-[#D4AF70] font-semibold shrink-0 hover:bg-[#7D1128]/5 transition-colors cursor-pointer"
        >
          Contact Support
        </button>
      </div>
    </div>
  );
};
