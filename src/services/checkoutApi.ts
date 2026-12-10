import { CartItem, FulfillmentType, PaymentMethod, PaymentStatus } from '../types';

export interface CheckoutQuoteRequest {
  items: Pick<CartItem, 'productId' | 'size' | 'color' | 'quantity'>[];
  couponCode?: string;
  paymentMethod: PaymentMethod;
}

export interface CheckoutQuoteResponse {
  subtotal: number;
  discount: number;
  couponCode: string;
  taxAmount: number;
  taxInclusive: boolean;
  gstPercent: number;
  deliveryCharge: number;
  finalTotal: number;
  fulfillmentType: FulfillmentType | 'mixed';
  supplierId?: string;
  vendorId?: string;
  items: CartItem[];
  paymentStatus: PaymentStatus;
  serverVerified: boolean;
  quoteSignature: string;
  issuedAt: string;
}

export async function validateCheckoutWithBackend(
  payload: CheckoutQuoteRequest
): Promise<CheckoutQuoteResponse> {
  const response = await fetch('/api/checkout/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'Server checkout validation failed.');
  }
  return data as CheckoutQuoteResponse;
}
