import React, { createContext, useContext, useEffect, useState } from 'react';
import { WishlistItem, Product } from '../types';
import { useAuth } from './AuthContext';
import { fetchUserWishlist, addToWishlist as apiAddToWishlist, removeFromWishlist as apiRemoveFromWishlist } from '../services/wishlistService';

interface WishlistContextType {
  wishlist: WishlistItem[];
  toggleWishlist: (product: Product) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  removeFromWishlistById: (productId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    try {
      const saved = localStorage.getItem('royal_threads_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('royal_threads_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Load from Firestore if user logs in
  useEffect(() => {
    if (currentUser) {
      const loadRemote = async () => {
        try {
          const items = await fetchUserWishlist(currentUser.uid);
          if (items.length > 0) {
            setWishlist(items);
          }
        } catch (e) {
          console.warn('Could not fetch user wishlist:', e);
        }
      };
      loadRemote();
    }
  }, [currentUser]);

  const isInWishlist = (productId: string) => {
    return wishlist.some(item => item.productId === productId);
  };

  const toggleWishlist = async (product: Product) => {
    const existing = wishlist.find(item => item.productId === product.id);
    if (existing) {
      await removeFromWishlistById(product.id);
    } else {
      const newItem: WishlistItem = {
        id: `wish_${product.id}_${Date.now()}`,
        productId: product.id,
        productName: product.productName,
        image: product.images[0] || '',
        price: product.price,
        originalPrice: product.originalPrice,
        department: product.department,
        category: product.category,
        addedAt: new Date().toISOString()
      };

      setWishlist(prev => [newItem, ...prev]);

      if (currentUser) {
        try {
          const savedItem = await apiAddToWishlist(currentUser.uid, product);
          setWishlist(prev => prev.map(item => item.id === newItem.id ? savedItem : item));
        } catch (e) {
          console.warn('Firestore wishlist add notice:', e);
        }
      }
    }
  };

  const removeFromWishlistById = async (productId: string) => {
    const item = wishlist.find(i => i.productId === productId);
    setWishlist(prev => prev.filter(i => i.productId !== productId));

    if (currentUser && item && !item.id.startsWith('wish_')) {
      try {
        await apiRemoveFromWishlist(item.id);
      } catch (e) {
        console.warn('Firestore wishlist delete notice:', e);
      }
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        isInWishlist,
        removeFromWishlistById
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
