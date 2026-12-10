import React, { createContext, useContext, useEffect, useState } from 'react';
import { CartItem, Product } from '../types';
import { useAuth } from './AuthContext';
import { useStore } from './StoreContext';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, size: string, color: string, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  updateSize: (cartItemId: string, newSize: string) => void;
  updateColor: (cartItemId: string, newColor: string) => void;
  clearCart: () => void;
  totalItemsCount: number;
  subtotal: number;
  discount: number;
  taxAmount: number;
  couponCode: string;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  deliveryCharge: number;
  finalTotal: number;
  freeShippingThreshold: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const { settings } = useStore();
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('royal_threads_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [couponCode, setCouponCode] = useState<string>('');
  const [couponDiscountPercent, setCouponDiscountPercent] = useState<number>(0);

  // Sync to localStorage & Firestore carts collection
  useEffect(() => {
    localStorage.setItem('royal_threads_cart', JSON.stringify(items));
    if (currentUser) {
      const cartDocRef = doc(db, 'carts', currentUser.uid);
      setDoc(
        cartDocRef,
        {
          userId: currentUser.uid,
          items,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      ).catch((err) => console.warn('Cart sync note:', err));
    }
  }, [items, currentUser]);

  // Merge remote cart from Firestore when user logs in
  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    const loadRemoteCart = async () => {
      try {
        const cartDocRef = doc(db, 'carts', currentUser.uid);
        const snap = await getDoc(cartDocRef);
        if (!active || !snap.exists()) return;
        const remoteItems = (snap.data().items || []) as CartItem[];
        if (remoteItems.length === 0) return;

        setItems((prevLocal) => {
          if (prevLocal.length === 0) return remoteItems;
          const merged = [...prevLocal];
          for (const rItem of remoteItems) {
            const idx = merged.findIndex((i) => i.id === rItem.id);
            if (idx === -1) {
              merged.push(rItem);
            }
          }
          return merged;
        });
      } catch (e) {
        console.warn('Could not restore remote cart:', e);
      }
    };
    loadRemoteCart();
    return () => {
      active = false;
    };
  }, [currentUser]);

  const addToCart = (product: Product, size: string, color: string, quantity = 1) => {
    setItems((prevItems) => {
      const cartItemId = `${product.id}_${size}_${color}`;
      const existingIndex = prevItems.findIndex((i) => i.id === cartItemId);

      if (existingIndex > -1) {
        const updated = [...prevItems];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: Math.min(newQty, product.stock || 10),
        };
        return updated;
      } else {
        const newItem: CartItem = {
          id: cartItemId,
          productId: product.id,
          productName: product.productName,
          image: product.images[0] || '',
          price: product.price,
          originalPrice: product.originalPrice,
          size,
          color,
          quantity: Math.min(quantity, product.stock || 10),
          department: product.department,
          category: product.category,
          fulfillmentType: product.fulfillmentType || 'own_inventory',
        };
        return [...prevItems, newItem];
      }
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setItems((prev) => prev.map((item) => (item.id === cartItemId ? { ...item, quantity } : item)));
  };

  const updateSize = (cartItemId: string, newSize: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === cartItemId) {
          const newId = `${item.productId}_${newSize}_${item.color}`;
          return { ...item, id: newId, size: newSize };
        }
        return item;
      })
    );
  };

  const updateColor = (cartItemId: string, newColor: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === cartItemId) {
          const newId = `${item.productId}_${item.size}_${newColor}`;
          return { ...item, id: newId, color: newColor };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setItems([]);
    setCouponCode('');
    setCouponDiscountPercent(0);
    localStorage.removeItem('royal_threads_cart');
    if (currentUser) {
      setDoc(
        doc(db, 'carts', currentUser.uid),
        { userId: currentUser.uid, items: [], updatedAt: new Date().toISOString() },
        { merge: true }
      ).catch((err) => console.warn('Cart clear sync note:', err));
    }
  };

  const applyCoupon = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (clean === 'ROYAL10') {
      setCouponCode('ROYAL10');
      setCouponDiscountPercent(10);
      return { success: true, message: '10% Royal Welcome Discount applied!' };
    } else if (clean === 'WEDDING20') {
      setCouponCode('WEDDING20');
      setCouponDiscountPercent(20);
      return { success: true, message: '20% Wedding Season Grand Celebration discount applied!' };
    } else {
      return { success: false, message: 'Invalid coupon code. Try ROYAL10 or WEDDING20' };
    }
  };

  const removeCoupon = () => {
    setCouponCode('');
    setCouponDiscountPercent(0);
  };

  const freeShippingThreshold = settings.freeShippingThreshold ?? 5000;
  const standardDeliveryCharge = settings.standardDeliveryCharge ?? 250;

  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = Math.round((subtotal * couponDiscountPercent) / 100);
  const discountedSubtotal = Math.max(0, subtotal - discount);

  let taxAmount = 0;
  if (settings.gstEnabled && settings.gstPercent > 0) {
    if (settings.taxInclusive) {
      taxAmount = Math.round(discountedSubtotal - discountedSubtotal / (1 + settings.gstPercent / 100));
    } else {
      taxAmount = Math.round((discountedSubtotal * settings.gstPercent) / 100);
    }
  }

  const deliveryCharge = subtotal === 0 || subtotal >= freeShippingThreshold ? 0 : standardDeliveryCharge;
  const finalTotal = settings.taxInclusive
    ? Math.max(0, discountedSubtotal + deliveryCharge)
    : Math.max(0, discountedSubtotal + taxAmount + deliveryCharge);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        updateSize,
        updateColor,
        clearCart,
        totalItemsCount,
        subtotal,
        discount,
        taxAmount,
        couponCode,
        applyCoupon,
        removeCoupon,
        deliveryCharge,
        finalTotal,
        freeShippingThreshold,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
