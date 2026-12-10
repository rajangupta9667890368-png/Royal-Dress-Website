import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  query,
  where,
  limit,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Order, OrderStatus, OrderTracking } from '../types';

const ORDERS_COLLECTION = 'orders';
const ORDER_TRACKING_COLLECTION = 'orderTracking';

export async function createOrder(orderData: Omit<Order, 'id'>): Promise<string> {
  try {
    const now = new Date().toISOString();
    const orderDocRef = doc(db, ORDERS_COLLECTION, orderData.orderNumber);
    const trackingDocRef = doc(db, ORDER_TRACKING_COLLECTION, orderData.orderNumber);

    const orderPayload: Record<string, any> = {
      orderNumber: orderData.orderNumber,
      userId: orderData.userId,
      customerName: orderData.customerName,
      customerEmail: orderData.customerEmail,
      customerPhone: orderData.customerPhone,
      shippingAddress: orderData.shippingAddress,
      items: orderData.items,
      subtotal: orderData.subtotal,
      discount: orderData.discount,
      couponCode: orderData.couponCode || '',
      taxAmount: orderData.taxAmount ?? 0,
      deliveryCharge: orderData.deliveryCharge,
      finalTotal: orderData.finalTotal,
      paymentMethod: orderData.paymentMethod,
      paymentStatus: orderData.paymentStatus,
      orderStatus: orderData.orderStatus,
      fulfillmentType: orderData.fulfillmentType || 'own_inventory',
      supplierId: orderData.supplierId || '',
      vendorId: orderData.vendorId || '',
      serverVerified: Boolean(orderData.serverVerified),
      quoteSignature: orderData.quoteSignature || '',
      trackingNumber: orderData.trackingNumber,
      estimatedDelivery: orderData.estimatedDelivery,
      createdAt: now,
      updatedAt: now,
    };

    const totalItemCount = orderData.items.reduce((sum, item) => sum + item.quantity, 0);
    const trackingPayload: OrderTracking = {
      orderNumber: orderData.orderNumber,
      orderStatus: orderData.orderStatus,
      trackingNumber: orderData.trackingNumber,
      estimatedDelivery: orderData.estimatedDelivery,
      destinationCity: orderData.shippingAddress.city,
      destinationState: orderData.shippingAddress.state,
      fulfillmentType: orderData.fulfillmentType || 'own_inventory',
      itemCount: Math.max(1, totalItemCount),
      createdAt: now,
      updatedAt: now,
    };

    const batch = writeBatch(db);
    batch.set(orderDocRef, orderPayload);
    batch.set(trackingDocRef, trackingPayload);
    await batch.commit();

    // Decrement product inventory after order persistence
    for (const item of orderData.items) {
      try {
        const productRef = doc(db, 'products', item.productId);
        const prodSnap = await getDoc(productRef);
        if (prodSnap.exists()) {
          const currentStock = Number(prodSnap.data().stock || 0);
          const newStock = Math.max(0, currentStock - item.quantity);
          if (newStock < currentStock) {
            await updateDoc(productRef, { stock: newStock });
          }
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
    const q = query(collection(db, ORDERS_COLLECTION), where('userId', '==', userId), limit(100));
    const snapshot = await getDocs(q);
    const orders: Order[] = [];
    snapshot.forEach((docSnap) => {
      orders.push({ id: docSnap.id, ...docSnap.data() } as Order);
    });
    return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ORDERS_COLLECTION);
    return [];
  }
}

export async function fetchAllOrders(): Promise<Order[]> {
  try {
    const q = query(collection(db, ORDERS_COLLECTION), limit(150));
    const snapshot = await getDocs(q);
    const orders: Order[] = [];
    snapshot.forEach((docSnap) => {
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
    const now = new Date().toISOString();
    const orderDocRef = doc(db, ORDERS_COLLECTION, orderId);
    const trackingDocRef = doc(db, ORDER_TRACKING_COLLECTION, orderId);

    await updateDoc(orderDocRef, { orderStatus: status, updatedAt: now });

    try {
      await updateDoc(trackingDocRef, { orderStatus: status, updatedAt: now });
    } catch (trackingErr) {
      console.warn('Order tracking sync notice:', trackingErr);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${ORDERS_COLLECTION}/${orderId}`);
    throw error;
  }
}

export async function fetchOrderTrackingByNumber(orderNumber: string): Promise<OrderTracking | null> {
  try {
    const cleanNum = orderNumber.trim();
    if (!cleanNum || !/^[a-zA-Z0-9_-]+$/.test(cleanNum)) {
      return null;
    }
    const trackingRef = doc(db, ORDER_TRACKING_COLLECTION, cleanNum);
    const trackingSnap = await getDoc(trackingRef);
    if (!trackingSnap.exists()) {
      return null;
    }
    return trackingSnap.data() as OrderTracking;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${ORDER_TRACKING_COLLECTION}/${orderNumber}`);
    return null;
  }
}
