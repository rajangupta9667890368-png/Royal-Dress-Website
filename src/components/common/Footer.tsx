import React, { useState } from 'react';
import { Crown, Sparkles, ShieldCheck, Truck, Award, CheckCircle2 } from 'lucide-react';
import { subscribeNewsletter } from '../../services/inquiryService';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setLoading(true);
    try {
      await subscribeNewsletter(email);
      setSubscribed(true);
      setEmail('');
    } catch (err) {
      console.warn('Newsletter subscribe note:', err);
      setSubscribed(true); // Graceful feedback
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-[#12080B] dark:bg-[#070305] text-[#EDE1D0] pt-16 pb-12 border-t-4 border-[#D4AF70] transition-colors">
      {/* Royal Guarantees Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6 sm:p-8 rounded-3xl bg-[#1A0C11] dark:bg-[#12070B] border border-[#D4AF70]/30 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.6)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#8B112B] text-[#D4AF70] flex items-center justify-center shrink-0 border border-[#D4AF70]/40 shadow-inner">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-royal text-sm font-bold text-[#FFF9F0]">Authentic Craftsmanship</h4>
              <p className="text-xs text-[#EDE1D0]/70 mt-0.5">Hand-embroidered zardozi & certified pure silks</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#8B112B] text-[#D4AF70] flex items-center justify-center shrink-0 border border-[#D4AF70]/40 shadow-inner">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-royal text-sm font-bold text-[#FFF9F0]">Insured Royal Express</h4>
              <p className="text-xs text-[#EDE1D0]/70 mt-0.5">Dispatched in tamper-proof bespoke heirloom cases</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#8B112B] text-[#D4AF70] flex items-center justify-center shrink-0 border border-[#D4AF70]/40 shadow-inner">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-royal text-sm font-bold text-[#FFF9F0]">Bespoke Master Tailoring</h4>
              <p className="text-xs text-[#EDE1D0]/70 mt-0.5">Custom fits for Sherwanis & Lehengas</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#8B112B] text-[#D4AF70] flex items-center justify-center shrink-0 border border-[#D4AF70]/40 shadow-inner">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-royal text-sm font-bold text-[#FFF9F0]">7-Day Royal Exchange</h4>
              <p className="text-xs text-[#EDE1D0]/70 mt-0.5">Seamless size & style exchanges</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Links & Newsletter */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#A81B3A] to-[#8B112B] flex items-center justify-center border border-[#D4AF70]/50 shadow-md">
                <Crown className="w-5 h-5 text-[#D4AF70]" />
              </div>
              <div>
                <span className="font-royal text-xl font-bold tracking-wider text-[#FFF9F0]">
                  ROYAL THREADS
                </span>
                <p className="text-[10px] tracking-widest text-[#D4AF70] uppercase">
                  Every Celebration Deserves Royalty
                </p>
              </div>
            </div>
            
            <p className="text-xs text-[#EDE1D0]/80 leading-relaxed max-w-sm">
              Royal Threads is India's preeminent destination for ceremonial and bridal haute couture. We unite generational handloom heritage with contemporary silhouettes for grooms, brides, boys, and girls.
            </p>

            {/* Newsletter form */}
            <div className="pt-2">
              <p className="font-royal text-xs font-bold text-[#D4AF70] mb-2 uppercase tracking-wider">
                Join The Royal Circle
              </p>
              <p className="text-[11px] text-[#EDE1D0]/70 mb-3">
                Receive private previews of new bridal season launches and royal celebration lookbooks.
              </p>
              {subscribed ? (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-[#8B112B]/60 border border-[#D4AF70]/40 text-xs text-[#D4AF70]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Welcome to the Royal Circle. Check your inbox soon!</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address..."
                    required
                    className="flex-1 bg-[#1A0C11] dark:bg-[#160B0F] border border-[#D4AF70]/40 rounded-xl px-3.5 py-2 text-xs text-[#FFF9F0] placeholder-[#EDE1D0]/40 focus:outline-none focus:border-[#D4AF70]"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF70] to-[#B88E4B] text-[#171414] font-bold text-xs hover:shadow-lg transition shrink-0"
                  >
                    {loading ? 'Joining...' : 'Subscribe'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Shopping Collections */}
          <div>
            <h4 className="font-royal text-xs font-bold text-[#D4AF70] uppercase tracking-widest mb-4">
              Couture Collections
            </h4>
            <ul className="space-y-2.5 text-xs text-[#EDE1D0]/80">
              <li>
                <button onClick={() => onNavigate('/men')} className="hover:text-[#D4AF70] transition">
                  Men's Sherwanis & Suits
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/women')} className="hover:text-[#D4AF70] transition">
                  Women's Lehengas & Sarees
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/boys')} className="hover:text-[#D4AF70] transition">
                  Boys' Wedding Outfits
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/girls')} className="hover:text-[#D4AF70] transition">
                  Girls' Lehenga & Anarkali
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/wedding')} className="hover:text-[#D4AF70] transition font-semibold text-[#D4AF70]">
                  Grand Wedding Collection
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/new-arrivals')} className="hover:text-[#D4AF70] transition">
                  New Season Arrivals
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/best-sellers')} className="hover:text-[#D4AF70] transition">
                  Heirloom Best Sellers
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/offers')} className="hover:text-[#D4AF70] transition text-red-300">
                  Festive Offers & Discounts
                </button>
              </li>
            </ul>
          </div>

          {/* Client Concierge */}
          <div>
            <h4 className="font-royal text-xs font-bold text-[#D4AF70] uppercase tracking-widest mb-4">
              Client Concierge
            </h4>
            <ul className="space-y-2.5 text-xs text-[#EDE1D0]/80">
              <li>
                <button onClick={() => onNavigate('/track-order')} className="hover:text-[#D4AF70] transition">
                  Track Your Order
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/orders')} className="hover:text-[#D4AF70] transition">
                  Order History & Invoices
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/account')} className="hover:text-[#D4AF70] transition">
                  My Royal Profile
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/wishlist')} className="hover:text-[#D4AF70] transition">
                  Curated Wishlist
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/contact')} className="hover:text-[#D4AF70] transition">
                  Bespoke Consultation / Contact
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/faq')} className="hover:text-[#D4AF70] transition">
                  Frequently Asked Questions
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/about')} className="hover:text-[#D4AF70] transition">
                  Our Heritage & Artisans
                </button>
              </li>
            </ul>
          </div>

          {/* Policies & Legal */}
          <div>
            <h4 className="font-royal text-xs font-bold text-[#D4AF70] uppercase tracking-widest mb-4">
              Policies & Protection
            </h4>
            <ul className="space-y-2.5 text-xs text-[#EDE1D0]/80">
              <li>
                <button onClick={() => onNavigate('/shipping-policy')} className="hover:text-[#D4AF70] transition">
                  Shipping & Delivery Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/returns-policy')} className="hover:text-[#D4AF70] transition">
                  Returns & Exchange Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/privacy-policy')} className="hover:text-[#D4AF70] transition">
                  Privacy & Data Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/terms')} className="hover:text-[#D4AF70] transition">
                  Terms & Conditions
                </button>
              </li>
              <li className="pt-2">
                <button 
                  onClick={() => onNavigate('/admin')} 
                  className="px-3 py-1.5 rounded-lg bg-[#8B112B] text-[#D4AF70] hover:bg-[#A81B3A] font-bold text-[11px] transition inline-flex items-center gap-1.5"
                >
                  <Crown className="w-3 h-3" /> Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Credits & Payment Logos */}
        <div className="mt-14 pt-8 border-t border-[#29141B] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EDE1D0]/60">
          <p>© 2026 ROYAL THREADS Haute Couture Ltd. All Rights Reserved. Crafted for Celebrations.</p>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="px-2 py-1 rounded bg-[#1A0C11] border border-[#D4AF70]/30 text-[#EDE1D0]">UPI / Net Banking</span>
            <span className="px-2 py-1 rounded bg-[#1A0C11] border border-[#D4AF70]/30 text-[#EDE1D0]">Visa / Mastercard</span>
            <span className="px-2 py-1 rounded bg-[#1A0C11] border border-[#D4AF70]/30 text-[#EDE1D0]">Cash on Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
