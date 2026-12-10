import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  limit,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Supplier } from '../types';

const SUPPLIERS_COLLECTION = 'suppliers';

export async function fetchSuppliers(): Promise<Supplier[]> {
  try {
    const q = query(collection(db, SUPPLIERS_COLLECTION), limit(100));
    const snapshot = await getDocs(q);
    const list: Supplier[] = [];
    snapshot.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...docSnap.data() } as Supplier);
    });
    return list.sort((a, b) => a.supplierName.localeCompare(b.supplierName));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, SUPPLIERS_COLLECTION);
    return [];
  }
}

export async function createSupplier(data: Omit<Supplier, 'id'>): Promise<string> {
  try {
    const now = new Date().toISOString();
    const docRef = await addDoc(collection(db, SUPPLIERS_COLLECTION), {
      supplierName: data.supplierName.trim(),
      contactName: data.contactName.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      address: (data.address || '').trim(),
      city: (data.city || '').trim(),
      productIds: data.productIds || [],
      fulfillmentTerms: (data.fulfillmentTerms || '').trim(),
      leadTimeDays: Math.max(0, Number(data.leadTimeDays) || 3),
      status: data.status || 'active',
      createdAt: now,
      updatedAt: now,
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, SUPPLIERS_COLLECTION);
    throw error;
  }
}

export async function updateSupplier(id: string, updates: Partial<Supplier>): Promise<void> {
  try {
    const docRef = doc(db, SUPPLIERS_COLLECTION, id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${SUPPLIERS_COLLECTION}/${id}`);
    throw error;
  }
}

export async function deleteSupplier(id: string): Promise<void> {
  try {
    const docRef = doc(db, SUPPLIERS_COLLECTION, id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${SUPPLIERS_COLLECTION}/${id}`);
    throw error;
  }
}
