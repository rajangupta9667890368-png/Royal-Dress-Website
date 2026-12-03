import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Product } from '../types';
import { INITIAL_PRODUCTS } from '../data/initialProducts';

const PRODUCTS_COLLECTION = 'products';

export async function fetchProducts(): Promise<Product[]> {
  try {
    const q = collection(db, PRODUCTS_COLLECTION);
    const snapshot = await getDocs(q);
    
    // Auto-seed if database is freshly provisioned and empty
    if (snapshot.empty) {
      console.log('Seeding initial luxury wedding fashion catalog to Firestore...');
      return await seedInitialProducts();
    }

    const products: Product[] = [];
    snapshot.forEach(docSnap => {
      products.push({ id: docSnap.id, ...docSnap.data() } as Product);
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
    return { id: docSnap.id, ...docSnap.data() } as Product;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${PRODUCTS_COLLECTION}/${id}`);
    return null;
  }
}

export async function createProduct(productData: Omit<Product, 'id'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
      ...productData,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, PRODUCTS_COLLECTION);
    throw error;
  }
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<void> {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    await updateDoc(docRef, updates);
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
    const batch = writeBatch(db);
    const seededProducts: Product[] = [];

    for (const item of INITIAL_PRODUCTS) {
      const newDocRef = doc(collection(db, PRODUCTS_COLLECTION));
      const productWithTimestamp = {
        ...item,
        createdAt: new Date().toISOString()
      };
      batch.set(newDocRef, productWithTimestamp);
      seededProducts.push({
        id: newDocRef.id,
        ...productWithTimestamp
      } as Product);
    }

    await batch.commit();
    return seededProducts;
  } catch (error) {
    console.warn('Batch seed note, falling back to sequential create:', error);
    const seeded: Product[] = [];
    for (const item of INITIAL_PRODUCTS) {
      const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
        ...item,
        createdAt: new Date().toISOString()
      });
      seeded.push({ id: docRef.id, ...item });
    }
    return seeded;
  }
}
