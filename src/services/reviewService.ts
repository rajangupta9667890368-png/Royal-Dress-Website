import {
  collection,
  getDocs,
  addDoc,
  query,
  where,
  limit,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { ProductReview } from '../types';

const REVIEWS_COLLECTION = 'reviews';

export async function fetchProductReviews(productId: string): Promise<ProductReview[]> {
  try {
    const q = query(collection(db, REVIEWS_COLLECTION), where('productId', '==', productId), limit(50));
    const snapshot = await getDocs(q);
    const reviews: ProductReview[] = [];
    snapshot.forEach((docSnap) => {
      reviews.push({ id: docSnap.id, ...docSnap.data() } as ProductReview);
    });
    return reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, REVIEWS_COLLECTION);
    return [];
  }
}

export async function addProductReview(reviewData: Omit<ProductReview, 'id'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, REVIEWS_COLLECTION), {
      productId: reviewData.productId,
      userId: reviewData.userId,
      userName: reviewData.userName,
      rating: reviewData.rating,
      comment: reviewData.comment.trim(),
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, REVIEWS_COLLECTION);
    throw error;
  }
}
