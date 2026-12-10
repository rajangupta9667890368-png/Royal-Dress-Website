import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Shield } from 'lucide-react';
import { subscribeNewsletter } from '../../services/inquiryService';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';

interface FooterProps {
  onNavigate: (path: string, param?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { settings } = useStore();
  const { isAdmin } = useAuth();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setLoading(true);
    setSubscribeError('');
    try {
      await subscribeNewsletter(email);
      setSubscribed(true);
      setEmail('');
    } catch {
      setSubscribeError('Unable to subscribe right now. Please try again shortly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-[#160D10] dark:bg-[#080406] text-[#E6DDD4] border-t border-[#D4AF70]/25 pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#2C1C22]">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-2 space-y-5">
            <div>
              <span className="font-royal text-2xl font-bold tracking-wider text-white block">
                {settings.storeName}
              </span>
              <p className="text-xs tracking-[0.14em] text-[#D4AF70] uppercase mt-1">
                {settings.tagline || 'Every celebration deserves royalty'}
              </p>
            </div>

            <p className="text-sm text-[#CFC4BE] leading-relaxed max-w-sm">
              Wedding and occasionwear clothing for men, women, boys, and girls—crafted in silk,
              velvet, brocade, and tailored ceremonial silhouettes.
            </p>

            <div className="pt-1 space-y-2.5 max-w-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D4AF70]">
                Seasonal Updates (Optional)
              </p>
              <p className="text-xs text-[#B5A8A2]">
                Receive occasional updates when new wedding and festive clothing collections are added.
              </p>
              {subscribed ? (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-[#241419] border border-[#D4AF70]/30 text-xs text-[#D4AF70]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Subscribed successfully.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-2">
                  <div className="flex gap-2">
                    <label htmlFor="footer-newsletter-email" className="sr-only">
                      Email address for collection updates
                    </label>
                    <input
                      id="footer-newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email address"
                      required
                      className="flex-1 min-w-0 bg-[#1F1317] border border-[#3B262D] rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-[#968984] focus:outline-none focus:border-[#D4AF70]"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-4 py-2.5 rounded-lg bg-[#7D1128] hover:bg-[#5E0B1D] text-white font-semibold text-xs transition-colors shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      {loading ? 'Saving...' : 'Subscribe'}
                    </button>
                  </div>
                  {subscribeError && (
                    <p className="text-xs text-red-400 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{subscribeError}</span>
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Clothing Collections */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF70] mb-4">
              Clothing
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CFC4BE]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/men')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Men’s Sherwanis & Suits
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/women')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Women’s Lehengas & Sarees
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/boys')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Boys’ Ethnic Wear
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/girls')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Girls’ Lehengas & Gowns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/wedding')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Wedding Edit
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/new-arrivals')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  New Arrivals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/best-sellers')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Best Sellers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/offers')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Offers
                </button>
              </li>
            </ul>
          </div>

          {/* Order Help & Concierge */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF70] mb-4">
              Order Help
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CFC4BE]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/track-order')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Track Your Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/orders')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Order History
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/account')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Account Profile
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/wishlist')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Saved Wishlist
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Contact & Styling Inquiry
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/faq')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  FAQ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  About {settings.storeName}
                </button>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF70] mb-4">
              Policies
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CFC4BE]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/shipping-policy')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Shipping & Delivery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/returns-policy')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Returns & Exchange
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/privacy-policy')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/terms')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Terms & Conditions
                </button>
              </li>
              {isAdmin && (
                <li className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('/admin')}
                    className="px-3 py-1.5 rounded-lg bg-[#7D1128] text-white hover:bg-[#5E0B1D] font-semibold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5" /> Store Admin
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A39691]">
          <p>© 2026 {settings.storeName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#CFC4BE]">
            <span>Currency: {settings.currency}</span>
            {settings.codEnabled && (
              <>
                <span aria-hidden="true">·</span>
                <span>Cash on Delivery available</span>
              </>
            )}
            {settings.onlinePaymentEnabled && (
              <>
                <span aria-hidden="true">·</span>
                <span>Online Payments active</span>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
