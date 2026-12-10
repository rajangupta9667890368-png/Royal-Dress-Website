export type Department = 'boys' | 'girls' | 'men' | 'women';

export type FulfillmentType = 'own_inventory' | 'supplier_fulfilled' | 'vendor_fulfilled';
export type ProductStatus = 'active' | 'draft' | 'archived';
export type BusinessModel = 'single_store' | 'dropshipping_hybrid' | 'marketplace_future';

export interface StoreSettings {
  storeName: string;
  tagline: string;
  logoUrl: string;
  currency: 'INR';
  currencySymbol: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  atelierAddress: string;
  freeShippingThreshold: number;
  standardDeliveryCharge: number;
  expressDeliveryCharge: number;
  gstEnabled: boolean;
  gstPercent: number;
  taxInclusive: boolean;
  codEnabled: boolean;
  onlinePaymentEnabled: boolean;
  businessModel: BusinessModel;
  allowOwnInventory: boolean;
  allowSupplierFulfillment: boolean;
  allowVendorMarketplace: boolean;
  updatedAt?: string;
}

export interface Product {
  id: string;
  productName: string;
  description: string;
  department: Department;
  category: string;
  price: number;
  originalPrice: number;
  discount: number;
  sizes: string[];
  colors: { name: string; hex: string }[];
  images: string[];
  stock: number;
  rating: number;
  reviewsCount: number;
  featured?: boolean;
  isWeddingSpecial?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  fabric: string;
  occasion: string;
  workTechnique?: string;
  dispatchWindow?: string;
  careInstructions?: string;
  fulfillmentType?: FulfillmentType;
  supplierId?: string;
  vendorId?: string;
  status?: ProductStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Supplier {
  id: string;
  supplierName: string;
  contactName: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  productIds?: string[];
  fulfillmentTerms?: string;
  leadTimeDays?: number;
  status: 'active' | 'paused' | 'archived';
  createdAt?: string;
  updatedAt?: string;
}

export interface Seller {
  id: string;
  businessName: string;
  ownerName?: string;
  email: string;
  phone?: string;
  gstin?: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  commissionPercent: number;
  status: 'inactive' | 'active' | 'suspended';
  createdAt?: string;
}

export interface SellerSettlement {
  id: string;
  sellerId: string;
  orderId: string;
  grossAmount: number;
  commissionAmount: number;
  netPayable: number;
  status: 'staged' | 'pending' | 'settled';
  createdAt?: string;
}

export interface CartItem {
  id: string; // unique item id (productId + size + color)
  productId: string;
  productName: string;
  image: string;
  price: number;
  originalPrice: number;
  size: string;
  color: string;
  quantity: number;
  department: Department;
  category: string;
  fulfillmentType?: FulfillmentType;
}

export interface WishlistItem {
  id: string;
  productId: string;
  productName: string;
  image: string;
  price: number;
  originalPrice: number;
  department: Department;
  category: string;
  addedAt?: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
  landmark?: string;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
export type PaymentMethod = 'cod' | 'online';
export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  items: CartItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  taxAmount?: number;
  deliveryCharge: number;
  finalTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  fulfillmentType?: FulfillmentType | 'mixed';
  supplierId?: string;
  vendorId?: string;
  serverVerified?: boolean;
  quoteSignature?: string;
  trackingNumber: string;
  estimatedDelivery: string;
  createdAt: string;
  updatedAt?: string;
}

export interface OrderTracking {
  orderNumber: string;
  orderStatus: OrderStatus;
  trackingNumber: string;
  estimatedDelivery: string;
  destinationCity?: string;
  destinationState?: string;
  fulfillmentType?: string;
  itemCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  role: 'customer' | 'admin';
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface FilterState {
  department?: Department | 'all';
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sizes: string[];
  colors: string[];
  inStockOnly: boolean;
  minRating: number;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'newest' | 'rating';
  searchQuery?: string;
  discountMin?: number;
}
