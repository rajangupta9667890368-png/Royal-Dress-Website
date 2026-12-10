import React from 'react';
import { Heart, Trash2, ShoppingBag, ArrowRight, Crown } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { Product } from '../types';
import { SafeImage } from '../components/common/SafeImage';
import { resolveProductImage, resolveDepartmentFallbackImage } from '../utils/royalMedia';

interface WishlistPageProps {
  products: Product[];
  onNavigate: (path: string) => void;
  onSelectProduct: (productId: string) => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ products, onNavigate, onSelectProduct }) => {
  const { wishlist, removeFromWishlistById } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToBag = (productId: string) => {
    const fullProduct = products.find(p => p.id === productId);
    if (fullProduct) {
      addToCart(fullProduct, fullProduct.sizes[0] || 'Standard', fullProduct.colors[0]?.name || 'Standard', 1);
      removeFromWishlistById(productId);
    }
  };

  if (wishlist.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-[#EDE1D0] dark:bg-[#220F16] border-2 border-[#D4AF70] flex items-center justify-center mx-auto shadow-inner">
          <Heart className="w-9 h-9 text-[#8B112B] dark:text-[#E84A6A]" />
        </div>
        <h2 className="font-royal text-2xl sm:text-3xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">
          Your Royal Wishlist is Empty
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
          Save your favourite bridal lehengas, silk sarees, and royal sherwanis for your celebratory ceremonies.
        </p>
        <div>
          <button
            onClick={() => onNavigate('/wedding')}
            className="px-8 py-3.5 rounded-2xl foam-button-primary text-xs font-bold uppercase tracking-wider shadow-lg inline-flex items-center gap-2"
          >
            <Crown className="w-4 h-4 text-[#D4AF70]" />
            <span>Browse Wedding Couture</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="flex items-center justify-between pb-4 border-b border-[#D4AF70]/30">
        <div>
          <h1 className="font-royal text-2xl sm:text-4xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">
            Your Saved Wishlist ({wishlist.length})
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Curated pieces reserved for your celebrations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {wishlist.map(item => (
          <div
            key={item.id}
            className="rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-md overflow-hidden flex flex-col justify-between foam-card group"
          >
            <div 
              onClick={() => onSelectProduct(item.productId)}
              className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFE7DA] dark:bg-[#1B1014] cursor-pointer"
            >
              <SafeImage
                src={resolveProductImage({ images: [item.image], department: item.department, category: item.category })}
                fallbackSrc={resolveDepartmentFallbackImage(item.department)}
                alt={item.productName}
                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
              <button
                onClick={(e) => { e.stopPropagation(); removeFromWishlistById(item.productId); }}
                className="absolute top-3 right-3 p-2 rounded-full bg-white/80 dark:bg-black/70 hover:bg-white dark:hover:bg-black text-gray-700 dark:text-gray-200 shadow-md transition"
                title="Remove from wishlist"
              >
                <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
              </button>
            </div>

            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <span className="text-[10px] font-bold text-[#8B112B] dark:text-[#E84A6A] uppercase tracking-wider">
                  {item.department}'s • {item.category}
                </span>
                <h3
                  onClick={() => onSelectProduct(item.productId)}
                  className="font-serif-luxury text-base font-bold text-[#171414] dark:text-gray-100 hover:text-[#8B112B] dark:hover:text-[#E84A6A] cursor-pointer line-clamp-1"
                >
                  {item.productName}
                </h3>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-base font-extrabold text-[#8B112B] dark:text-[#E84A6A]">
                    ₹{item.price.toLocaleString('en-IN')}
                  </span>
                  {item.originalPrice > item.price && (
                    <span className="text-xs text-gray-400 line-through">
                      ₹{item.originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => handleMoveToBag(item.productId)}
                className="w-full py-2.5 px-3 rounded-xl foam-button-primary text-xs font-bold flex items-center justify-center gap-1.5 shadow-md"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#D4AF70]" />
                <span>Move to Bag</span>
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
