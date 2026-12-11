import React, { useState, useEffect, useRef } from 'react';
import {
  ShoppingBag,
  Heart,
  User as UserIcon,
  Search,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  LogOut,
  Package,
  Compass,
  Sun,
  Moon,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { useStore } from '../../context/StoreContext';

interface NavbarProps {
  currentPath: string;
  hasOffers?: boolean;
  onNavigate: (path: string, param?: string) => void;
}

interface SubMenuItem {
  label: string;
  path: string;
  category?: string;
}

interface NavGroup {
  id: string;
  label: string;
  path: string;
  subItems?: SubMenuItem[];
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, hasOffers = true, onNavigate }) => {
  const { currentUser, isAdmin, logout } = useAuth();
  const { totalItemsCount } = useCart();
  const { wishlist } = useWishlist();
  const { theme, toggleTheme } = useTheme();
  const { settings } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileGroup, setExpandedMobileGroup] = useState<string | null>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [ribbonDismissed, setRibbonDismissed] = useState(false);

  const headerRef = useRef<HTMLDivElement>(null);

  const navGroups: NavGroup[] = [
    {
      id: 'featured',
      label: 'New & Featured',
      path: '/new-arrivals',
      subItems: [
        { label: 'New Arrivals', path: '/new-arrivals' },
        { label: 'Best Sellers', path: '/best-sellers' },
        { label: 'Wedding Edit', path: '/wedding' },
        { label: 'Search All Clothing', path: '/search' },
      ],
    },
    {
      id: 'men',
      label: 'Men',
      path: '/men',
      subItems: [
        { label: 'All Men’s Clothing', path: '/men' },
        { label: 'Designer Sherwanis', path: '/men', category: 'Designer Sherwani' },
        { label: 'Wedding Suits & Jodhpuri', path: '/men', category: 'Wedding Suits' },
        { label: 'Indo-Western Suits', path: '/men', category: 'Indo-Western' },
        { label: 'Nehru Jackets', path: '/men', category: 'Nehru Jackets' },
        { label: 'Kurta Sets', path: '/men', category: 'Kurta Sets' },
      ],
    },
    {
      id: 'women',
      label: 'Women',
      path: '/women',
      subItems: [
        { label: 'All Women’s Clothing', path: '/women' },
        { label: 'Bridal Lehengas', path: '/women', category: 'Bridal Lehengas' },
        { label: 'Designer Sarees', path: '/women', category: 'Designer Sarees' },
        { label: 'Anarkali Suits', path: '/women', category: 'Anarkali Suits' },
        { label: 'Sharara Sets', path: '/women', category: 'Sharara Sets' },
        { label: 'Wedding Gowns', path: '/women', category: 'Wedding Gowns' },
      ],
    },
    {
      id: 'boys',
      label: 'Boys',
      path: '/boys',
      subItems: [
        { label: 'All Boys’ Clothing', path: '/boys' },
        { label: 'Boys’ Sherwanis', path: '/boys', category: 'Sherwani' },
        { label: 'Kurta Pajamas', path: '/boys', category: 'Kurta Pajama' },
        { label: 'Nehru Jacket Sets', path: '/boys', category: 'Nehru Jackets' },
        { label: 'Indo-Western Outfits', path: '/boys', category: 'Indo-Western' },
      ],
    },
    {
      id: 'girls',
      label: 'Girls',
      path: '/girls',
      subItems: [
        { label: 'All Girls’ Clothing', path: '/girls' },
        { label: 'Lehenga Cholis', path: '/girls', category: 'Lehenga Choli' },
        { label: 'Anarkali Suits', path: '/girls', category: 'Anarkali Suits' },
        { label: 'Sharara Sets', path: '/girls', category: 'Sharara Sets' },
        { label: 'Wedding Gowns', path: '/girls', category: 'Wedding Gowns' },
        { label: 'Festive Outfits', path: '/girls', category: 'Festive Wear' },
      ],
    },
    {
      id: 'wedding',
      label: 'Wedding Edit',
      path: '/wedding',
    },
    ...(hasOffers
      ? [
          {
            id: 'offers',
            label: 'Offers',
            path: '/offers',
          },
        ]
      : []),
  ];

  const handleNavClick = (path: string, category?: string) => {
    onNavigate(path, category);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setActiveDropdown(null);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setUserDropdownOpen(false);
        setActiveDropdown(null);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
        setActiveDropdown(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div ref={headerRef} className="w-full relative z-40">
      {/* 1. Announcement Strip (slim, dismissible, real store rules only) */}
      {!ribbonDismissed && (
        <aside
          aria-label="Store Announcement"
          className="w-full bg-[#7D1128] text-[#FAF7F2] text-xs py-2 px-4 border-b border-[#D4AF70]/25"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <p className="flex-1 text-center font-medium tracking-normal truncate text-[12px]">
              Complimentary delivery across India on orders above{' '}
              <span className="font-semibold tabular-nums">
                {settings.currencySymbol}
                {settings.freeShippingThreshold.toLocaleString('en-IN')}
              </span>
              {' · '}
              Code <span className="font-semibold underline underline-offset-2">ROYAL10</span> for 10% off
            </p>
            <button
              type="button"
              onClick={() => setRibbonDismissed(true)}
              aria-label="Dismiss announcement"
              className="p-1 rounded-md text-[#FAF7F2]/80 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      )}

      {/* 2. Compact Sticky Store Header */}
      <header className="sticky top-0 w-full bg-[#FAF7F2]/95 dark:bg-[#0C0709]/95 backdrop-blur-md border-b border-[#E5DCCD] dark:border-[#26191D] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Mobile Hamburger + Wordmark */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-lg text-[#171414] dark:text-[#F6F1EA] hover:bg-[#EFE8DC] dark:hover:bg-[#1B1014] transition-colors cursor-pointer"
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                <Menu className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('/')}
                className="text-left group flex items-center gap-2.5 shrink-0 cursor-pointer"
              >
                {settings.logoUrl ? (
                  <img
                    src={settings.logoUrl}
                    alt={settings.storeName}
                    decoding="async"
                    className="w-9 h-9 rounded-lg object-cover border border-[#D4AF70]/40 shrink-0"
                  />
                ) : null}
                <div>
                  <span className="font-royal text-xl sm:text-2xl font-bold tracking-[0.06em] text-[#7D1128] dark:text-[#F6F1EA] block leading-none whitespace-nowrap">
                    {settings.storeName}
                  </span>
                  <span className="hidden sm:block text-[10px] tracking-[0.14em] text-[#6B5D5A] dark:text-[#B8A8A4] uppercase mt-1 whitespace-nowrap">
                    Every celebration deserves royalty
                  </span>
                </div>
              </button>
            </div>

            {/* Desktop Top-Level Navigation with Restrained Dropdowns */}
            <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-1 xl:gap-2">
              {navGroups.map((group) => {
                const isActive = currentPath === group.path;
                const isOpen = activeDropdown === group.id;

                return (
                  <div
                    key={group.id}
                    className="relative"
                    onMouseEnter={() => group.subItems && setActiveDropdown(group.id)}
                    onMouseLeave={() => activeDropdown === group.id && setActiveDropdown(null)}
                  >
                    <button
                      type="button"
                      onClick={() => handleNavClick(group.path)}
                      aria-expanded={group.subItems ? isOpen : undefined}
                      className={`px-2.5 xl:px-3 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 flex items-center gap-1 transition-colors cursor-pointer border-b-2 ${
                        isActive
                          ? 'border-[#7D1128] dark:border-[#D4AF70] text-[#7D1128] dark:text-[#D4AF70] font-semibold'
                          : 'border-transparent text-[#2B2423] dark:text-[#E5DDD5] hover:text-[#7D1128] dark:hover:text-[#D4AF70]'
                      }`}
                    >
                      <span>{group.label}</span>
                      {group.subItems && (
                        <ChevronDown
                          className={`w-3.5 h-3.5 opacity-60 transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      )}
                    </button>

                    {group.subItems && isOpen && (
                      <div
                        role="menu"
                        aria-label={`${group.label} subcategories`}
                        className="absolute left-0 top-full pt-1 w-56 z-50"
                      >
                        <div className="bg-white dark:bg-[#150D10] border border-[#E5DCCD] dark:border-[#2B1B22] rounded-xl shadow-lg py-2">
                          {group.subItems.map((sub) => (
                            <button
                              key={`${sub.label}_${sub.category || 'all'}`}
                              type="button"
                              role="menuitem"
                              onClick={() => handleNavClick(sub.path, sub.category)}
                              className="w-full px-4 py-2 text-left text-[13px] text-[#2B2423] dark:text-[#E5DDD5] hover:bg-[#FAF7F2] dark:hover:bg-[#1E1317] hover:text-[#7D1128] dark:hover:text-[#D4AF70] transition-colors cursor-pointer flex items-center justify-between"
                            >
                              <span>{sub.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Utility Controls */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#2B2423] dark:text-[#E5DDD5] hover:bg-[#EFE8DC] dark:hover:bg-[#1B1014] transition-colors cursor-pointer"
                title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
              >
                {theme === 'dark' ? (
                  <Sun className="w-[18px] h-[18px] text-[#D4AF70]" />
                ) : (
                  <Moon className="w-[18px] h-[18px]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('/search')}
                aria-label="Search clothing catalog"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#2B2423] dark:text-[#E5DDD5] hover:bg-[#EFE8DC] dark:hover:bg-[#1B1014] transition-colors cursor-pointer"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('/wishlist')}
                aria-label={`Saved wishlist (${wishlist.length} items)`}
                className="relative min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#2B2423] dark:text-[#E5DDD5] hover:bg-[#EFE8DC] dark:hover:bg-[#1B1014] transition-colors cursor-pointer"
              >
                <Heart className="w-[18px] h-[18px]" />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-[#7D1128] text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  aria-label="Account menu"
                  aria-expanded={userDropdownOpen}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#2B2423] dark:text-[#E5DDD5] hover:bg-[#EFE8DC] dark:hover:bg-[#1B1014] transition-colors cursor-pointer"
                >
                  {currentUser?.displayName ? (
                    <span className="w-7 h-7 rounded-full bg-[#EFE8DC] dark:bg-[#26171C] border border-[#D4AF70]/50 text-[#7D1128] dark:text-[#D4AF70] font-semibold text-xs flex items-center justify-center">
                      {currentUser.displayName[0].toUpperCase()}
                    </span>
                  ) : (
                    <UserIcon className="w-[18px] h-[18px]" />
                  )}
                </button>

                {userDropdownOpen && (
                  <div
                    role="menu"
                    aria-label="User account options"
                    className="absolute right-0 mt-2 w-60 rounded-xl bg-white dark:bg-[#150D10] border border-[#E5DCCD] dark:border-[#2B1B22] shadow-xl py-2 z-50 text-sm"
                  >
                    {currentUser ? (
                      <>
                        <div className="px-4 py-2.5 border-b border-[#EFE8DC] dark:border-[#26191D]">
                          <p className="font-semibold text-[#171414] dark:text-[#F6F1EA] truncate">
                            {currentUser.displayName || 'Royal Patron'}
                          </p>
                          <p className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4] truncate">
                            {currentUser.email}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleNavClick('/account')}
                          className="w-full px-4 py-2 text-left text-[13px] text-[#2B2423] dark:text-[#E5DDD5] hover:bg-[#FAF7F2] dark:hover:bg-[#1E1317] flex items-center gap-2.5 cursor-pointer"
                        >
                          <UserIcon className="w-4 h-4 text-[#7D1128] dark:text-[#D4AF70]" /> My Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNavClick('/orders')}
                          className="w-full px-4 py-2 text-left text-[13px] text-[#2B2423] dark:text-[#E5DDD5] hover:bg-[#FAF7F2] dark:hover:bg-[#1E1317] flex items-center gap-2.5 cursor-pointer"
                        >
                          <Package className="w-4 h-4 text-[#7D1128] dark:text-[#D4AF70]" /> Order History
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNavClick('/track-order')}
                          className="w-full px-4 py-2 text-left text-[13px] text-[#2B2423] dark:text-[#E5DDD5] hover:bg-[#FAF7F2] dark:hover:bg-[#1E1317] flex items-center gap-2.5 cursor-pointer"
                        >
                          <Compass className="w-4 h-4 text-[#7D1128] dark:text-[#D4AF70]" /> Track Order
                        </button>

                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleNavClick('/admin')}
                            className="w-full px-4 py-2 text-left text-[13px] font-semibold text-[#7D1128] dark:text-[#D4AF70] hover:bg-[#FAF7F2] dark:hover:bg-[#1E1317] flex items-center gap-2.5 cursor-pointer"
                          >
                            <Shield className="w-4 h-4" /> Store Admin
                          </button>
                        )}

                        <div className="border-t border-[#EFE8DC] dark:border-[#26191D] my-1" />
                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setUserDropdownOpen(false);
                          }}
                          className="w-full px-4 py-2 text-left text-[13px] text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2.5 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="px-4 py-2.5 border-b border-[#EFE8DC] dark:border-[#26191D]">
                          <p className="font-semibold text-[#171414] dark:text-[#F6F1EA]">
                            Welcome to {settings.storeName}
                          </p>
                          <p className="text-xs text-[#6B5D5A] dark:text-[#B8A8A4]">
                            Sign in for wishlist sync & order history
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleNavClick('/login')}
                          className="w-full px-4 py-2.5 text-left text-[13px] font-semibold text-[#7D1128] dark:text-[#D4AF70] hover:bg-[#FAF7F2] dark:hover:bg-[#1E1317] flex items-center gap-2.5 cursor-pointer"
                        >
                          <UserIcon className="w-4 h-4" /> Sign In / Register
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNavClick('/track-order')}
                          className="w-full px-4 py-2 text-left text-[13px] text-[#2B2423] dark:text-[#E5DDD5] hover:bg-[#FAF7F2] dark:hover:bg-[#1E1317] flex items-center gap-2.5 cursor-pointer"
                        >
                          <Compass className="w-4 h-4 text-[#7D1128] dark:text-[#D4AF70]" /> Track Order
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleNavClick('/cart')}
                aria-label={`Shopping bag (${totalItemsCount} items)`}
                className="relative min-w-[40px] min-h-[40px] px-2.5 flex items-center justify-center gap-1.5 rounded-lg bg-[#7D1128] text-white hover:bg-[#5E0B1D] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-[17px] h-[17px]" />
                {totalItemsCount > 0 && (
                  <span className="text-xs font-semibold tabular-nums">{totalItemsCount}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="relative w-full max-w-xs bg-[#FAF7F2] dark:bg-[#0C0709] h-full flex flex-col justify-between overflow-y-auto shadow-2xl border-r border-[#E5DCCD] dark:border-[#26191D]">
            <div className="p-5 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5DCCD] dark:border-[#26191D]">
                <span className="font-royal text-xl font-bold tracking-wider text-[#7D1128] dark:text-[#F6F1EA]">
                  {settings.storeName}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#171414] dark:text-[#F6F1EA] hover:bg-[#EFE8DC] dark:hover:bg-[#1B1014] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1">
                {navGroups.map((group) => {
                  const isExpanded = expandedMobileGroup === group.id;
                  return (
                    <div
                      key={group.id}
                      className="border-b border-[#EFE8DC] dark:border-[#1E1317] last:border-none"
                    >
                      <div className="flex items-center justify-between min-h-[46px]">
                        <button
                          type="button"
                          onClick={() => handleNavClick(group.path)}
                          className={`flex-1 py-2.5 text-left text-sm font-medium cursor-pointer ${
                            currentPath === group.path
                              ? 'text-[#7D1128] dark:text-[#D4AF70] font-semibold'
                              : 'text-[#171414] dark:text-[#F6F1EA]'
                          }`}
                        >
                          {group.label}
                        </button>
                        {group.subItems && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMobileGroup(isExpanded ? null : group.id)
                            }
                            aria-label={`Expand ${group.label}`}
                            aria-expanded={isExpanded}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#6B5D5A] dark:text-[#B8A8A4] cursor-pointer"
                          >
                            <ChevronRight
                              className={`w-4 h-4 transition-transform ${
                                isExpanded ? 'rotate-90 text-[#7D1128] dark:text-[#D4AF70]' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {group.subItems && isExpanded && (
                        <div className="pb-3 pl-3 space-y-1">
                          {group.subItems.map((sub) => (
                            <button
                              key={`${sub.label}_${sub.category || 'all'}`}
                              type="button"
                              onClick={() => handleNavClick(sub.path, sub.category)}
                              className="w-full py-2 px-3 rounded-lg text-left text-xs text-[#4A413F] dark:text-[#D2C7C3] hover:bg-[#EFE8DC] dark:hover:bg-[#1B1014] cursor-pointer"
                            >
                              {sub.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-5 border-t border-[#E5DCCD] dark:border-[#26191D] space-y-3 bg-[#F3EDE3]/60 dark:bg-[#130A0E]">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleNavClick('/track-order')}
                  className="min-h-[44px] px-3 rounded-lg border border-[#D6CBB8] dark:border-[#36242A] text-xs font-medium text-[#171414] dark:text-[#F6F1EA] cursor-pointer"
                >
                  Track Order
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick(currentUser ? '/account' : '/login')}
                  className="min-h-[44px] px-3 rounded-lg bg-[#7D1128] text-white text-xs font-medium cursor-pointer"
                >
                  {currentUser ? 'Account' : 'Sign In'}
                </button>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleNavClick('/admin')}
                  className="w-full min-h-[44px] px-3 rounded-lg border border-[#7D1128] dark:border-[#D4AF70] text-xs font-semibold text-[#7D1128] dark:text-[#D4AF70] cursor-pointer"
                >
                  Store Admin
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
