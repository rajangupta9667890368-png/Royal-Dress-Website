import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  query,
  where,
  limit,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { WishlistItem, Product } from '../types';

const WISHLIST_COLLECTION = 'wishlists';

export async function fetchUserWishlist(userId: string): Promise<WishlistItem[]> {
  try {
    const q = query(collection(db, WISHLIST_COLLECTION), where('userId', '==', userId), limit(100));
    const snapshot = await getDocs(q);
    const items: WishlistItem[] = [];
    snapshot.forEach((docSnap) => {
      items.push({ id: docSnap.id, ...docSnap.data() } as WishlistItem);
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, WISHLIST_COLLECTION);
    return [];
  }
}

export async function addToWishlist(userId: string, product: Product): Promise<WishlistItem> {
  try {
    const docData = {
      userId,
      productId: product.id,
      productName: product.productName,
      image: product.images[0] || '',
      price: product.price,
      originalPrice: product.originalPrice,
      department: product.department,
      category: product.category,
      addedAt: new Date().toISOString(),
    };
    const docRef = await addDoc(collection(db, WISHLIST_COLLECTION), docData);
    return { id: docRef.id, ...docData };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, WISHLIST_COLLECTION);
    throw error;
  }
}

export async function removeFromWishlist(docId: string): Promise<void> {
  try {
    const docRef = doc(db, WISHLIST_COLLECTION, docId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${WISHLIST_COLLECTION}/${docId}`);
    throw error;
  }
}
