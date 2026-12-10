import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { StoreSettings } from '../types';

const STORE_SETTINGS_COLLECTION = 'storeSettings';
const MAIN_SETTINGS_DOC = 'main';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'ROYAL THREADS',
  tagline: 'Royal Heritage Ethnic & Wedding Attire',
  logoUrl: '',
  currency: 'INR',
  currencySymbol: '₹',
  contactEmail: 'atelier@royalthreads.in',
  contactPhone: '+91 98200 11223',
  whatsappNumber: '+91 98200 11223',
  atelierAddress: '14, Heritage Zaveri Pavilion, Bandra West, Mumbai - 400050',
  freeShippingThreshold: 5000,
  standardDeliveryCharge: 250,
  expressDeliveryCharge: 499,
  gstEnabled: true,
  gstPercent: 12,
  taxInclusive: true,
  codEnabled: true,
  onlinePaymentEnabled: false,
  businessModel: 'single_store',
  allowOwnInventory: true,
  allowSupplierFulfillment: false,
  allowVendorMarketplace: false,
};

export async function fetchStoreSettings(): Promise<StoreSettings> {
  try {
    const docRef = doc(db, STORE_SETTINGS_COLLECTION, MAIN_SETTINGS_DOC);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      return DEFAULT_STORE_SETTINGS;
    }
    return {
      ...DEFAULT_STORE_SETTINGS,
      ...(snap.data() as Partial<StoreSettings>),
    };
  } catch (error) {
    console.warn('Could not fetch store settings from Firestore, using canonical defaults:', error);
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function saveStoreSettings(settings: StoreSettings): Promise<StoreSettings> {
  try {
    const cleanPayload: StoreSettings = {
      storeName: settings.storeName.trim() || 'ROYAL THREADS',
      tagline: settings.tagline.trim(),
      logoUrl: settings.logoUrl.trim(),
      currency: 'INR',
      currencySymbol: settings.currencySymbol.trim() || '₹',
      contactEmail: settings.contactEmail.trim(),
      contactPhone: settings.contactPhone.trim(),
      whatsappNumber: settings.whatsappNumber.trim(),
      atelierAddress: settings.atelierAddress.trim(),
      freeShippingThreshold: Math.max(0, Number(settings.freeShippingThreshold) || 0),
      standardDeliveryCharge: Math.max(0, Number(settings.standardDeliveryCharge) || 0),
      expressDeliveryCharge: Math.max(0, Number(settings.expressDeliveryCharge) || 0),
      gstEnabled: Boolean(settings.gstEnabled),
      gstPercent: Math.min(28, Math.max(0, Number(settings.gstPercent) || 0)),
      taxInclusive: Boolean(settings.taxInclusive),
      codEnabled: Boolean(settings.codEnabled),
      onlinePaymentEnabled: Boolean(settings.onlinePaymentEnabled),
      businessModel: settings.businessModel,
      allowOwnInventory: Boolean(settings.allowOwnInventory),
      allowSupplierFulfillment: settings.businessModel === 'dropshipping_hybrid' && Boolean(settings.allowSupplierFulfillment),
      allowVendorMarketplace: false, // Staged architecture: cannot activate until marketplace payouts & permissions are enabled
      updatedAt: new Date().toISOString(),
    };

    const docRef = doc(db, STORE_SETTINGS_COLLECTION, MAIN_SETTINGS_DOC);
    await setDoc(docRef, cleanPayload);
    return cleanPayload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${STORE_SETTINGS_COLLECTION}/${MAIN_SETTINGS_DOC}`);
    throw error;
  }
}
