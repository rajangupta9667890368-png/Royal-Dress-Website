import {
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  limit,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Product } from '../types';

const PRODUCTS_COLLECTION = 'products';

function sanitizeProductPayload(data: Partial<Product>): Record<string, any> {
  const allowed: Record<string, any> = {};
  const keys: (keyof Product)[] = [
    'productName',
    'description',
    'department',
    'category',
    'price',
    'originalPrice',
    'discount',
    'sizes',
    'colors',
    'images',
    'stock',
    'rating',
    'reviewsCount',
    'featured',
    'isWeddingSpecial',
    'isNewArrival',
    'isBestSeller',
    'fabric',
    'occasion',
    'workTechnique',
    'dispatchWindow',
    'careInstructions',
    'fulfillmentType',
    'supplierId',
    'vendorId',
    'status',
    'createdAt',
    'updatedAt',
  ];

  for (const key of keys) {
    if (data[key] !== undefined) {
      allowed[key] = data[key];
    }
  }
  return allowed;
}

function normalizeProduct(id: string, raw: Record<string, any>): Product {
  return {
    ...(raw as Omit<Product, 'id'>),
    id,
    fulfillmentType: raw.fulfillmentType || 'own_inventory',
    status: raw.status || 'active',
    sizes: Array.isArray(raw.sizes) ? raw.sizes : [],
    colors: Array.isArray(raw.colors) ? raw.colors : [],
    images: Array.isArray(raw.images) ? raw.images : [],
    stock: typeof raw.stock === 'number' ? raw.stock : 0,
    rating: typeof raw.rating === 'number' ? raw.rating : 4.8,
    reviewsCount: typeof raw.reviewsCount === 'number' ? raw.reviewsCount : 0,
  };
}

export async function fetchProducts(): Promise<Product[]> {
  try {
    const q = query(collection(db, PRODUCTS_COLLECTION), limit(100));
    const snapshot = await getDocs(q);

    const products: Product[] = [];
    snapshot.forEach((docSnap) => {
      products.push(normalizeProduct(docSnap.id, docSnap.data()));
    });

    return products;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PRODUCTS_COLLECTION);
    return [];
  }
}

export async function fetchProductById(id: string): Promise<Product | null> {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      return null;
    }
    return normalizeProduct(docSnap.id, docSnap.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${PRODUCTS_COLLECTION}/${id}`);
    return null;
  }
}

export async function createProduct(productData: Omit<Product, 'id'>): Promise<string> {
  try {
    const now = new Date().toISOString();
    const payload = sanitizeProductPayload({
      ...productData,
      fulfillmentType: productData.fulfillmentType || 'own_inventory',
      status: productData.status || 'active',
      createdAt: now,
      updatedAt: now,
    });
    const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, PRODUCTS_COLLECTION);
    throw error;
  }
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<void> {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    const payload = sanitizeProductPayload({
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    await updateDoc(docRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${PRODUCTS_COLLECTION}/${id}`);
    throw error;
  }
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${PRODUCTS_COLLECTION}/${id}`);
    throw error;
  }
}

export async function seedInitialProducts(): Promise<Product[]> {
  try {
    const { INITIAL_PRODUCTS } = await import('../data/initialProducts');
    const batch = writeBatch(db);
    const seededProducts: Product[] = [];
    const now = new Date().toISOString();

    for (const item of INITIAL_PRODUCTS) {
      const newDocRef = doc(collection(db, PRODUCTS_COLLECTION));
      const productWithTimestamp = sanitizeProductPayload({
        ...item,
        fulfillmentType: 'own_inventory',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      });
      batch.set(newDocRef, productWithTimestamp);
      seededProducts.push(normalizeProduct(newDocRef.id, productWithTimestamp));
    }

    await batch.commit();
    return seededProducts;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, PRODUCTS_COLLECTION);
    throw error;
  }
}
