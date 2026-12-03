import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { QuickViewModal } from './components/common/QuickViewModal';
import { SizeGuideModal } from './components/common/SizeGuideModal';

import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { WishlistPage } from './pages/WishlistPage';
import { OrdersPage } from './pages/OrdersPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { AccountPage } from './pages/AccountPage';
import { AuthPages } from './pages/AuthPages';
import { AboutPage, ContactPage, FaqPage, PolicyPage } from './pages/InfoPages';
import { AdminDashboard } from './pages/AdminDashboard';

import { fetchProducts } from './services/productService';
import { Product } from './types';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [trackOrderParam, setTrackOrderParam] = useState<string>('');

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);

  // Modals
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState<boolean>(false);

  // Load products from Firestore
  const loadCatalog = async () => {
    try {
      setLoadingProducts(true);
      const items = await fetchProducts();
      setProducts(items);
    } catch (err) {
      console.warn('Catalog load note:', err);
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
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (path: string, param?: string) => {
    setCurrentPath(path);
    if (path === '/track-order' && param) {
      setTrackOrderParam(param);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      window.history.pushState({}, '', path);
    } catch (e) {
      // safe fallback in restricted iframes
    }
  };

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    handleNavigate(`/product/${productId}`);
  };

  // Find selected product
  const currentProduct = selectedProductId 
    ? products.find(p => p.id === selectedProductId) 
    : (currentPath.startsWith('/product/') 
      ? products.find(p => p.id === currentPath.replace('/product/', '')) 
      : null);

  const renderCurrentView = () => {
    if (currentPath === '/' || currentPath === '') {
      return (
        <HomePage
          products={products}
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
          products={products}
          department="men"
          title="Men's Royal Wedding & Festive Collection"
          subtitle="Hand-embroidered Raw Silk Sherwanis, Italian Velvet Bandhgalas, Indo-Western Tuxedos and Royal Chanderi Kurtas."
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/women') {
      return (
        <CatalogPage
          products={products}
          department="women"
          title="Women's Bridal & Ceremonial Haute Couture"
          subtitle="Heirloom Zardozi Lehengas, Handwoven Kanjivaram Pure Silks, Royal Velvet Anarkalis and Fusion Wedding Gowns."
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/boys') {
      return (
        <CatalogPage
          products={products}
          department="boys"
          title="Boys' Royal Wedding Outfits"
          subtitle="Pure Brocade Silk Sherwanis, Gentle Cotton-Lined Kurta Pajamas, and Zari Woven Nehru Jacket Sets for Young Princes."
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/girls') {
      return (
        <CatalogPage
          products={products}
          department="girls"
          title="Girls' Princess Wedding & Ethnic Collection"
          subtitle="Exquisite Heritage Lehenga Cholis, Mirror Work Shararas, and Cancan Ball Gowns for Young Princesses."
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/wedding') {
      return (
        <CatalogPage
          products={products}
          department="wedding"
          title="The Grand Indian Wedding Collection"
          subtitle="Handcrafted ceremonial masterworks for the Groom, Bride, Barat, and Family Celebrations."
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/new-arrivals') {
      return (
        <CatalogPage
          products={products}
          department="new-arrivals"
          title="New Season Wedding Arrivals"
          subtitle="Fresh off our Jaipur and Varanasi ateliers: contemporary cuts, pastel dyes, and antique dabka accents."
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/best-sellers') {
      return (
        <CatalogPage
          products={products}
          department="best-sellers"
          title="Royal Patron Best Sellers"
          subtitle="The most cherished ceremonial garments chosen by grooms and brides across India."
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/offers') {
      return (
        <CatalogPage
          products={products}
          department="offers"
          title="Wedding Season Festive Offers"
          subtitle="Exclusive celebratory courtesy discounts on select heirloom couture up to 25% OFF."
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath === '/search') {
      return (
        <CatalogPage
          products={products}
          department="search"
          title="Search Royal Collection"
          subtitle="Find matching silhouettes, fabrics, and ceremonial apparel across all departments."
          onSelectProduct={handleSelectProduct}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      );
    }

    if (currentPath.startsWith('/product/') && currentProduct) {
      return (
        <ProductDetailPage
          product={currentProduct}
          allProducts={products}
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
          onOrderSuccess={(orderId, orderNum) => {
            // Callback when order placed
          }}
        />
      );
    }

    if (currentPath === '/wishlist') {
      return (
        <WishlistPage
          products={products}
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
        products={products}
        onNavigate={handleNavigate}
        onSelectProduct={handleSelectProduct}
        onQuickView={(p) => setQuickViewProduct(p)}
        loading={loadingProducts}
      />
    );
  };

  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <div className="min-h-screen flex flex-col bg-[#FFF9F0] dark:bg-[#0D0709] text-[#171414] dark:text-[#FFF9F0] selection:bg-[#8B112B] selection:text-[#FFF9F0] transition-colors duration-300">
              
              {/* Top Navigation Bar */}
              <Navbar
                currentPath={currentPath}
                onNavigate={handleNavigate}
              />

              {/* Main Content Area */}
              <main className="flex-grow">
                {renderCurrentView()}
              </main>

              {/* Global Footer */}
              <Footer onNavigate={handleNavigate} />

              {/* Quick View Modal */}
              {quickViewProduct && (
                <QuickViewModal
                  product={quickViewProduct}
                  onClose={() => setQuickViewProduct(null)}
                  onNavigateToDetails={handleSelectProduct}
                  onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
                />
              )}

              {/* Royal Size Guide Modal */}
              {isSizeGuideOpen && (
                <SizeGuideModal onClose={() => setIsSizeGuideOpen(false)} />
              )}

            </div>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
