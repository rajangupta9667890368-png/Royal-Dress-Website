import React, { useState, useEffect } from 'react';
import { Package, Truck, Clock, CheckCircle2, AlertTriangle, ArrowRight, XCircle, Crown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchOrdersByUser, updateOrderStatus } from '../services/orderService';
import { Order } from '../types';

interface OrdersPageProps {
  onNavigate: (path: string, param?: string) => void;
  onSelectProduct: (productId: string) => void;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({ onNavigate, onSelectProduct }) => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadOrders = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }
      try {
        const userOrders = await fetchOrdersByUser(currentUser.uid);
        if (isMounted) setOrders(userOrders);
      } catch (e) {
        console.warn('Orders fetch notice:', e);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadOrders();
    return () => { isMounted = false; };
  }, [currentUser]);

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you wish to cancel this royal ceremonial order?')) return;
    setCancellingId(orderId);
    try {
      await updateOrderStatus(orderId, 'Cancelled');
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, orderStatus: 'Cancelled' } : o));
    } catch (e) {
      alert('Unable to cancel this order. Please reach out to Royal Concierge support.');
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">Confirmed</span>;
      case 'Processing':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">Tailoring & Processing</span>;
      case 'Shipped':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800">In Transit</span>;
      case 'Delivered':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Delivered</span>;
      case 'Cancelled':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800">Cancelled</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <Crown className="w-12 h-12 text-[#D4AF70] mx-auto" />
        <h2 className="font-royal text-2xl font-bold text-[#171414] dark:text-[#FFF9F0]">Patron Login Required</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">Sign in to view your complete order history, or track an order as guest.</p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <button
            onClick={() => onNavigate('/login')}
            className="px-6 py-2.5 rounded-xl foam-button-primary text-xs font-bold uppercase"
          >
            Sign In
          </button>
          <button
            onClick={() => onNavigate('/track-order')}
            className="px-6 py-2.5 rounded-xl bg-white dark:bg-[#1C0F15] border border-[#D4AF70]/40 text-[#8B112B] dark:text-[#E84A6A] text-xs font-bold uppercase shadow-sm"
          >
            Track Order with ID
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="flex items-center justify-between pb-4 border-b border-[#D4AF70]/30">
        <div>
          <h1 className="font-royal text-2xl sm:text-4xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">
            My Royal Order History
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Track active shipments, review past celebratory invoices and tailoring statuses
          </p>
        </div>
        <button
          onClick={() => onNavigate('/track-order')}
          className="text-xs font-bold text-[#8B112B] dark:text-[#E84A6A] hover:underline flex items-center gap-1"
        >
          <Truck className="w-4 h-4 text-[#D4AF70]" />
          <span>Quick Tracking</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="h-40 rounded-3xl bg-gray-100 dark:bg-[#1C0F15] animate-pulse"></div>
          <div className="h-40 rounded-3xl bg-gray-100 dark:bg-[#1C0F15] animate-pulse"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="p-16 rounded-3xl bg-white/70 dark:bg-[#160C10]/80 border border-[#D4AF70]/30 text-center space-y-4 shadow-sm">
          <Package className="w-12 h-12 text-[#D4AF70] mx-auto" />
          <h3 className="font-royal text-xl font-bold text-[#171414] dark:text-[#FFF9F0]">No Orders Yet</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
            You haven't placed any ceremonial orders yet. Discover our latest bridal couture and ethnic festive wear.
          </p>
          <button
            onClick={() => onNavigate('/wedding')}
            className="px-8 py-3 rounded-xl foam-button-primary text-xs font-bold uppercase"
          >
            Explore Royal Collection
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map(order => (
            <div
              key={order.id}
              className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-md space-y-5 foam-card"
            >
              {/* Top Order Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EDE1D0] dark:border-[#2A1520]">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-[#8B112B] dark:text-[#E84A6A]">{order.orderNumber}</span>
                    {getStatusBadge(order.orderStatus)}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onNavigate('/track-order', order.orderNumber)}
                    className="px-4 py-2 rounded-xl foam-button-gold text-[#171414] font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-sm"
                  >
                    <Truck className="w-3.5 h-3.5" /> Track Shipment
                  </button>

                  {(order.orderStatus === 'Pending' || order.orderStatus === 'Confirmed') && (
                    <button
                      onClick={() => handleCancelOrder(order.id)}
                      disabled={cancellingId === order.id}
                      className="px-3.5 py-2 rounded-xl border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-bold transition"
                    >
                      {cancellingId === order.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>

              {/* Items List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {order.items.map(item => (
                  <div key={item.id} className="flex items-center gap-3 p-3 rounded-2xl bg-[#FFF9F0] dark:bg-[#200D15] border border-[#EDE1D0] dark:border-[#2A1520]">
                    <img src={item.image} alt="" className="w-14 h-18 rounded-xl object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="font-bold text-xs text-[#171414] dark:text-[#FFF9F0] truncate">{item.productName}</p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">Size: {item.size} • Color: {item.color}</p>
                      <p className="text-xs font-black text-[#8B112B] dark:text-[#E84A6A] mt-0.5">
                        {item.quantity} × ₹{item.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Summary Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#EDE1D0] dark:border-[#2A1520] text-xs">
                <div className="text-gray-600 dark:text-gray-300">
                  <span>Ship To: <strong>{order.customerName}</strong> ({order.shippingAddress.city}, {order.shippingAddress.state})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-gray-500 dark:text-gray-400">Grand Total:</span>
                  <span className="text-base font-black text-[#8B112B] dark:text-[#E84A6A]">
                    ₹{order.finalTotal.toLocaleString('en-IN')}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-zinc-800 uppercase text-[10px] font-bold text-gray-600 dark:text-gray-300">
                    {order.paymentMethod === 'cod' ? 'COD' : 'PREPAID'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
