import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ThemeProvider } from './context/ThemeContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';

import { fetchProducts } from './services/productService';
import { Product } from './types';
import { Crown, ArrowLeft } from 'lucide-react';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CartPage = lazy(() =>
  import('./pages/CartPage').then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const WishlistPage = lazy(() =>
  import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const OrdersPage = lazy(() =>
  import('./pages/OrdersPage').then((m) => ({ default: m.OrdersPage }))
);
const TrackOrderPage = lazy(() =>
  import('./pages/TrackOrderPage').then((m) => ({ default: m.TrackOrderPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const AuthPages = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.AuthPages }))
);
const AboutPage = lazy(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.ContactPage }))
);
const FaqPage = lazy(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.FaqPage }))
);
const PolicyPage = lazy(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.PolicyPage }))
);
const AdminDashboard = lazy(() =>
  import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const QuickViewModal = lazy(() =>
  import('./components/common/QuickViewModal').then((m) => ({ default: m.QuickViewModal }))
);
const SizeGuideModal = lazy(() =>
  import('./components/common/SizeGuideModal').then((m) => ({ default: m.SizeGuideModal }))
);

const PageLoadingFallback: React.FC = () => (
  <div
    role="status"
    aria-label="Loading page"
    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex flex-col items-center justify-center gap-3"
  >
    <div className="w-9 h-9 rounded-full border-2 border-[#D4AF70]/40 border-t-[#7D1128] animate-spin" />
    <span className="text-xs font-medium text-[#574D4B] dark:text-[#C9BCB8]">
      Loading Royal Threads...
    </span>
  </div>
);

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCategoryParam, setSelectedCategoryParam] = useState<string>('all');
  const [selectedOccasionParam, setSelectedOccasionParam] = useState<string>('all');
  const [trackOrderParam, setTrackOrderParam] = useState<string>('');

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [catalogError, setCatalogError] = useState<string>('');

  // Modals
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState<boolean>(false);

  // Load products from Firestore
  const loadCatalog = async () => {
    try {
      setLoadingProducts(true);
      setCatalogError('');
      const items = await fetchProducts();
      setProducts(items);
    } catch (err) {
      console.warn('Catalog load note:', err);
      setCatalogError(
        'Unable to load live catalog from Firebase Firestore right now. Ensure security rules are deployed.'
      );
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  // Listen to popstate (back/forward buttons)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      setSelectedCategoryParam('all');
      setSelectedOccasionParam('all');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (path: string, param?: string) => {
    setCurrentPath(path);
    if (path === '/track-order') {
      if (param) setTrackOrderParam(param);
      setSelectedCategoryParam('all');
      setSelectedOccasionParam('all');
    } else if (
      path === '/men' ||
      path === '/women' ||
      path === '/boys' ||
      path === '/girls' ||
      path === '/wedding' ||
      path === '/new-arrivals' ||
      path === '/best-sellers' ||
      path === '/offers' ||
      path === '/search'
    ) {
      if (param && param.startsWith('occasion:')) {
        setSelectedOccasionParam(param.replace('occasion:', '') || 'all');
        setSelectedCategoryParam('all');
      } else {
        setSelectedCategoryParam(param || 'all');
        setSelectedOccasionParam('all');
      }
    } else {
      setSelectedCategoryParam('all');
      setSelectedOccasionParam('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      window.history.pushState({}, '', path);
    } catch {
      // safe fallback in restricted iframes
    }
  };

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    handleNavigate(`/product/${productId}`);
  };

  // Customer-visible catalog excludes drafts/archived products
  const activeProducts = useMemo(
    () => products.filter((p) => (p.status || 'active') === 'active'),
    [products]
  );

  const hasOffers = useMemo(
    () => activeProducts.some((p) => (p.discount || 0) > 0),
    [activeProducts]
  );

  // Find selected product
  const routeProductId = currentPath.startsWith('/product/') ? currentPath.replace('/product/', '') : null;
  const resolvedProductId = selectedProductId || routeProductId;
  const currentProduct = resolvedProductId
    ? activeProducts.find((p) => p.id === resolvedProductId) || null
    : null;

  const renderCurrentView = () => {
    if (currentPath === '/' || currentPath === '') {
      return (
        <HomePage
          products={activeProducts}
          onNavigate={handleNavigate}
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
          loading={loadingProducts}
        />
      );
    }

    if (currentPath === '/men') {
      return (
        <CatalogPage
          products={activeProducts}
          department="men"
          title="Men's Wedding & Occasionwear"
          subtitle="Tailored raw silk sherwanis, Jodhpuri suits, Indo-Western silhouettes, Nehru jackets, and festive kurtas."
          initialCategory={selectedCategoryParam}
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/women') {
      return (
        <CatalogPage
          products={activeProducts}
          department="women"
          title="Women's Bridal & Festive Couture"
          subtitle="Bridal lehengas, handwoven sarees, Anarkalis, sharara sets, and contemporary evening gowns."
          initialCategory={selectedCategoryParam}
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/boys') {
      return (
        <CatalogPage
          products={activeProducts}
          department="boys"
          title="Boys' Celebration Clothing"
          subtitle="Structured sherwanis, kurta pajama sets, Nehru jackets, and Indo-Western occasion outfits."
          initialCategory={selectedCategoryParam}
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/girls') {
      return (
        <CatalogPage
          products={activeProducts}
          department="girls"
          title="Girls' Festive & Occasionwear"
          subtitle="Lehenga cholis, flared shararas, festive dresses, and celebration gowns tailored for comfort."
          initialCategory={selectedCategoryParam}
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/wedding') {
      return (
        <CatalogPage
          products={activeProducts}
          department="wedding"
          title="The Wedding Edit"
          subtitle="Curated ceremonial ensembles for the bride, groom, and family celebrations."
          initialCategory={selectedCategoryParam}
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/new-arrivals') {
      return (
        <CatalogPage
          products={activeProducts}
          department="new-arrivals"
          title="New Season Arrivals"
          subtitle="Latest arrivals crafted across bridal, groom, and festive occasion silhouettes."
          initialCategory={selectedCategoryParam}
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/best-sellers') {
      return (
        <CatalogPage
          products={activeProducts}
          department="best-sellers"
          title="Best Sellers"
          subtitle="Most popular ceremonial garments chosen across Indian wedding celebrations."
          initialCategory={selectedCategoryParam}
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/offers') {
      return (
        <CatalogPage
          products={activeProducts}
          department="offers"
          title="Seasonal Offers"
          subtitle="Current promotional savings on select occasionwear in our active catalog."
          initialCategory={selectedCategoryParam}
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/search') {
      return (
        <CatalogPage
          products={activeProducts}
          department="search"
          title="Search Royal Threads"
          subtitle="Search sherwanis, bridal lehengas, sarees, Anarkalis, kurtas, and festive sets."
          initialCategory={selectedCategoryParam}
          initialOccasion={selectedOccasionParam}
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath.startsWith('/product/')) {
      if (loadingProducts) {
        return (
          <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
            <div className="w-10 h-10 rounded-full border-2 border-[#D4AF70] border-t-[#7D1128] animate-spin mx-auto" />
            <p className="text-xs font-semibold text-[#574D4B] dark:text-[#C9BCB8]">Loading garment details...</p>
          </div>
        );
      }

      if (!currentProduct) {
        return (
          <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
            <Crown className="w-10 h-10 text-[#D4AF70] mx-auto" />
            <h2 className="font-royal text-2xl font-bold text-[#171414] dark:text-[#F6F1EA]">
              Garment Unavailable
            </h2>
            <p className="text-sm text-[#574D4B] dark:text-[#C9BCB8]">
              This garment could not be found or is no longer active in our catalog.
            </p>
            <button
              type="button"
              onClick={() => handleNavigate('/wedding')}
              className="px-6 py-3 rounded-xl bg-[#7D1128] hover:bg-[#5E0B1D] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Browse Collection
            </button>
          </div>
        );
      }

      return (
        <ProductDetailPage
          product={currentProduct}
          allProducts={activeProducts}
          onNavigate={handleNavigate}
          onSelectProduct={handleSelectProduct}
          onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/cart') {
      return (
        <CartPage
          onNavigate={handleNavigate}
          onSelectProduct={handleSelectProduct}
        />
      );
    }

    if (currentPath === '/checkout') {
      return (
        <CheckoutPage
          onNavigate={handleNavigate}
          onOrderSuccess={() => {
            loadCatalog();
          }}
        />
      );
    }

    if (currentPath === '/wishlist') {
      return (
        <WishlistPage
          products={activeProducts}
          onNavigate={handleNavigate}
          onSelectProduct={handleSelectProduct}
        />
      );
    }

    if (currentPath === '/orders') {
      return (
        <OrdersPage
          onNavigate={handleNavigate}
          onSelectProduct={handleSelectProduct}
        />
      );
    }

    if (currentPath === '/track-order') {
      return (
        <TrackOrderPage
          initialOrderNumber={trackOrderParam}
          onNavigate={handleNavigate}
        />
      );
    }

    if (currentPath === '/account') {
      return <AccountPage onNavigate={handleNavigate} />;
    }

    if (currentPath === '/login') {
      return <AuthPages mode="login" onNavigate={handleNavigate} />;
    }

    if (currentPath === '/register') {
      return <AuthPages mode="register" onNavigate={handleNavigate} />;
    }

    if (currentPath === '/about') {
      return <AboutPage onNavigate={handleNavigate} />;
    }

    if (currentPath === '/contact') {
      return <ContactPage onNavigate={handleNavigate} />;
    }

    if (currentPath === '/faq') {
      return <FaqPage />;
    }

    if (currentPath === '/shipping-policy') {
      return <PolicyPage type="shipping" />;
    }

    if (currentPath === '/returns-policy') {
      return <PolicyPage type="returns" />;
    }

    if (currentPath === '/privacy-policy') {
      return <PolicyPage type="privacy" />;
    }

    if (currentPath === '/terms') {
      return <PolicyPage type="terms" />;
    }

    if (currentPath === '/admin') {
      return (
        <AdminDashboard
          onNavigate={handleNavigate}
          onRefreshCatalog={loadCatalog}
        />
      );
    }

    // Default fallback to Home
    return (
      <HomePage
        products={activeProducts}
        onNavigate={handleNavigate}
        onSelectProduct={handleSelectProduct}
        onQuickView={(p) => setQuickViewProduct(p)}
        loading={loadingProducts}
      />
    );
  };

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <StoreProvider>
            <CartProvider>
              <WishlistProvider>
                <div className="min-h-screen flex flex-col bg-[#FAF7F2] dark:bg-[#0C0709] text-[#171414] dark:text-[#F6F1EA] selection:bg-[#7D1128] selection:text-[#FAF7F2] transition-colors duration-300">
                  
                  {/* Top Navigation Bar */}
                  <Navbar
                    currentPath={currentPath}
                    hasOffers={hasOffers}
                    onNavigate={handleNavigate}
                  />

                  {catalogError && currentPath !== '/admin' && (
                    <div className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800 px-4 py-2 text-center text-xs text-amber-800 dark:text-amber-300 font-medium">
                      {catalogError}
                    </div>
                  )}

                  {/* Main Content Area */}
                  <main className="flex-grow">
                    <Suspense fallback={<PageLoadingFallback />}>
                      {renderCurrentView()}
                    </Suspense>
                  </main>

                  {/* Global Footer */}
                  <Footer onNavigate={handleNavigate} />

                  {/* Quick View Modal */}
                  {quickViewProduct && (
                    <Suspense fallback={null}>
                      <QuickViewModal
                        product={quickViewProduct}
                        onClose={() => setQuickViewProduct(null)}
                        onNavigateToDetails={handleSelectProduct}
                        onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
                      />
                    </Suspense>
                  )}

                  {/* Royal Size Guide Modal */}
                  {isSizeGuideOpen && (
                    <Suspense fallback={null}>
                      <SizeGuideModal onClose={() => setIsSizeGuideOpen(false)} />
                    </Suspense>
                  )}

                </div>
              </WishlistProvider>
            </CartProvider>
          </StoreProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
