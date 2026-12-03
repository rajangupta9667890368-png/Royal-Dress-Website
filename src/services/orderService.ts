import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  setDoc,
  addDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy,
  runTransaction
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Order, OrderStatus } from '../types';

const ORDERS_COLLECTION = 'orders';

export async function createOrder(orderData: Omit<Order, 'id'>): Promise<string> {
  try {
    // Save order keyed by orderNumber for O(1) direct document access and tracking
    const orderDocRef = doc(db, ORDERS_COLLECTION, orderData.orderNumber);
    await setDoc(orderDocRef, {
      ...orderData,
      createdAt: new Date().toISOString()
    });

    // Attempt to decrement stock for items in product collection
    for (const item of orderData.items) {
      try {
        const productRef = doc(db, 'products', item.productId);
        const prodSnap = await getDoc(productRef);
        if (prodSnap.exists()) {
          const currentStock = prodSnap.data().stock || 0;
          const newStock = Math.max(0, currentStock - item.quantity);
          await updateDoc(productRef, { stock: newStock });
        }
      } catch (err) {
        console.warn('Inventory decrement notice:', err);
      }
    }

    return orderDocRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, ORDERS_COLLECTION);
    throw error;
  }
}

export async function fetchOrdersByUser(userId: string): Promise<Order[]> {
  try {
    const q = query(collection(db, ORDERS_COLLECTION), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    const orders: Order[] = [];
    snapshot.forEach(docSnap => {
      orders.push({ id: docSnap.id, ...docSnap.data() } as Order);
    });
    // Sort descending by date
    return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ORDERS_COLLECTION);
    return [];
  }
}

export async function fetchAllOrders(): Promise<Order[]> {
  try {
    const q = collection(db, ORDERS_COLLECTION);
    const snapshot = await getDocs(q);
    const orders: Order[] = [];
    snapshot.forEach(docSnap => {
      orders.push({ id: docSnap.id, ...docSnap.data() } as Order);
    });
    return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ORDERS_COLLECTION);
    return [];
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  try {
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    await updateDoc(docRef, { orderStatus: status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${ORDERS_COLLECTION}/${orderId}`);
    throw error;
  }
}

export async function fetchOrderByNumber(orderNumber: string): Promise<Order | null> {
  try {
    const cleanNum = orderNumber.trim();
    // 1. Direct O(1) document get (orderId == orderNumber)
    const directDocRef = doc(db, ORDERS_COLLECTION, cleanNum);
    const directSnap = await getDoc(directDocRef);
    if (directSnap.exists()) {
      return { id: directSnap.id, ...directSnap.data() } as Order;
    }

    // 2. Query fallback if stored under random auto-id
    const q = query(collection(db, ORDERS_COLLECTION), where('orderNumber', '==', cleanNum));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return null;
    }
    const docSnap = snapshot.docs[0];
    return { id: docSnap.id, ...docSnap.data() } as Order;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${ORDERS_COLLECTION}/${orderNumber}`);
    return null;
  }
}
