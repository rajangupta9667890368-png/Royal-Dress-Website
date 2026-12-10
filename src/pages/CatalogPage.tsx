import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  SlidersHorizontal,
  X,
  Search,
  RotateCcw,
  Check,
  Clock,
  History,
  Trash2,
} from 'lucide-react';
import { Product, Department } from '../types';
import { ProductCard } from '../components/common/ProductCard';

interface CatalogPageProps {
  products: Product[];
  department?: Department | 'wedding' | 'new-arrivals' | 'best-sellers' | 'offers' | 'search';
  title: string;
  subtitle: string;
  initialCategory?: string;
  initialOccasion?: string;
  onSelectProduct: (productId: string) => void;
  onQuickView: (product: Product) => void;
  searchQuery?: string;
}

const KNOWN_FABRICS = [
  'Raw Silk',
  'Mulberry Silk',
  'Chanderi Silk',
  'Banarasi',
  'Micro Velvet',
  'Georgette',
  'Tissue Organza',
  'Art Silk',
  'Poly-Wool',
  'Cotton Silk',
  'Tulle',
  'Satin Silk',
];

function extractFabricLabels(rawFabric: string): string[] {
  if (!rawFabric) return [];
  const lower = rawFabric.toLowerCase();
  const matched = KNOWN_FABRICS.filter((label) => lower.includes(label.toLowerCase()));
  if (matched.length > 0) return matched;
  return [rawFabric.split(/with|,|\//i)[0].trim()].filter(Boolean);
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  products,
  department,
  title,
  subtitle,
  initialCategory = 'all',
  initialOccasion = 'all',
  onSelectProduct,
  onQuickView,
  searchQuery = '',
}) => {
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [selectedOccasion, setSelectedOccasion] = useState<string>(initialOccasion || 'all');
  const [selectedFabric, setSelectedFabric] = useState<string>('all');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<number>(100000);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [discountMin, setDiscountMin] = useState<number>(0);
  const [sortBy, setSortBy] = useState<
    'featured' | 'newest' | 'bestsellers' | 'price-asc' | 'price-desc' | 'rating'
  >('featured');
  const [localSearch, setLocalSearch] = useState<string>(searchQuery);

  // Sync category/occasion & clear filters cleanly when changing department or navigation shortcut
  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
    setSelectedOccasion(initialOccasion || 'all');
    setSelectedFabric('all');
    setSelectedSizes([]);
    setSelectedColors([]);
    setInStockOnly(false);
    setDiscountMin(0);
    setPriceRange(100000);
  }, [department, initialCategory, initialOccasion]);

  // Escape-to-close mobile filter drawer
  useEffect(() => {
    if (!mobileFilterOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFilterOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [mobileFilterOpen]);

  // Search History State
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('royal_threads_recent_searches');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const suggestedSearches = [
    'Bridal Lehenga',
    'Sherwani',
    'Kanjivaram Saree',
    'Anarkali',
    'Kurta',
    'Nehru Jacket',
  ];

  const saveSearchTerm = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setSearchHistory((prev) => {
      const filtered = prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, 8);
      try {
        localStorage.setItem('royal_threads_recent_searches', JSON.stringify(updated));
      } catch {
        // ignore quota errors
      }
      return updated;
    });
  };

  const removeSearchTerm = (termToRemove: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSearchHistory((prev) => {
      const updated = prev.filter((item) => item !== termToRemove);
      try {
        localStorage.setItem('royal_threads_recent_searches', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const clearSearchHistory = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSearchHistory([]);
    try {
      localStorage.removeItem('royal_threads_recent_searches');
    } catch {
      // ignore
    }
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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Products scoped by active route/department before attribute facets
  const departmentProducts = useMemo(() => {
    return products.filter((p) => {
      if (department === 'men') return p.department === 'men';
      if (department === 'women') return p.department === 'women';
      if (department === 'boys') return p.department === 'boys';
      if (department === 'girls') return p.department === 'girls';
      if (department === 'wedding') return Boolean(p.isWeddingSpecial);
      if (department === 'new-arrivals') return Boolean(p.isNewArrival);
      if (department === 'best-sellers') return Boolean(p.isBestSeller);
      if (department === 'offers') return Boolean(p.discount && p.discount > 0);
      return true;
    });
  }, [products, department]);

  // Dynamic clothing categories strictly backed by products in scope
  const categoryOptions = useMemo(() => {
    const cats = Array.from(
      new Set(departmentProducts.map((p) => p.category).filter(Boolean))
    );
    return ['All', ...cats];
  }, [departmentProducts]);

  // Dynamic occasions derived from actual product occasion metadata
  const occasionOptions = useMemo(() => {
    const set = new Set<string>();
    departmentProducts.forEach((p) => {
      if (p.occasion) {
        p.occasion
          .split('/')
          .map((part) => part.trim())
          .filter(Boolean)
          .forEach((part) => set.add(part));
      }
    });
    return Array.from(set).sort();
  }, [departmentProducts]);

  // Dynamic fabrics derived from actual product fabric metadata
  const fabricOptions = useMemo(() => {
    const set = new Set<string>();
    departmentProducts.forEach((p) => {
      extractFabricLabels(p.fabric || '').forEach((label) => set.add(label));
    });
    return Array.from(set).sort();
  }, [departmentProducts]);

  // Dynamic sizes & colors strictly from scope
  const allSizes = useMemo(() => {
    const set = new Set<string>();
    departmentProducts.forEach((p) => (p.sizes || []).forEach((s) => set.add(s)));
    return Array.from(set);
  }, [departmentProducts]);

  const allColors = useMemo(() => {
    const map = new Map<string, string>();
    departmentProducts.forEach((p) => {
      (p.colors || []).forEach((c) => {
        if (c.name && !map.has(c.name)) map.set(c.name, c.hex || '#7D1128');
      });
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [departmentProducts]);

  const maxAvailablePrice = useMemo(() => {
    if (departmentProducts.length === 0) return 100000;
    const highest = Math.max(...departmentProducts.map((p) => p.price || 0));
    return Math.max(10000, Math.ceil(highest / 5000) * 5000);
  }, [departmentProducts]);

  const effectiveMaxPrice = Math.min(priceRange, maxAvailablePrice);
  const hasDiscountedProducts = useMemo(
    () => departmentProducts.some((p) => (p.discount || 0) >= 15),
    [departmentProducts]
  );

  const filteredProducts = useMemo(() => {
    return departmentProducts
      .filter((p) => {
        if (
          selectedCategory !== 'all' &&
          p.category.toLowerCase() !== selectedCategory.toLowerCase()
        ) {
          return false;
        }

        if (
          selectedOccasion !== 'all' &&
          !(p.occasion || '').toLowerCase().includes(selectedOccasion.toLowerCase())
        ) {
          return false;
        }

        if (
          selectedFabric !== 'all' &&
          !(p.fabric || '').toLowerCase().includes(selectedFabric.toLowerCase())
        ) {
          return false;
        }

        if (localSearch.trim()) {
          const query = localSearch.toLowerCase();
          const matchesName = p.productName.toLowerCase().includes(query);
          const matchesDesc = (p.description || '').toLowerCase().includes(query);
          const matchesCategory = (p.category || '').toLowerCase().includes(query);
          const matchesFabric = (p.fabric || '').toLowerCase().includes(query);
          const matchesOccasion = (p.occasion || '').toLowerCase().includes(query);
          if (!matchesName && !matchesDesc && !matchesCategory && !matchesFabric && !matchesOccasion) {
            return false;
          }
        }

        if (p.price > effectiveMaxPrice && effectiveMaxPrice < maxAvailablePrice) return false;
        if (inStockOnly && p.stock <= 0) return false;
        if (discountMin > 0 && (p.discount || 0) < discountMin) return false;

        if (selectedSizes.length > 0) {
          const hasSize = selectedSizes.some((s) => (p.sizes || []).includes(s));
          if (!hasSize) return false;
        }

        if (selectedColors.length > 0) {
          const hasColor = selectedColors.some((c) =>
            (p.colors || []).some((col) => col.name === c)
          );
          if (!hasColor) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        if (sortBy === 'newest') return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
        if (sortBy === 'bestsellers') return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [
    departmentProducts,
    selectedCategory,
    selectedOccasion,
    selectedFabric,
    localSearch,
    effectiveMaxPrice,
    maxAvailablePrice,
    inStockOnly,
    discountMin,
    selectedSizes,
    selectedColors,
    sortBy,
  ]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedOccasion('all');
    setSelectedFabric('all');
    setSelectedSizes([]);
    setSelectedColors([]);
    setPriceRange(100000);
    setInStockOnly(false);
    setDiscountMin(0);
    setSortBy('featured');
    setLocalSearch('');
  };

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedOccasion !== 'all' ? 1 : 0) +
    (selectedFabric !== 'all' ? 1 : 0) +
    selectedSizes.length +
    selectedColors.length +
    (effectiveMaxPrice < maxAvailablePrice ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (discountMin > 0 ? 1 : 0) +
    (localSearch.trim() ? 1 : 0);

  const renderFilterSections = () => (
    <div className="space-y-6">
      {/* Occasion */}
      {occasionOptions.length > 0 && (
        <div>
          <label
            htmlFor="catalog-occasion-select"
            className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider block mb-2"
          >
            Occasion
          </label>
          <select
            id="catalog-occasion-select"
            value={selectedOccasion}
            onChange={(e) => setSelectedOccasion(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg bg-[#FAF7F2] dark:bg-[#1B1014] border border-[#D6CBB8] dark:border-[#36242A] text-[#171414] dark:text-[#F6F1EA] focus:outline-none focus:border-[#7D1128]"
          >
            <option value="all">All occasions</option>
            {occasionOptions.map((occ) => (
              <option key={occ} value={occ}>
                {occ}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Fabric */}
      {fabricOptions.length > 0 && (
        <div>
          <label
            htmlFor="catalog-fabric-select"
            className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider block mb-2"
          >
            Fabric
          </label>
          <select
            id="catalog-fabric-select"
            value={selectedFabric}
            onChange={(e) => setSelectedFabric(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg bg-[#FAF7F2] dark:bg-[#1B1014] border border-[#D6CBB8] dark:border-[#36242A] text-[#171414] dark:text-[#F6F1EA] focus:outline-none focus:border-[#7D1128]"
          >
            <option value="all">All fabrics</option>
            {fabricOptions.map((fab) => (
              <option key={fab} value={fab}>
                {fab}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Max Price */}
      <div>
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <span className="text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider">
            Max Price
          </span>
          <span className="text-[#7D1128] dark:text-[#D4AF70] tabular-nums">
            ₹{effectiveMaxPrice.toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min={2000}
          max={maxAvailablePrice}
          step={1000}
          value={effectiveMaxPrice}
          onChange={(e) => setPriceRange(Number(e.target.value))}
          aria-label="Maximum garment price"
          className="w-full accent-[#7D1128] cursor-pointer"
        />
      </div>

      {/* Sizes */}
      {allSizes.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider mb-2.5">
            Size
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {allSizes.map((size) => {
              const isSelected = selectedSizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() =>
                    setSelectedSizes((prev) =>
                      isSelected ? prev.filter((s) => s !== size) : [...prev, size]
                    )
                  }
                  className={`min-h-[34px] px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#7D1128] text-white'
                      : 'bg-[#F3EDE3] dark:bg-[#1B1014] text-[#2B2423] dark:text-[#E5DDD5] hover:bg-[#E5DCCD] dark:hover:bg-[#26171C]'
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
          <h4 className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider mb-2.5">
            Color
          </h4>
          <div className="space-y-1">
            {allColors.map((c) => {
              const isSelected = selectedColors.includes(c.name);
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() =>
                    setSelectedColors((prev) =>
                      isSelected ? prev.filter((col) => col !== c.name) : [...prev, c.name]
                    )
                  }
                  className="w-full min-h-[36px] flex items-center justify-between px-2 py-1.5 rounded-lg text-xs hover:bg-[#FAF7F2] dark:hover:bg-[#1B1014] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-4 h-4 rounded-full border border-stone-300 dark:border-zinc-600 shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="text-[#2B2423] dark:text-[#E5DDD5] truncate">{c.name}</span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#7D1128] dark:text-[#D4AF70] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Availability */}
      <div className="pt-2 border-t border-[#EFE8DC] dark:border-[#24171C]">
        <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-[#171414] dark:text-[#F6F1EA] min-h-[36px]">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 accent-[#7D1128] rounded"
          />
          <span>In stock only</span>
        </label>
      </div>

      {/* Discount */}
      {hasDiscountedProducts && (
        <div>
          <h4 className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider mb-2">
            Savings
          </h4>
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            {[0, 15, 20].map((disc) => (
              <button
                key={disc}
                type="button"
                onClick={() => setDiscountMin(disc)}
                className={`min-h-[36px] rounded-md font-medium border transition-colors cursor-pointer ${
                  discountMin === disc
                    ? 'bg-[#7D1128] text-white border-[#7D1128]'
                    : 'border-[#D6CBB8] dark:border-[#36242A] bg-white dark:bg-[#150D10] text-[#2B2423] dark:text-[#E5DDD5]'
                }`}
              >
                {disc === 0 ? 'All' : `${disc}%+`}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      {/* Page Title Header */}
      <header className="pb-6 border-b border-[#E5DCCD] dark:border-[#26191D] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-royal text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#171414] dark:text-[#F6F1EA]">
            {title}
          </h1>
          <p className="text-sm text-[#574D4B] dark:text-[#B8A8A4] leading-relaxed">{subtitle}</p>
        </div>
        <p className="text-xs font-medium text-[#574D4B] dark:text-[#B8A8A4] tabular-nums shrink-0">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'garment' : 'garments'}
        </p>
      </header>

      {/* Horizontal Category Filter Strip */}
      {categoryOptions.length > 1 && (
        <div
          aria-label="Filter by garment category"
          className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none"
        >
          {categoryOptions.map((cat) => {
            const isSelected =
              (cat === 'All' && selectedCategory === 'all') ||
              selectedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat === 'All' ? 'all' : cat)}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#7D1128] text-white'
                    : 'bg-white dark:bg-[#150D10] border border-[#E5DCCD] dark:border-[#2A1C21] text-[#2B2423] dark:text-[#E5DDD5] hover:border-[#7D1128] dark:hover:border-[#D4AF70]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Search & Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Search Input + Recent Search History Dropdown */}
        <div ref={searchContainerRef} className="relative flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7B6E6B] pointer-events-none" />
            <input
              type="search"
              value={localSearch}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              aria-label="Search clothing by name, category, fabric, or occasion"
              placeholder="Search sherwanis, lehengas, sarees, kurtas..."
              className="w-full min-h-[44px] pl-10 pr-9 py-2.5 text-sm rounded-lg bg-white dark:bg-[#150D10] border border-[#D6CBB8] dark:border-[#36242A] text-[#171414] dark:text-[#F6F1EA] placeholder-[#7B6E6B] focus:outline-none focus:border-[#7D1128]"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => setLocalSearch('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#7B6E6B] hover:text-[#171414] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {isSearchFocused && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-[#150D10] rounded-xl border border-[#E5DCCD] dark:border-[#2B1B22] shadow-xl z-50 overflow-hidden divide-y divide-[#EFE8DC] dark:divide-[#24171C]">
              <div className="p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-[#7D1128] dark:text-[#D4AF70]" />
                    Recent Searches
                  </span>
                  {searchHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={clearSearchHistory}
                      className="text-xs text-[#6B5D5A] hover:text-red-600 dark:hover:text-red-400 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Clear
                    </button>
                  )}
                </div>

                {searchHistory.length === 0 ? (
                  <p className="text-xs text-[#7B6E6B] dark:text-[#8E7E7A] py-1">
                    Your recent searches will appear here.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {searchHistory.map((term) => (
                      <div
                        key={term}
                        className="group flex items-center justify-between rounded-lg hover:bg-[#FAF7F2] dark:hover:bg-[#1B1014] px-2.5 py-1.5"
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectSearchTerm(term)}
                          className="flex-1 flex items-center gap-2 text-left text-xs text-[#2B2423] dark:text-[#E5DDD5] min-w-0 cursor-pointer"
                        >
                          <Clock className="w-3.5 h-3.5 text-[#8A7D7A] shrink-0" />
                          <span className="truncate">{term}</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => removeSearchTerm(term, e)}
                          aria-label={`Remove ${term} from search history`}
                          className="p-1 text-[#8A7D7A] hover:text-red-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-3.5 bg-[#FAF7F2]/70 dark:bg-[#10090C]">
                <span className="text-[11px] font-semibold text-[#6B5D5A] dark:text-[#B8A8A4] uppercase tracking-wider block mb-2">
                  Suggested Categories
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedSearches.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleSelectSearchTerm(tag)}
                      className="px-2.5 py-1.5 rounded-md text-xs bg-white dark:bg-[#150D10] border border-[#E5DCCD] dark:border-[#2B1B22] text-[#2B2423] dark:text-[#E5DDD5] hover:border-[#7D1128] dark:hover:border-[#D4AF70] transition-colors cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Filter Trigger + Sort */}
        <div className="flex items-center gap-2.5 justify-between sm:justify-end">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden min-h-[44px] px-4 rounded-lg bg-[#7D1128] text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="tabular-nums">
              Filter & Sort{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </span>
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="catalog-sort-select" className="text-xs text-[#574D4B] dark:text-[#B8A8A4] hidden sm:inline">
              Sort:
            </label>
            <select
              id="catalog-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="min-h-[44px] px-3 py-2 text-xs sm:text-sm rounded-lg bg-white dark:bg-[#150D10] border border-[#D6CBB8] dark:border-[#36242A] font-medium text-[#171414] dark:text-[#F6F1EA] focus:outline-none focus:border-[#7D1128] cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="newest">New Arrivals</option>
              <option value="bestsellers">Best Sellers</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Selected Active Filters Bar (Easy Visibility & Clearing) */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFE8DC] dark:bg-[#1E1317] text-xs font-medium text-[#171414] dark:text-[#F6F1EA] hover:bg-[#E5DCCD] cursor-pointer"
            >
              <span>Category: {selectedCategory}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedOccasion !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedOccasion('all')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFE8DC] dark:bg-[#1E1317] text-xs font-medium text-[#171414] dark:text-[#F6F1EA] hover:bg-[#E5DCCD] cursor-pointer"
            >
              <span>Occasion: {selectedOccasion}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedFabric !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedFabric('all')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFE8DC] dark:bg-[#1E1317] text-xs font-medium text-[#171414] dark:text-[#F6F1EA] hover:bg-[#E5DCCD] cursor-pointer"
            >
              <span>Fabric: {selectedFabric}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedSizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSelectedSizes((prev) => prev.filter((item) => item !== s))}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFE8DC] dark:bg-[#1E1317] text-xs font-medium text-[#171414] dark:text-[#F6F1EA] hover:bg-[#E5DCCD] cursor-pointer"
            >
              <span>Size: {s}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          {selectedColors.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedColors((prev) => prev.filter((item) => item !== c))}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFE8DC] dark:bg-[#1E1317] text-xs font-medium text-[#171414] dark:text-[#F6F1EA] hover:bg-[#E5DCCD] cursor-pointer"
            >
              <span>Color: {c}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          {effectiveMaxPrice < maxAvailablePrice && (
            <button
              type="button"
              onClick={() => setPriceRange(100000)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFE8DC] dark:bg-[#1E1317] text-xs font-medium text-[#171414] dark:text-[#F6F1EA] hover:bg-[#E5DCCD] cursor-pointer tabular-nums"
            >
              <span>Under ₹{effectiveMaxPrice.toLocaleString('en-IN')}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {inStockOnly && (
            <button
              type="button"
              onClick={() => setInStockOnly(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFE8DC] dark:bg-[#1E1317] text-xs font-medium text-[#171414] dark:text-[#F6F1EA] hover:bg-[#E5DCCD] cursor-pointer"
            >
              <span>In stock only</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {discountMin > 0 && (
            <button
              type="button"
              onClick={() => setDiscountMin(0)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFE8DC] dark:bg-[#1E1317] text-xs font-medium text-[#171414] dark:text-[#F6F1EA] hover:bg-[#E5DCCD] cursor-pointer tabular-nums"
            >
              <span>{discountMin}%+ off</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {localSearch.trim() && (
            <button
              type="button"
              onClick={() => setLocalSearch('')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#EFE8DC] dark:bg-[#1E1317] text-xs font-medium text-[#171414] dark:text-[#F6F1EA] hover:bg-[#E5DCCD] cursor-pointer"
            >
              <span>Search: “{localSearch.trim()}”</span>
              <X className="w-3 h-3" />
            </button>
          )}

          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-[#7D1128] dark:text-[#D4AF70] hover:underline inline-flex items-center gap-1 px-2 py-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Clear all
          </button>
        </div>
      )}

      {/* Main Content: Left Filter Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
        <aside
          aria-label="Filter Sidebar"
          className="hidden lg:block lg:col-span-3 p-5 rounded-xl bg-white dark:bg-[#150D10] border border-[#E8DFD1] dark:border-[#2A1C21] h-fit sticky top-24"
        >
          <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#EFE8DC] dark:border-[#24171C]">
            <h2 className="text-sm font-semibold text-[#171414] dark:text-[#F6F1EA] flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#7D1128] dark:text-[#D4AF70]" />
              Filters
            </h2>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#7D1128] dark:text-[#D4AF70] hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
          {renderFilterSections()}
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="p-12 sm:p-16 text-center rounded-xl bg-white dark:bg-[#150D10] border border-[#E8DFD1] dark:border-[#2A1C21] space-y-4">
              <h2 className="font-royal text-2xl sm:text-3xl font-semibold text-[#171414] dark:text-[#F6F1EA]">
                No matching clothing found
              </h2>
              <p className="text-sm text-[#574D4B] dark:text-[#B8A8A4] max-w-md mx-auto">
                Adjust your price ceiling, occasion, or size filters to see available outfits in
                this collection.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] px-6 py-2.5 rounded-lg btn-royal-primary text-xs font-semibold cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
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

      {/* Mobile Bottom-Sheet Filter & Sort Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label="Filter and sort clothing"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setMobileFilterOpen(false)}
          />

          <div className="relative w-full max-h-[85vh] bg-[#FAF7F2] dark:bg-[#0C0709] rounded-t-2xl border-t border-[#E5DCCD] dark:border-[#26191D] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5DCCD] dark:border-[#26191D]">
              <h2 className="text-base font-semibold text-[#171414] dark:text-[#F6F1EA]">
                Filter & Sort
              </h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-lg text-[#171414] dark:text-[#F6F1EA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              <div>
                <label
                  htmlFor="mobile-sort-select"
                  className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] uppercase tracking-wider block mb-2"
                >
                  Sort By
                </label>
                <select
                  id="mobile-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#150D10] border border-[#D6CBB8] dark:border-[#36242A] text-[#171414] dark:text-[#F6F1EA]"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">New Arrivals</option>
                  <option value="bestsellers">Best Sellers</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>

              {renderFilterSections()}
            </div>

            <div className="p-4 border-t border-[#E5DCCD] dark:border-[#26191D] bg-white dark:bg-[#150D10] flex items-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="flex-1 min-h-[44px] rounded-lg btn-royal-outline text-xs font-semibold cursor-pointer"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 min-h-[44px] rounded-lg btn-royal-primary text-xs font-semibold cursor-pointer tabular-nums"
              >
                Show {filteredProducts.length} {filteredProducts.length === 1 ? 'Item' : 'Items'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
