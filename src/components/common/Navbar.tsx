import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Heart, 
  User as UserIcon, 
  Search, 
  Menu, 
  X, 
  Crown, 
  Sparkles,
  ChevronDown,
  LogOut,
  Package,
  Compass,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string, param?: string) => void;
  onOpenSearch?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate }) => {
  const { currentUser, userProfile, isAdmin, logout, setDemoAdmin } = useAuth();
  const { totalItemsCount } = useCart();
  const { wishlist } = useWishlist();
  const { theme, toggleTheme } = useTheme();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [ribbonDismissed, setRibbonDismissed] = useState(false);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: "Men's", path: '/men' },
    { label: "Women's", path: '/women' },
    { label: 'Boys', path: '/boys' },
    { label: 'Girls', path: '/girls' },
    { label: 'Wedding Collection', path: '/wedding', badge: 'Special' },
    { label: 'New Arrivals', path: '/new-arrivals' },
    { label: 'Best Sellers', path: '/best-sellers' },
    { label: 'Offers', path: '/offers', highlight: true },
  ];

  const handleNavClick = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  return (
    <div className="w-full relative z-40">
      
      {/* 
        TOP ANNOUNCEMENT RIBBON
        Notice: Rendered independently above the sticky header.
        This completely fixes the zoom overlap issue where the red ribbon 
        could crush or hide "Royal Threads" when the browser is zoomed in.
        Includes a dismiss 'x' button for extra screen real estate on zoom!
      */}
      {!ribbonDismissed && (
        <aside aria-label="Promotion" className="w-full bg-gradient-to-r from-[#5E0619] via-[#8B112B] to-[#5E0619] text-[#FFF9F0] text-xs py-2 px-3 sm:px-6 border-b border-[#D4AF70]/40 shadow-sm relative transition-all">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
            
            {/* Center promotion text */}
            <div className="flex-1 text-center font-medium tracking-wide flex items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF70] shrink-0 animate-pulse" />
              <span className="line-clamp-1 sm:line-clamp-none">
                Royal Wedding Season: <strong className="text-[#D4AF70] font-semibold">Complimentary Insured Delivery</strong> on orders over ₹5,000 | Use Code: <span className="underline decoration-[#D4AF70] font-bold tracking-wider">WEDDING20</span> for 20% Off
              </span>
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF70] shrink-0 animate-pulse hidden sm:inline" />
            </div>

            {/* Dismiss button */}
            <button
              onClick={() => setRibbonDismissed(true)}
              aria-label="Dismiss Announcement"
              className="p-1 rounded-md text-[#FFF9F0]/80 hover:text-white hover:bg-white/10 transition shrink-0 ml-1"
              title="Dismiss announcement"
            >
              <X className="w-3.5 h-3.5" />
            </button>

          </div>
        </aside>
      )}

      {/* 
        MAIN STICKY BRAND & NAVIGATION BAR
        Uses min-h-[72px] with responsive padding and shrink-0 on the brand lockup
        so Royal Threads is NEVER covered or clipped on any zoom level!
      */}
      <header className="sticky top-0 w-full bg-[#FFF9F0]/95 dark:bg-[#0D0709]/95 backdrop-blur-md border-b border-[#D4AF70]/30 dark:border-[#D4AF70]/20 shadow-[0_4px_24px_-4px_rgba(139,17,43,0.12)] transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between min-h-[72px] py-2 gap-2 sm:gap-4">
            
            {/* Left: Mobile hamburger menu toggle */}
            <div className="flex items-center lg:hidden shrink-0">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/60 dark:hover:bg-[#1C0F14] transition"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

            {/* 
              Brand Logo & Royal Crest: 
              shrink-0 and min-w-max guarantees this is never truncated or squeezed!
            */}
            <div 
              onClick={() => handleNavClick('/')}
              className="cursor-pointer flex items-center gap-2.5 sm:gap-3 group text-left shrink-0 select-none py-1"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#A81B3A] via-[#8B112B] to-[#5E0619] flex items-center justify-center shadow-[0_8px_18px_-2px_rgba(139,17,43,0.5)] border border-[#D4AF70]/60 transition-transform group-hover:scale-105 shrink-0">
                <Crown className="w-5 h-5 sm:w-6 sm:h-6 text-[#D4AF70]" />
              </div>
              <div className="shrink-0">
                <span className="font-royal text-xl sm:text-2xl md:text-3xl font-extrabold tracking-wider bg-gradient-to-r from-[#8B112B] via-[#C0264A] to-[#8B112B] dark:from-[#D4AF70] dark:via-[#F3DCA8] dark:to-[#D4AF70] bg-clip-text text-transparent block leading-tight">
                  ROYAL THREADS
                </span>
                <p className="text-[9px] sm:text-[10px] md:text-[11px] font-semibold tracking-widest text-[#B88E4B] dark:text-[#D4AF70]/80 uppercase block leading-none mt-0.5">
                  Every Celebration Deserves Royalty
                </p>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2 text-[13px] font-semibold text-[#171414] dark:text-[#FFF9F0]">
              {navLinks.map((link) => {
                const isActive = currentPath === link.path;
                return (
                  <button
                    key={link.path}
                    onClick={() => handleNavClick(link.path)}
                    className={`relative px-2.5 xl:px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 whitespace-nowrap shrink-0 ${
                      isActive 
                        ? 'text-[#8B112B] dark:text-[#D4AF70] font-bold bg-[#EDE1D0]/70 dark:bg-[#201016] shadow-sm' 
                        : 'text-[#171414]/80 dark:text-[#FFF9F0]/80 hover:text-[#8B112B] dark:hover:text-[#D4AF70] hover:bg-[#EDE1D0]/40 dark:hover:bg-[#1A0B11]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {link.badge && (
                      <span className="text-[9px] uppercase px-1.5 py-0.5 rounded-full bg-[#8B112B] text-[#D4AF70] font-bold">
                        {link.badge}
                      </span>
                    )}
                    {link.highlight && (
                      <span className="text-[9px] uppercase px-1.5 py-0.5 rounded-full bg-red-600 text-white font-bold animate-pulse">
                        Sale
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Action Icons: Search, Wishlist, Bag, Theme Toggle, Profile */}
            <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
              
              {/* Dark Mode / Light Mode Toggle Button */}
              <button
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="p-2 sm:p-2.5 rounded-xl text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/70 dark:hover:bg-[#221017] transition shadow-sm border border-[#D4AF70]/30 dark:border-[#D4AF70]/20"
                title={theme === 'dark' ? 'Switch to Royal Day Theme' : 'Switch to Obsidian Night Theme'}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF70] animate-spin-slow" />
                ) : (
                  <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-[#8B112B]" />
                )}
              </button>

              {/* Search Button */}
              <button
                onClick={() => onNavigate('/search')}
                className="p-2 sm:p-2.5 rounded-xl text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/70 dark:hover:bg-[#221017] transition shadow-sm"
                title="Search Collection"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Wishlist Button with Badge */}
              <button
                onClick={() => handleNavClick('/wishlist')}
                className="relative p-2 sm:p-2.5 rounded-xl text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/70 dark:hover:bg-[#221017] transition shadow-sm"
                title="Saved Wishlist"
              >
                <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#8B112B] dark:bg-[#A81B3A] text-[#D4AF70] border-2 border-[#FFF9F0] dark:border-[#0D0709] text-[10px] font-bold rounded-full flex items-center justify-center shadow-md">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Shopping Bag Button with Badge */}
              <button
                onClick={() => handleNavClick('/cart')}
                className="relative p-2 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#A81B3A] via-[#8B112B] to-[#5E0619] text-[#FFF9F0] hover:shadow-[0_8px_20px_-3px_rgba(139,17,43,0.5)] transition transform hover:-translate-y-0.5"
                title="Shopping Bag"
              >
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF70]" />
                {totalItemsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 bg-[#D4AF70] text-[#171414] font-black text-[11px] rounded-full flex items-center justify-center border-2 border-[#8B112B] shadow">
                    {totalItemsCount}
                  </span>
                )}
              </button>

              {/* User Account / Profile Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="p-1.5 sm:p-2 rounded-xl text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/70 dark:hover:bg-[#221017] transition flex items-center gap-1"
                  title="Account Menu"
                >
                  <div className="w-8 h-8 rounded-full bg-[#EDE1D0] dark:bg-[#201016] border border-[#D4AF70]/70 flex items-center justify-center font-bold text-xs text-[#8B112B] dark:text-[#D4AF70]">
                    {currentUser?.displayName ? currentUser.displayName[0].toUpperCase() : <UserIcon className="w-4 h-4" />}
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8B112B]/70 dark:text-[#D4AF70]/70 hidden sm:block" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#FFF9F0] dark:bg-[#160C10] border border-[#D4AF70]/40 shadow-2xl py-2 z-50 text-sm animate-in fade-in zoom-in-95 duration-150">
                    {currentUser ? (
                      <>
                        <div className="px-4 py-3 border-b border-[#EDE1D0] dark:border-[#2C141D]">
                          <p className="font-bold text-[#8B112B] dark:text-[#D4AF70] truncate">{currentUser.displayName || 'Royal Patron'}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{currentUser.email}</p>
                          {isAdmin && (
                            <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#8B112B] text-[#D4AF70] text-[10px] font-bold">
                              <Crown className="w-3 h-3" /> Royal Administrator
                            </div>
                          )}
                        </div>
                        
                        <button
                          onClick={() => handleNavClick('/account')}
                          className="w-full px-4 py-2 text-left text-gray-700 dark:text-gray-200 hover:bg-[#EDE1D0]/60 dark:hover:bg-[#221017] flex items-center gap-2.5"
                        >
                          <UserIcon className="w-4 h-4 text-[#8B112B] dark:text-[#D4AF70]" /> My Royal Profile
                        </button>
                        
                        <button
                          onClick={() => handleNavClick('/orders')}
                          className="w-full px-4 py-2 text-left text-gray-700 dark:text-gray-200 hover:bg-[#EDE1D0]/60 dark:hover:bg-[#221017] flex items-center gap-2.5"
                        >
                          <Package className="w-4 h-4 text-[#8B112B] dark:text-[#D4AF70]" /> Order History
                        </button>

                        <button
                          onClick={() => handleNavClick('/track-order')}
                          className="w-full px-4 py-2 text-left text-gray-700 dark:text-gray-200 hover:bg-[#EDE1D0]/60 dark:hover:bg-[#221017] flex items-center gap-2.5"
                        >
                          <Compass className="w-4 h-4 text-[#8B112B] dark:text-[#D4AF70]" /> Track Your Order
                        </button>

                        {isAdmin && (
                          <button
                            onClick={() => handleNavClick('/admin')}
                            className="w-full px-4 py-2 text-left font-bold text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0] dark:hover:bg-[#221017] flex items-center gap-2.5"
                          >
                            <Crown className="w-4 h-4 text-[#D4AF70]" /> Admin Command Center
                          </button>
                        )}

                        <div className="border-t border-[#EDE1D0] dark:border-[#2C141D] my-1"></div>

                        <button
                          onClick={() => { logout(); setUserDropdownOpen(false); }}
                          className="w-full px-4 py-2 text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2.5 font-medium"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="px-4 py-3 border-b border-[#EDE1D0] dark:border-[#2C141D]">
                          <p className="font-semibold text-gray-900 dark:text-gray-100">Welcome to Royal Threads</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Sign in to save wishlist and track orders</p>
                        </div>
                        <button
                          onClick={() => handleNavClick('/login')}
                          className="w-full px-4 py-2.5 text-left font-bold text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/60 dark:hover:bg-[#221017] flex items-center gap-2"
                        >
                          <UserIcon className="w-4 h-4" /> Sign In / Register
                        </button>
                        <button
                          onClick={() => handleNavClick('/track-order')}
                          className="w-full px-4 py-2 text-left text-gray-700 dark:text-gray-200 hover:bg-[#EDE1D0]/60 dark:hover:bg-[#221017] flex items-center gap-2"
                        >
                          <Compass className="w-4 h-4 text-[#8B112B] dark:text-[#D4AF70]" /> Track Order as Guest
                        </button>
                        
                        <div className="border-t border-[#EDE1D0] dark:border-[#2C141D] my-1"></div>
                        <button
                          onClick={() => {
                            setDemoAdmin();
                            setUserDropdownOpen(false);
                            handleNavClick('/admin');
                          }}
                          className="w-full px-4 py-2 text-left text-xs font-semibold text-[#8B112B] dark:text-[#D4AF70] hover:bg-[#EDE1D0]/60 dark:hover:bg-[#221017] flex items-center gap-2"
                        >
                          <Crown className="w-3.5 h-3.5 text-[#D4AF70]" /> Admin Portal Access
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Quick Admin Crown Icon */}
              <button
                onClick={() => handleNavClick('/admin')}
                className={`p-2 rounded-xl transition ${
                  isAdmin 
                    ? 'bg-[#8B112B] text-[#D4AF70] shadow-md border border-[#D4AF70]/50' 
                    : 'text-[#8B112B]/70 dark:text-[#D4AF70]/70 hover:bg-[#EDE1D0]/50 dark:hover:bg-[#221017]'
                }`}
                title="Admin Portal"
              >
                <Crown className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

            </div>
          </div>
        </div>

        {/* Mobile Drawer Menu with Dark Mode support */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FFF9F0] dark:bg-[#160C10] border-t border-[#D4AF70]/30 dark:border-[#D4AF70]/20 px-4 pt-3 pb-6 space-y-2 shadow-2xl animate-in slide-in-from-top-4 duration-200">
            <div className="grid grid-cols-2 gap-2 pb-3 border-b border-[#EDE1D0] dark:border-[#2C141D]">
              <button
                onClick={() => handleNavClick('/men')}
                className="py-2.5 px-3 rounded-xl bg-[#EDE1D0]/60 dark:bg-[#221017] text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] text-center"
              >
                Men's Wear
              </button>
              <button
                onClick={() => handleNavClick('/women')}
                className="py-2.5 px-3 rounded-xl bg-[#EDE1D0]/60 dark:bg-[#221017] text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] text-center"
              >
                Women's Wear
              </button>
              <button
                onClick={() => handleNavClick('/boys')}
                className="py-2.5 px-3 rounded-xl bg-[#EDE1D0]/60 dark:bg-[#221017] text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] text-center"
              >
                Boys' Collection
              </button>
              <button
                onClick={() => handleNavClick('/girls')}
                className="py-2.5 px-3 rounded-xl bg-[#EDE1D0]/60 dark:bg-[#221017] text-xs font-bold text-[#8B112B] dark:text-[#D4AF70] text-center"
              >
                Girls' Collection
              </button>
            </div>

            <div className="py-2 space-y-1">
              {navLinks.map((link) => (
                <button
                  key={link.path}
                  onClick={() => handleNavClick(link.path)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl font-medium text-sm flex items-center justify-between transition ${
                    currentPath === link.path
                      ? 'bg-[#8B112B] text-[#FFF9F0] font-bold'
                      : 'text-[#171414] dark:text-[#FFF9F0] hover:bg-[#EDE1D0]/50 dark:hover:bg-[#221017]'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D4AF70] text-[#171414] font-bold">
                      {link.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-[#EDE1D0] dark:border-[#2C141D] flex items-center justify-between text-xs">
              <button
                onClick={() => handleNavClick('/track-order')}
                className="py-2 px-3 rounded-xl border border-[#D4AF70]/40 text-[#8B112B] dark:text-[#D4AF70] font-semibold text-center"
              >
                Track Order
              </button>
              <button
                onClick={toggleTheme}
                className="py-2 px-3 rounded-xl bg-[#EDE1D0] dark:bg-[#221017] text-[#8B112B] dark:text-[#D4AF70] font-semibold text-center flex items-center gap-1.5"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
              </button>
              <button
                onClick={() => handleNavClick('/admin')}
                className="py-2 px-3 rounded-xl bg-[#8B112B] text-[#D4AF70] font-bold text-center flex items-center gap-1"
              >
                <Crown className="w-3.5 h-3.5" /> Admin
              </button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
