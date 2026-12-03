import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Filter, 
  X, 
  SlidersHorizontal, 
  Search, 
  RotateCcw, 
  Crown, 
  Check,
  Clock,
  History,
  Sparkles,
  Trash2
} from 'lucide-react';
import { Product, Department } from '../types';
import { ProductCard } from '../components/common/ProductCard';

interface CatalogPageProps {
  products: Product[];
  department?: Department | 'wedding' | 'new-arrivals' | 'best-sellers' | 'offers' | 'search';
  title: string;
  subtitle: string;
  onSelectProduct: (productId: string) => void;
  onQuickView: (product: Product) => void;
  searchQuery?: string;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  products,
  department,
  title,
  subtitle,
  onSelectProduct,
  onQuickView,
  searchQuery = ''
}) => {
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<number>(100000);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [discountMin, setDiscountMin] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest' | 'rating'>('featured');
  const [localSearch, setLocalSearch] = useState<string>(searchQuery);

  // Search History State
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('royal_threads_recent_searches');
      return stored ? JSON.parse(stored) : [
        "Bridal Lehenga",
        "Raw Silk Sherwani",
        "Banarasi Silk Saree",
        "Jodhpuri Bandhgala"
      ];
    } catch {
      return ["Bridal Lehenga", "Raw Silk Sherwani", "Banarasi Silk Saree", "Jodhpuri Bandhgala"];
    }
  });

  // Royal Trending Searches Presets
  const trendingSearches = [
    "Bridal Lehenga",
    "Raw Silk Sherwani",
    "Banarasi Silk Saree",
    "Jodhpuri Bandhgala",
    "Anarkali Suit",
    "Kurta Pajama",
    "Velvet Nehru Jacket"
  ];

  // Save term into history (max 8 unique terms)
  const saveSearchTerm = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setSearchHistory(prev => {
      const filtered = prev.filter(item => item.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, 8);
      try {
        localStorage.setItem('royal_threads_recent_searches', JSON.stringify(updated));
      } catch (e) {
        // storage fallback
      }
      return updated;
    });
  };

  const removeSearchTerm = (termToRemove: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSearchHistory(prev => {
      const updated = prev.filter(item => item !== termToRemove);
      try {
        localStorage.setItem('royal_threads_recent_searches', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const clearSearchHistory = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSearchHistory([]);
    try {
      localStorage.removeItem('royal_threads_recent_searches');
    } catch (e) {}
  };

  const handleSelectSearchTerm = (term: string) => {
    setLocalSearch(term);
    saveSearchTerm(term);
    setIsSearchFocused(false);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (localSearch.trim()) {
        saveSearchTerm(localSearch);
      }
      setIsSearchFocused(false);
    } else if (e.key === 'Escape') {
      setIsSearchFocused(false);
    }
  };

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Department categories mapping
  const categoryOptions = useMemo(() => {
    if (department === 'boys') {
      return ["All", "Sherwani", "Kurta Pajama", "Indo-Western", "Wedding Suits", "Nehru Jackets", "Festive Wear"];
    }
    if (department === 'girls') {
      return ["All", "Lehenga Choli", "Anarkali Suits", "Sharara Sets", "Wedding Gowns", "Ethnic Dresses", "Festive Wear"];
    }
    if (department === 'men') {
      return ["All", "Designer Sherwani", "Wedding Suits", "Indo-Western", "Kurta Sets", "Nehru Jackets", "Festive Wear"];
    }
    if (department === 'women') {
      return ["All", "Bridal Lehengas", "Designer Sarees", "Anarkali Suits", "Wedding Gowns", "Sharara Sets", "Party Wear"];
    }
    const cats = Array.from(new Set(products.map(p => p.category)));
    return ["All", ...cats];
  }, [department, products]);

  // Extract all unique sizes and colors across the catalog
  const allSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach(p => p.sizes.forEach(s => set.add(s)));
    return Array.from(set);
  }, [products]);

  const allColors = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach(p => {
      p.colors.forEach(c => {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      });
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      // Department match
      if (department === 'men' && p.department !== 'men') return false;
      if (department === 'women' && p.department !== 'women') return false;
      if (department === 'boys' && p.department !== 'boys') return false;
      if (department === 'girls' && p.department !== 'girls') return false;
      if (department === 'wedding' && !p.isWeddingSpecial) return false;
      if (department === 'new-arrivals' && !p.isNewArrival) return false;
      if (department === 'best-sellers' && !p.isBestSeller) return false;
      if (department === 'offers' && (!p.discount || p.discount <= 0)) return false;

      // Category match
      if (selectedCategory !== 'all' && p.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }

      // Search Query
      if (localSearch.trim()) {
        const query = localSearch.toLowerCase();
        const matchesName = p.productName.toLowerCase().includes(query);
        const matchesDesc = p.description.toLowerCase().includes(query);
        const matchesCategory = p.category.toLowerCase().includes(query);
        const matchesFabric = p.fabric.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc && !matchesCategory && !matchesFabric) {
          return false;
        }
      }

      // Price limit
      if (p.price > priceRange) return false;

      // In stock
      if (inStockOnly && p.stock <= 0) return false;

      // Discount
      if (discountMin > 0 && p.discount < discountMin) return false;

      // Sizes match
      if (selectedSizes.length > 0) {
        const hasSize = selectedSizes.some(s => p.sizes.includes(s));
        if (!hasSize) return false;
      }

      // Colors match
      if (selectedColors.length > 0) {
        const hasColor = selectedColors.some(c => p.colors.some(col => col.name === c));
        if (!hasColor) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [
    products, 
    department, 
    selectedCategory, 
    localSearch, 
    priceRange, 
    inStockOnly, 
    discountMin, 
    selectedSizes, 
    selectedColors, 
    sortBy
  ]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedSizes([]);
    setSelectedColors([]);
    setPriceRange(100000);
    setInStockOnly(false);
    setDiscountMin(0);
    setSortBy('featured');
    setLocalSearch('');
  };

  const hasActiveFilters = selectedCategory !== 'all' || 
    selectedSizes.length > 0 || 
    selectedColors.length > 0 || 
    priceRange < 100000 || 
    inStockOnly || 
    discountMin > 0 || 
    localSearch !== '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-[#5E0619] via-[#8B112B] to-[#38030E] text-[#FFF9F0] border border-[#D4AF70]/40 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF70] text-[#171414] font-bold text-[10px] uppercase tracking-wider mb-3">
            <Crown className="w-3.5 h-3.5" />
            <span>Royal Threads Haute Couture</span>
          </div>
          <h1 className="font-royal text-3xl sm:text-4xl lg:text-5xl font-black text-white">
            {title}
          </h1>
          <p className="mt-3 text-sm text-[#EDE1D0] leading-relaxed">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Category Horizontal Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categoryOptions.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat === 'All' ? 'all' : cat)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition whitespace-nowrap ${
              (cat === 'All' && selectedCategory === 'all') || selectedCategory.toLowerCase() === cat.toLowerCase()
                ? 'bg-[#8B112B] text-[#FFF9F0] shadow-md border border-[#D4AF70]/50'
                : 'bg-white/80 dark:bg-[#160C10] border border-[#D4AF70]/30 text-[#171414] dark:text-[#EDE1D0] hover:bg-[#EDE1D0]/60 dark:hover:bg-[#241018]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white/70 dark:bg-[#140A0E]/90 border border-[#D4AF70]/30 shadow-sm transition-colors">
        
        {/* Search Input with History Dropdown */}
        <div ref={searchContainerRef} className="relative flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={localSearch}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search sherwanis, lehengas, silk sarees, kurtas..."
              className="w-full pl-10 pr-9 py-2.5 text-xs rounded-xl bg-[#FFF9F0] dark:bg-[#1A0D13] border border-[#D4AF70]/40 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-[#8B112B] focus:ring-1 focus:ring-[#8B112B] transition-all shadow-xs"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => {
                  setLocalSearch('');
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-200/50 dark:hover:bg-zinc-800 transition"
                title="Clear input"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search History & Trending Dropdown */}
          {isSearchFocused && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-[#140A0E] rounded-2xl border border-[#D4AF70]/50 shadow-2xl z-50 overflow-hidden divide-y divide-[#EDE1D0]/60 dark:divide-[#251019] animate-in fade-in slide-in-from-top-1 duration-150">
              
              {/* Recent Searches Section */}
              <div className="p-3">
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-[11px] font-bold text-[#8B112B] dark:text-[#D4AF70] flex items-center gap-1.5 uppercase tracking-wider">
                    <History className="w-3.5 h-3.5" /> Recent Searches
                  </span>
                  {searchHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={clearSearchHistory}
                      className="text-[10px] text-gray-400 hover:text-red-500 font-semibold flex items-center gap-1 transition"
                    >
                      <Trash2 className="w-3 h-3" /> Clear All
                    </button>
                  )}
                </div>

                {searchHistory.length === 0 ? (
                  <p className="text-xs text-gray-400 dark:text-gray-500 py-1.5 px-1 italic">
                    No recent searches yet. Type or pick a trending search below!
                  </p>
                ) : (
                  <div className="space-y-1">
                    {searchHistory.map((term) => (
                      <div
                        key={term}
                        onClick={() => handleSelectSearchTerm(term)}
                        className="group flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-[#FFF9F0] dark:hover:bg-[#1F0D15] cursor-pointer transition text-xs text-gray-800 dark:text-gray-200"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Clock className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#8B112B] dark:group-hover:text-[#D4AF70] shrink-0 transition-colors" />
                          <span className="truncate font-medium">{term}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => removeSearchTerm(term, e)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-md transition"
                          title="Remove from history"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Royal Trending Suggestions */}
              <div className="p-3 bg-[#FFF9F0]/50 dark:bg-[#10070B]/70">
                <span className="text-[10px] font-bold text-[#B88E4B] dark:text-[#D4AF70]/80 flex items-center gap-1.5 uppercase tracking-wider mb-2 px-1">
                  <Sparkles className="w-3 h-3" /> Royal Trending Searches
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {trendingSearches.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleSelectSearchTerm(tag)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white dark:bg-[#1A0C13] border border-[#D4AF70]/40 text-gray-700 dark:text-gray-300 hover:border-[#8B112B] hover:text-[#8B112B] dark:hover:text-[#D4AF70] hover:bg-[#EDE1D0]/30 transition"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Right side controls: mobile filter trigger & Sort */}
        <div className="flex items-center gap-3 justify-between sm:justify-end">
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden px-3.5 py-2 rounded-xl bg-[#8B112B] text-[#FFF9F0] text-xs font-bold flex items-center gap-2"
          >
            <Filter className="w-3.5 h-3.5 text-[#D4AF70]" />
            <span>Filters ({selectedSizes.length + selectedColors.length + (inStockOnly ? 1 : 0)})</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium hidden sm:inline">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/40 font-semibold text-[#171414] dark:text-[#FFF9F0] focus:outline-none focus:border-[#8B112B]"
            >
              <option value="featured">Royal Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

      </div>

      {/* Main Grid: Left Filters Sidebar + Right Products */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Desktop Left Filters Sidebar */}
        <aside className="hidden lg:block space-y-6 p-6 rounded-3xl bg-white/70 dark:bg-[#140A0E]/90 border border-[#D4AF70]/30 shadow-sm h-fit">
          <div className="flex items-center justify-between pb-3 border-b border-[#EDE1D0] dark:border-[#2C141D]">
            <h3 className="font-royal text-sm font-bold text-[#8B112B] dark:text-[#D4AF70] flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#D4AF70]" /> Filter Collection
            </h3>
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="text-[11px] font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Clear All
              </button>
            )}
          </div>

          {/* Price Range */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span className="text-gray-700 dark:text-gray-300">Max Price:</span>
              <span className="text-[#8B112B] dark:text-[#D4AF70]">₹{priceRange.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="2000"
              max="100000"
              step="1000"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full accent-[#8B112B] cursor-pointer"
            />
          </div>

          {/* Sizes */}
          {allSizes.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-[#171414] dark:text-[#FFF9F0] uppercase tracking-wider mb-2.5">
                Size
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {allSizes.map(size => {
                  const isSelected = selectedSizes.includes(size);
                  return (
                    <button
                      key={size}
                      onClick={() => {
                        setSelectedSizes(prev => 
                          isSelected ? prev.filter(s => s !== size) : [...prev, size]
                        );
                      }}
                      className={`px-2.5 py-1 text-xs rounded-lg font-bold transition ${
                        isSelected 
                          ? 'bg-[#8B112B] text-[#FFF9F0]' 
                          : 'bg-[#EDE1D0]/60 dark:bg-[#1E0F15] text-gray-700 dark:text-gray-300 hover:bg-[#EDE1D0] dark:hover:bg-[#2A141D]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Colors */}
          {allColors.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-[#171414] dark:text-[#FFF9F0] uppercase tracking-wider mb-2.5">
                Color
              </h4>
              <div className="space-y-1.5">
                {allColors.slice(0, 8).map(c => {
                  const isSelected = selectedColors.includes(c.name);
                  return (
                    <button
                      key={c.name}
                      onClick={() => {
                        setSelectedColors(prev =>
                          isSelected ? prev.filter(col => col !== c.name) : [...prev, c.name]
                        );
                      }}
                      className="w-full flex items-center justify-between p-1.5 rounded-lg text-xs hover:bg-[#EDE1D0]/40 dark:hover:bg-[#1E0F15] transition"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: c.hex }}></span>
                        <span className="text-gray-700 dark:text-gray-300">{c.name}</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#8B112B] dark:text-[#D4AF70]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Availability */}
          <div className="pt-2 border-t border-[#EDE1D0] dark:border-[#2C141D]">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-800 dark:text-gray-200">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-4 h-4 accent-[#8B112B] rounded"
              />
              <span>In-Stock Only</span>
            </label>
          </div>

          {/* Minimum Discount */}
          <div>
            <h4 className="text-xs font-bold text-[#171414] dark:text-[#FFF9F0] uppercase tracking-wider mb-2">
              Discount
            </h4>
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              {[0, 15, 20].map(disc => (
                <button
                  key={disc}
                  onClick={() => setDiscountMin(disc)}
                  className={`py-1 rounded-lg font-bold border transition ${
                    discountMin === disc
                      ? 'bg-[#8B112B] text-[#FFF9F0] border-[#8B112B]'
                      : 'border-[#EDE1D0] dark:border-[#2C141D] bg-white dark:bg-[#160C10] text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {disc === 0 ? 'All' : `${disc}%+`}
                </button>
              ))}
            </div>
          </div>

        </aside>

        {/* Right Products Grid */}
        <div className="lg:col-span-3">
          
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-4 px-1">
            <span>Showing <strong>{filteredProducts.length}</strong> royal couture creations</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="p-16 text-center rounded-3xl bg-white/70 dark:bg-[#140A0E] border border-[#D4AF70]/30 shadow-sm space-y-4">
              <Crown className="w-12 h-12 text-[#D4AF70] mx-auto" />
              <h3 className="font-royal text-xl font-bold text-[#171414] dark:text-[#FFF9F0]">No Designs Match Your Criteria</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                Try widening your price range, clearing selected size or color filters, or searching for other bridal and ethnic couture terms.
              </p>
              <button
                onClick={resetFilters}
                className="px-6 py-2.5 rounded-xl foam-button-primary text-xs font-bold uppercase tracking-wider"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8">
              {filteredProducts.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={onSelectProduct}
                  onQuickView={onQuickView}
                />
              ))}
            </div>
          )}

        </div>

      </div>

      {/* Mobile Drawer Filter Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm lg:hidden flex justify-end">
          <div className="w-full max-w-xs bg-[#FFF9F0] dark:bg-[#160C10] h-full p-6 space-y-6 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EDE1D0] dark:border-[#2C141D] pb-4">
              <h3 className="font-royal font-bold text-base text-[#8B112B] dark:text-[#D4AF70]">Filters</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="p-1">
                <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
            </div>

            {/* Price */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span className="text-gray-700 dark:text-gray-300">Max Price:</span>
                <span className="text-[#8B112B] dark:text-[#D4AF70]">₹{priceRange.toLocaleString('en-IN')}</span>
              </div>
              <input
                type="range"
                min="2000"
                max="100000"
                step="1000"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-[#8B112B]"
              />
            </div>

            {/* In stock */}
            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-800 dark:text-gray-200">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#8B112B]"
                />
                <span>In-Stock Only</span>
              </label>
            </div>

            <div className="pt-4 flex gap-2">
              <button
                onClick={resetFilters}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-300"
              >
                Reset
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 py-2.5 rounded-xl foam-button-primary text-xs font-bold"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
