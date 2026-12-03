export type Department = 'boys' | 'girls' | 'men' | 'women';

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
  deliveryCharge: number;
  finalTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  trackingNumber: string;
  estimatedDelivery: string;
  createdAt: string;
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
