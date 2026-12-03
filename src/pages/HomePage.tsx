import React, { useState } from 'react';
import { 
  Crown, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Award, 
  ChevronRight, 
  Star,
  CheckCircle2
} from 'lucide-react';
import { Product, Department } from '../types';
import { ProductCard } from '../components/common/ProductCard';

interface HomePageProps {
  products: Product[];
  onNavigate: (path: string) => void;
  onSelectProduct: (productId: string) => void;
  onQuickView: (product: Product) => void;
  loading: boolean;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  onNavigate,
  onSelectProduct,
  onQuickView,
  loading
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'wedding' | 'new' | 'bestseller'>('all');

  const filteredProducts = products.filter(p => {
    if (activeTab === 'wedding') return p.isWeddingSpecial;
    if (activeTab === 'new') return p.isNewArrival;
    if (activeTab === 'bestseller') return p.isBestSeller;
    return true;
  });

  const departmentCards = [
    {
      id: 'men' as Department,
      title: "MEN'S COLLECTION",
      subtitle: "The Groom & Groomsmen",
      desc: "Regal Sherwanis, Jodhpuris, Indo-Western Tuxedos & Raw Silk Kurtas",
      path: '/men',
      image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
      accent: "from-[#8B112B]/90 to-black/85"
    },
    {
      id: 'women' as Department,
      title: "WOMEN'S COLLECTION",
      subtitle: "The Bridal & Couture Gala",
      desc: "Heirloom Lehengas, Kanjivaram Sarees, Royal Anarkalis & Fusion Gowns",
      path: '/women',
      image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
      accent: "from-[#A81B3A]/90 to-black/85"
    },
    {
      id: 'boys' as Department,
      title: "BOYS COLLECTION",
      subtitle: "The Young Prince",
      desc: "Comfort Silk Kurta Pajamas, Brocade Sherwanis & Embroidered Nehru Sets",
      path: '/boys',
      image: "https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?auto=format&fit=crop&w=800&q=80",
      accent: "from-[#5E0619]/90 to-black/85"
    },
    {
      id: 'girls' as Department,
      title: "GIRLS COLLECTION",
      subtitle: "The Royal Princess",
      desc: "Heritage Lehenga Cholis, Gowns, Sharara Sets & Festive Twirls",
      path: '/girls',
      image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=80",
      accent: "from-[#C0264A]/90 to-black/85"
    }
  ];

  return (
    <div className="space-y-20 pb-20 overflow-hidden">
      
      {/* 3D FOAM HERO BANNER */}
      <section className="relative min-h-[580px] sm:min-h-[660px] flex items-center justify-center overflow-hidden px-4 sm:px-6 lg:px-8">
        
        {/* Ambient background with depth and glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#5E0619] via-[#38030E] to-[#0D0709] opacity-95">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,112,0.28),transparent_55%)]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(139,17,43,0.5),transparent_60%)]"></div>
        </div>

        {/* Floating Decorative Gold Rings */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full border border-[#D4AF70]/20 pointer-events-none blur-[1px]"></div>
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full border border-[#D4AF70]/20 pointer-events-none blur-[1px]"></div>

        <div className="relative max-w-5xl mx-auto text-center z-10 py-16">
          
          {/* Royal Insignia Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF9F0]/10 border border-[#D4AF70]/40 backdrop-blur-md text-[#D4AF70] text-xs font-bold tracking-widest uppercase mb-6 shadow-lg animate-bounce">
            <Crown className="w-3.5 h-3.5" />
            <span>The 2026 Grand Indian Wedding Gala</span>
            <Sparkles className="w-3.5 h-3.5" />
          </div>

          {/* Main Royal Heading */}
          <h1 className="font-royal text-4xl sm:text-6xl lg:text-7xl font-extrabold text-[#FFF9F0] tracking-tight leading-tight sm:leading-none">
            Dress Like <span className="gold-gradient-text">Royalty.</span>
          </h1>

          {/* Subheading */}
          <p className="mt-6 text-base sm:text-xl text-[#EDE1D0] max-w-2xl mx-auto font-serif-luxury font-medium leading-relaxed">
            Discover extraordinary wedding fashion for every generation and every celebration. Pure mulberry silks, antique bullion zardozi, and bespoke royal craftsmanship.
          </p>

          {/* Call to Actions */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onNavigate('/wedding')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl foam-button-gold text-[#171414] font-black text-sm tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-2xl transition transform hover:scale-105"
            >
              <Crown className="w-4 h-4" /> Explore Wedding Couture
            </button>
            <button
              onClick={() => onNavigate('/new-arrivals')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white/10 hover:bg-white/20 text-[#FFF9F0] border border-[#D4AF70]/60 backdrop-blur-md font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2.5 transition transform hover:scale-105"
            >
              <span>Shop New Arrivals</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF70]" />
            </button>
          </div>

          {/* Trust Highlights */}
          <div className="mt-12 pt-8 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-[#EDE1D0]/80">
            <div className="flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF70]" />
              <span>Certified Handloom Silk</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF70]" />
              <span>Free Delivery Above ₹5k</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF70]" />
              <span>Bespoke Master Tailoring</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF70]" />
              <span>Secure Pan-India Delivery</span>
            </div>
          </div>

        </div>

      </section>

      {/* FOUR MAIN SHOPPING DEPARTMENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] uppercase tracking-widest flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF70]" /> Four Royal Pillars of Celebration
          </p>
          <h2 className="font-royal text-2xl sm:text-4xl font-extrabold text-[#171414] dark:text-[#FFF9F0] mt-2">
            Curated Shopping Departments
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Distinguished ceremonial attire tailored for every generation of the royal family.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {departmentCards.map((dept) => (
            <div
              key={dept.id}
              onClick={() => onNavigate(dept.path)}
              className="group relative rounded-3xl overflow-hidden cursor-pointer foam-card aspect-[3/4] flex flex-col justify-end p-6 transition-all duration-500 transform hover:-translate-y-2 hover:shadow-[0_24px_48px_-12px_rgba(139,17,43,0.4)]"
            >
              {/* Background Photo */}
              <img
                src={dept.image}
                alt={dept.title}
                className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-110"
              />

              {/* Gradient Overlay */}
              <div className={`absolute inset-0 bg-gradient-to-t ${dept.accent} opacity-85 group-hover:opacity-75 transition-opacity`}></div>

              {/* Content */}
              <div className="relative z-10 text-[#FFF9F0] space-y-2">
                <span className="text-[10px] font-extrabold tracking-widest text-[#D4AF70] uppercase">
                  {dept.subtitle}
                </span>
                <h3 className="font-royal text-xl font-bold tracking-wide text-white group-hover:text-[#D4AF70] transition">
                  {dept.title}
                </h3>
                <p className="text-xs text-[#EDE1D0]/90 line-clamp-2">
                  {dept.desc}
                </p>
                <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-[#D4AF70] group-hover:translate-x-1 transition">
                  <span>Enter Department</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED ROYAL PRODUCTS (DYNAMIC FIREBASE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-4 border-b border-[#D4AF70]/30">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] uppercase tracking-wider">
              <Crown className="w-4 h-4 text-[#D4AF70]" />
              <span>Handpicked From Our Master Weavers</span>
            </div>
            <h2 className="font-royal text-2xl sm:text-4xl font-extrabold text-[#171414] dark:text-[#FFF9F0] mt-1">
              Featured Royal Outfits
            </h2>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeTab === 'all'
                  ? 'bg-[#8B112B] text-[#FFF9F0] shadow-md'
                  : 'bg-[#EDE1D0]/60 dark:bg-[#1E0F15] text-[#171414] dark:text-[#EDE1D0] hover:bg-[#EDE1D0] dark:hover:bg-[#2A141D]'
              }`}
            >
              All Outfits
            </button>
            <button
              onClick={() => setActiveTab('wedding')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeTab === 'wedding'
                  ? 'bg-[#8B112B] text-[#FFF9F0] shadow-md'
                  : 'bg-[#EDE1D0]/60 dark:bg-[#1E0F15] text-[#171414] dark:text-[#EDE1D0] hover:bg-[#EDE1D0] dark:hover:bg-[#2A141D]'
              }`}
            >
              Wedding Special
            </button>
            <button
              onClick={() => setActiveTab('new')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeTab === 'new'
                  ? 'bg-[#8B112B] text-[#FFF9F0] shadow-md'
                  : 'bg-[#EDE1D0]/60 dark:bg-[#1E0F15] text-[#171414] dark:text-[#EDE1D0] hover:bg-[#EDE1D0] dark:hover:bg-[#2A141D]'
              }`}
            >
              New Arrivals
            </button>
            <button
              onClick={() => setActiveTab('bestseller')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeTab === 'bestseller'
                  ? 'bg-[#8B112B] text-[#FFF9F0] shadow-md'
                  : 'bg-[#EDE1D0]/60 dark:bg-[#1E0F15] text-[#171414] dark:text-[#EDE1D0] hover:bg-[#EDE1D0] dark:hover:bg-[#2A141D]'
              }`}
            >
              Best Sellers
            </button>
          </div>
        </div>

        {/* Product Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="rounded-3xl bg-[#EDE1D0]/40 dark:bg-[#1A0E13] animate-pulse aspect-[3/5]"></div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-white/60 dark:bg-[#160C10] border border-[#D4AF70]/30">
            <Crown className="w-10 h-10 text-[#D4AF70] mx-auto mb-3" />
            <p className="font-royal font-bold text-lg text-[#171414] dark:text-[#FFF9F0]">No Outfits in this Filter</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Explore all categories or check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {filteredProducts.slice(0, 8).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onSelectProduct}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <button
            onClick={() => onNavigate('/wedding')}
            className="px-8 py-3.5 rounded-2xl foam-button-primary font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-xl"
          >
            <span>Explore All Couture ({products.length} Designs)</span>
            <ArrowRight className="w-4 h-4 text-[#D4AF70]" />
          </button>
        </div>
      </section>

      {/* WEDDING SPECIAL SPOTLIGHT BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#5E0619] via-[#8B112B] to-[#38030E] text-[#FFF9F0] p-8 sm:p-14 border border-[#D4AF70]/50 shadow-2xl">
          <div className="relative z-10 max-w-xl space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#D4AF70] text-[#171414] font-extrabold text-[10px] tracking-wider uppercase">
              Heirloom Spotlight
            </span>
            <h2 className="font-royal text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
              The Sovereign Bridal & Groom Pairing
            </h2>
            <p className="text-sm text-[#EDE1D0] leading-relaxed">
              Coordinated royal ensembles woven from the same dye bath and zardozi motif. Experience harmonized elegance for the Pheras and Barat.
            </p>
            <div className="pt-4 flex flex-wrap gap-4">
              <button
                onClick={() => onNavigate('/wedding')}
                className="px-6 py-3 rounded-xl foam-button-gold text-xs font-bold uppercase tracking-wider"
              >
                View Wedding Edit
              </button>
              <button
                onClick={() => onNavigate('/contact')}
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-[#D4AF70]/40 text-xs font-bold uppercase tracking-wider"
              >
                Book Bridal Consultation
              </button>
            </div>
          </div>

          <div className="hidden lg:block absolute -right-10 -bottom-10 w-96 h-96 opacity-15 pointer-events-none">
            <Crown className="w-full h-full text-[#D4AF70]" />
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS & TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] uppercase tracking-widest flex items-center justify-center gap-1.5">
            <Star className="w-3.5 h-3.5 fill-[#D4AF70] text-[#D4AF70]" /> Real Royal Celebrations
          </p>
          <h2 className="font-royal text-2xl sm:text-4xl font-extrabold text-[#171414] dark:text-[#FFF9F0] mt-2">
            Patron Testimonials
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Over 15,000 royal weddings elevated with Royal Threads haute couture.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl foam-card space-y-4">
            <div className="flex items-center gap-1 text-[#D4AF70]">
              {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-4 h-4 fill-current" />)}
            </div>
            <p className="text-xs text-gray-700 dark:text-gray-300 italic leading-relaxed">
              "The Maharaja Sherwani exceeded all our expectations. The micro-velvet collar and antique dabka embroidery photographed magnificently under the mandap lights. Truly royal!"
            </p>
            <div className="pt-2 border-t border-[#EDE1D0] dark:border-[#2C141D] flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#8B112B] text-[#D4AF70] font-bold text-xs flex items-center justify-center">
                AM
              </div>
              <div>
                <h4 className="font-bold text-xs text-[#171414] dark:text-[#FFF9F0]">Aditya & Meera Singhania</h4>
                <p className="text-[10px] text-gray-500 dark:text-gray-400">Udaipur Royal Palace Wedding</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl foam-card space-y-4">
            <div className="flex items-center gap-1 text-[#D4AF70]">
              {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-4 h-4 fill-current" />)}
            </div>
            <p className="text-xs text-gray-700 dark:text-gray-300 italic leading-relaxed">
              "Ordered the Empress Crimson Bridal Lehenga and both of my daughter's matching sharara sets. The tailoring concierge contacted me for precise measurements and delivered a week early."
            </p>
            <div className="pt-2 border-t border-[#EDE1D0] dark:border-[#2C141D] flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#8B112B] text-[#D4AF70] font-bold text-xs flex items-center justify-center">
                RK
              </div>
              <div>
                <h4 className="font-bold text-xs text-[#171414] dark:text-[#FFF9F0]">Radhika Kapoor</h4>
                <p className="text-[10px] text-gray-500 dark:text-gray-400">Delhi Grand Celebration</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl foam-card space-y-4">
            <div className="flex items-center gap-1 text-[#D4AF70]">
              {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-4 h-4 fill-current" />)}
            </div>
            <p className="text-xs text-gray-700 dark:text-gray-300 italic leading-relaxed">
              "Finding authentic silk ethnic wear for my 6-year-old son that didn't itch was always impossible until Royal Threads. The pure cotton lining made him enjoy wearing his sherwani all evening!"
            </p>
            <div className="pt-2 border-t border-[#EDE1D0] dark:border-[#2C141D] flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#8B112B] text-[#D4AF70] font-bold text-xs flex items-center justify-center">
                VP
              </div>
              <div>
                <h4 className="font-bold text-xs text-[#171414] dark:text-[#FFF9F0]">Vikram & Priya Patel</h4>
                <p className="text-[10px] text-gray-500 dark:text-gray-400">Ahmedabad Wedding</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BRAND INTRODUCTION SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-[#EDE1D0]/50 dark:bg-[#160C10] border border-[#D4AF70]/40 flex flex-col md:flex-row items-center gap-8 shadow-sm">
          <div className="w-20 h-20 rounded-3xl bg-[#8B112B] text-[#D4AF70] flex items-center justify-center shrink-0 shadow-lg border border-[#D4AF70]/60">
            <Crown className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h3 className="font-royal text-xl sm:text-2xl font-bold text-[#8B112B] dark:text-[#D4AF70]">
              The Royal Threads Heritage Promise
            </h3>
            <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              Rooted in the royal textile legacies of Jaipur, Varanasi, and Kanchipuram, Royal Threads preserves centuries-old weaving traditions while engineering modern ease into Indian ceremonial couture. Every stitch, bullion thread, and pearl is inspected by certified master artisans before receiving the Royal Threads wax seal.
            </p>
            <div className="pt-2">
              <button
                onClick={() => onNavigate('/about')}
                className="text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] underline hover:text-[#A81B3A] transition"
              >
                Discover Our Heritage & Master Weavers →
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
