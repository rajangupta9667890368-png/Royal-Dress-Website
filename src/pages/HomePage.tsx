import React, { useState, useMemo } from 'react';
import { ArrowRight, Truck, RefreshCw, Banknote, Headphones } from 'lucide-react';
import { Product } from '../types';
import { ProductCard } from '../components/common/ProductCard';
import { DepartmentShortcuts } from '../components/storefront/DepartmentShortcuts';
import { EditorialPanel } from '../components/storefront/EditorialPanel';
import { SafeImage } from '../components/common/SafeImage';
import { ROYAL_MEDIA } from '../utils/royalMedia';
import { useStore } from '../context/StoreContext';

interface HomePageProps {
  products: Product[];
  onNavigate: (path: string, param?: string) => void;
  onSelectProduct: (productId: string) => void;
  onQuickView: (product: Product) => void;
  loading: boolean;
}

type FeaturedTabId = 'all' | 'wedding' | 'new' | 'bestseller';

export const HomePage: React.FC<HomePageProps> = ({
  products,
  onNavigate,
  onSelectProduct,
  onQuickView,
  loading,
}) => {
  const { settings } = useStore();
  const [activeTab, setActiveTab] = useState<FeaturedTabId>('all');

  // Build collection tabs strictly from categories present in real loaded data
  const availableTabs = useMemo(() => {
    const tabs: { id: FeaturedTabId; label: string }[] = [{ id: 'all', label: 'All Outfits' }];
    if (products.some((p) => p.isWeddingSpecial)) {
      tabs.push({ id: 'wedding', label: 'Wedding Special' });
    }
    if (products.some((p) => p.isNewArrival)) {
      tabs.push({ id: 'new', label: 'New Arrivals' });
    }
    if (products.some((p) => p.isBestSeller)) {
      tabs.push({ id: 'bestseller', label: 'Best Sellers' });
    }
    return tabs;
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (activeTab === 'wedding') return p.isWeddingSpecial;
      if (activeTab === 'new') return p.isNewArrival;
      if (activeTab === 'bestseller') return p.isBestSeller;
      return true;
    });
  }, [products, activeTab]);

  // Shop-by-occasion shortcuts built strictly from real occasions present in catalog
  const occasionEdits = useMemo(() => {
    const candidates = [
      { label: 'Wedding Ceremony', keyword: 'Wedding', subtitle: 'Bridal lehengas, sherwanis & pheras' },
      { label: 'Reception', keyword: 'Reception', subtitle: 'Gowns, Indo-Western & evening silks' },
      { label: 'Sangeet', keyword: 'Sangeet', subtitle: 'Shararas, Anarkalis & Nehru sets' },
      { label: 'Mehendi', keyword: 'Mehendi', subtitle: 'Lightweight chanderi & georgette' },
      { label: 'Haldi', keyword: 'Haldi', subtitle: 'Breathable kurtas & festive brights' },
      { label: 'Festive & Puja', keyword: 'Festive', subtitle: 'Brocades, sarees & family ethnicwear' },
    ];
    return candidates
      .map((item) => ({
        ...item,
        count: products.filter((p) =>
          (p.occasion || '').toLowerCase().includes(item.keyword.toLowerCase())
        ).length,
      }))
      .filter((item) => item.count > 0);
  }, [products]);

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* 3. Hero Campaign */}
      <section aria-label="Wedding & Occasionwear Campaign" className="relative w-full">
        {/* Desktop & Tablet Split-Image / Full-Bleed Editorial Composition */}
        <div className="relative max-w-7xl mx-auto sm:px-6 lg:px-8 sm:pt-6">
          <div className="relative overflow-hidden sm:rounded-2xl bg-[#1C0B10] min-h-[520px] sm:min-h-[540px] lg:min-h-[600px] flex items-end lg:items-center">
            {/* Desktop Landscape Campaign Image */}
            <div className="hidden sm:block absolute inset-0">
              <SafeImage
                src={ROYAL_MEDIA.heroWedding}
                alt="Bride in deep maroon silk bridal lehenga and groom in ivory sherwani"
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#14070B]/90 via-[#14070B]/55 to-transparent" />
            </div>

            {/* Mobile Portrait Crop Composition */}
            <div className="sm:hidden absolute inset-0">
              <SafeImage
                src={ROYAL_MEDIA.editorialBridalGroom}
                alt="Bride and groom in Royal Threads wedding attire"
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#120609]/95 via-[#120609]/55 to-black/15" />
            </div>

            {/* Hero Copy */}
            <div className="relative z-10 w-full max-w-xl p-6 sm:p-10 lg:p-14 text-white space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E6C88F]">
                {settings.storeName} Wedding & Occasionwear
              </p>

              <h1 className="font-royal text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.06] text-white">
                Every celebration deserves royalty.
              </h1>

              <p className="text-sm sm:text-base text-[#EFE8DC] leading-relaxed max-w-md">
                Handcrafted sherwanis, bridal lehengas, sarees, Anarkalis, and family wedding
                attire for men, women, boys, and girls.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/wedding')}
                  className="min-h-[46px] px-6 py-3 rounded-lg bg-[#7D1128] hover:bg-[#5E0B1D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Shop Wedding Edit</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/new-arrivals')}
                  className="min-h-[46px] px-6 py-3 rounded-lg bg-white/95 hover:bg-white text-[#171414] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Explore New Arrivals</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Department Shortcuts (Men, Women, Boys, Girls) */}
      <DepartmentShortcuts onNavigate={(path) => onNavigate(path)} />

      {/* Shop by Occasion (strictly data-driven from catalog products) */}
      {occasionEdits.length > 0 && (
        <section
          aria-labelledby="shop-by-occasion-heading"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7D1128] dark:text-[#D4AF70]">
                Shop by Occasion
              </p>
              <h2
                id="shop-by-occasion-heading"
                className="font-royal text-2xl sm:text-3xl font-semibold text-[#171414] dark:text-[#F6F1EA] mt-1"
              >
                Dress for Every Ceremony
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {occasionEdits.map((occ) => (
              <button
                key={occ.keyword}
                type="button"
                onClick={() => onNavigate('/search', `occasion:${occ.keyword}`)}
                className="group p-4 rounded-xl bg-white dark:bg-[#150D10] border border-[#E8DFD1] dark:border-[#2A1C21] hover:border-[#7D1128] dark:hover:border-[#D4AF70] text-left transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#171414] dark:text-[#F6F1EA] group-hover:text-[#7D1128] dark:group-hover:text-[#D4AF70] transition-colors">
                    {occ.label}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#7D1128] dark:text-[#D4AF70] shrink-0 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-[11px] text-[#6B5D5A] dark:text-[#B8A8A4] line-clamp-2 leading-snug">
                  {occ.subtitle}
                </p>
                <span className="text-[11px] font-medium text-[#7D1128] dark:text-[#D4AF70] tabular-nums pt-0.5">
                  {occ.count} {occ.count === 1 ? 'outfit' : 'outfits'}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 5. Featured Collections */}
      <section
        aria-labelledby="featured-collections-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7D1128] dark:text-[#D4AF70]">
              Curated Apparel
            </p>
            <h2
              id="featured-collections-heading"
              className="font-royal text-3xl sm:text-4xl font-semibold text-[#171414] dark:text-[#F6F1EA] mt-1"
            >
              Featured Clothing
            </h2>
          </div>

          {/* Interactive Collection Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter featured clothing collections"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none"
          >
            {availableTabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#7D1128] text-white'
                      : 'bg-[#EFE8DC] dark:bg-[#1B1014] text-[#2B2423] dark:text-[#E5DDD5] hover:bg-[#E5DCCD] dark:hover:bg-[#26171C]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="rounded-xl bg-[#EFE8DC]/70 dark:bg-[#1B1014] animate-pulse aspect-[3/5]"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center rounded-xl bg-white dark:bg-[#150D10] border border-[#E8DFD1] dark:border-[#2A1C21] space-y-2">
            <p className="text-base font-semibold text-[#171414] dark:text-[#F6F1EA]">
              No garments available in this view yet.
            </p>
            <p className="text-sm text-[#6B5D5A] dark:text-[#B8A8A4]">
              Browse our clothing departments or check back shortly.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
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

        {products.length > 0 && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate('/search')}
              className="min-h-[44px] px-7 py-2.5 rounded-lg btn-royal-outline text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span className="tabular-nums">View All Clothing ({products.length})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* 6. Wedding Editorial Feature */}
      <EditorialPanel
        eyebrow="Wedding Edit"
        heading="Coordinated Bridal & Groom Styling"
        body="Explore complementary raw silk sherwanis, bridal zardozi lehengas, and family wedding ensembles curated across Men’s, Women’s, Boys’, and Girls’ silhouettes."
        image={ROYAL_MEDIA.editorialBridalGroom}
        imageAlt="Bride and groom dressed in coordinated maroon and ivory wedding attire"
        primaryCtaLabel="Shop Wedding Edit"
        onPrimaryClick={() => onNavigate('/wedding')}
        secondaryCtaLabel="Request Styling Consultation"
        onSecondaryClick={() => onNavigate('/contact')}
      />

      {/* 7. Craft & Heritage (Honest grounded copy, zero fabricated claims) */}
      <section
        aria-labelledby="craft-heritage-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="rounded-2xl bg-[#F3EDE3] dark:bg-[#150D10] border border-[#E5DCCD] dark:border-[#2A1C21] p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7D1128] dark:text-[#D4AF70]">
                Craft & Heritage
              </p>
              <h2
                id="craft-heritage-heading"
                className="font-royal text-3xl sm:text-4xl font-semibold text-[#171414] dark:text-[#F6F1EA] leading-tight"
              >
                Indian Ceremonial Tailoring Across Generations
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-4 text-sm sm:text-[15px] text-[#4E4442] dark:text-[#C9BCB8] leading-relaxed">
              <p>
                {settings.storeName} brings together wedding and festive clothing for the entire
                family—pairing traditional fabrics such as raw silk, Chanderi, Banarasi brocade,
                micro velvet, and georgette with tailored silhouettes designed for celebrations.
              </p>
              <p>
                Whether outfitting the groom, bride, or younger members of the family, every
                garment category offers size guidance, fabric care notes, and dedicated inquiry
                support for celebratory sizing.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="text-sm font-semibold text-[#7D1128] dark:text-[#D4AF70] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Read about {settings.storeName}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Trust & Service Information (Strictly verified policies & StoreContext rules) */}
      <section
        aria-labelledby="trust-service-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <h2 id="trust-service-heading" className="sr-only">
          Delivery, Payment & Service Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="p-5 rounded-xl bg-white dark:bg-[#150D10] border border-[#E8DFD1] dark:border-[#2A1C21] space-y-2">
            <Truck className="w-5 h-5 text-[#7D1128] dark:text-[#D4AF70]" strokeWidth={1.75} />
            <h3 className="text-sm font-semibold text-[#171414] dark:text-[#F6F1EA]">
              Pan-India Delivery
            </h3>
            <p className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4] leading-relaxed tabular-nums">
              Complimentary shipping on orders above {settings.currencySymbol}
              {settings.freeShippingThreshold.toLocaleString('en-IN')}; flat{' '}
              {settings.currencySymbol}
              {settings.standardDeliveryCharge.toLocaleString('en-IN')} below threshold.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#150D10] border border-[#E8DFD1] dark:border-[#2A1C21] space-y-2">
            <Banknote className="w-5 h-5 text-[#7D1128] dark:text-[#D4AF70]" strokeWidth={1.75} />
            <h3 className="text-sm font-semibold text-[#171414] dark:text-[#F6F1EA]">
              Checkout in {settings.currency}
            </h3>
            <p className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4] leading-relaxed">
              {settings.codEnabled && settings.onlinePaymentEnabled
                ? 'Cash on Delivery and online payment options supported at checkout.'
                : settings.codEnabled
                ? 'Cash on Delivery (COD) available with verified order confirmation.'
                : 'Verified online checkout in Indian Rupees.'}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#150D10] border border-[#E8DFD1] dark:border-[#2A1C21] space-y-2">
            <RefreshCw className="w-5 h-5 text-[#7D1128] dark:text-[#D4AF70]" strokeWidth={1.75} />
            <h3 className="text-sm font-semibold text-[#171414] dark:text-[#F6F1EA]">
              7-Day Size Exchange
            </h3>
            <p className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4] leading-relaxed">
              Eligible unworn garments with original tags may be exchanged within 7 calendar days.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#150D10] border border-[#E8DFD1] dark:border-[#2A1C21] space-y-2">
            <Headphones className="w-5 h-5 text-[#7D1128] dark:text-[#D4AF70]" strokeWidth={1.75} />
            <h3 className="text-sm font-semibold text-[#171414] dark:text-[#F6F1EA]">
              Order Tracking & Support
            </h3>
            <p className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4] leading-relaxed">
              Track shipments anytime with your order number or reach {settings.contactEmail}.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
