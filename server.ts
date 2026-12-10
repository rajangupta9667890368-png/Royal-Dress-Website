import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  authDomain?: string;
}

const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
const firebaseConfig: FirebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

const PORT = Number(process.env.PORT) || 3000;
const QUOTE_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const DEFAULT_STORE_SETTINGS = {
  storeName: 'ROYAL THREADS',
  tagline: 'Royal Heritage Ethnic & Wedding Attire',
  currency: 'INR',
  currencySymbol: '₹',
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

// Decode Firestore REST Value into JS primitive/object
function decodeFirestoreValue(val: any): any {
  if (!val || typeof val !== 'object') return null;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    return (val.arrayValue.values || []).map(decodeFirestoreValue);
  }
  if ('mapValue' in val) {
    const out: Record<string, any> = {};
    const fields = val.mapValue.fields || {};
    for (const key of Object.keys(fields)) {
      out[key] = decodeFirestoreValue(fields[key]);
    }
    return out;
  }
  return null;
}

function decodeFirestoreDoc(docJson: any): Record<string, any> | null {
  if (!docJson || !docJson.fields) return null;
  const out: Record<string, any> = {};
  for (const key of Object.keys(docJson.fields)) {
    out[key] = decodeFirestoreValue(docJson.fields[key]);
  }
  if (docJson.name) {
    const parts = String(docJson.name).split('/');
    out.id = parts[parts.length - 1];
  }
  return out;
}

async function fetchFirestoreDocument(collection: string, docId: string): Promise<Record<string, any> | null> {
  const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/${encodeURIComponent(dbId)}/documents/${encodeURIComponent(collection)}/${encodeURIComponent(docId)}?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Firestore REST error (${res.status}): ${errText}`);
  }
  const json = await res.json();
  return decodeFirestoreDoc(json);
}

// Cache Google x509 public certs for Firebase Auth ID token verification (zero IAM needed)
let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  if (cachedCerts && Date.now() < cachedCerts.expiresAt) {
    return cachedCerts.certs;
  }
  const res = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
  if (!res.ok) {
    throw new Error('Failed to fetch Google Firebase public keys');
  }
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;
  const certs = (await res.json()) as Record<string, string>;
  cachedCerts = { certs, expiresAt: Date.now() + maxAgeMs };
  return certs;
}

function base64UrlDecode(str: string): Buffer {
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

async function verifyFirebaseIdToken(idToken: string): Promise<{ uid: string; email?: string; email_verified?: boolean }> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Firebase ID token');
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(base64UrlDecode(headerB64).toString('utf8'));
  const payload = JSON.parse(base64UrlDecode(payloadB64).toString('utf8'));

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Invalid token algorithm or missing key ID');
  }
  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== firebaseConfig.projectId) {
    throw new Error('Token audience mismatch');
  }
  if (payload.iss !== `https://securetoken.google.com/${firebaseConfig.projectId}`) {
    throw new Error('Token issuer mismatch');
  }
  if (!payload.sub || typeof payload.sub !== 'string') {
    throw new Error('Token missing subject');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Token expired');
  }

  const certs = await getFirebasePublicCerts();
  const cert = certs[header.kid];
  if (!cert) {
    throw new Error('Unknown token signing key');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  const isValid = verifier.verify(cert, base64UrlDecode(sigB64));
  if (!isValid) {
    throw new Error('Invalid Firebase ID token signature');
  }

  return {
    uid: payload.sub,
    email: payload.email,
    email_verified: Boolean(payload.email_verified),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health & Firebase link status endpoint
  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      let storeSettingsReady = false;
      try {
        const settings = await fetchFirestoreDocument('storeSettings', 'main');
        storeSettingsReady = Boolean(settings);
      } catch {
        storeSettingsReady = false;
      }

      res.json({
        status: 'ok',
        service: 'royal-threads-backend',
        firebaseProjectId: firebaseConfig.projectId,
        firestoreDatabaseId: firebaseConfig.firestoreDatabaseId || '(default)',
        storageBucket: firebaseConfig.storageBucket || '',
        storeSettingsReady,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error instanceof Error ? error.message : 'Health check failed',
      });
    }
  });

  // Verify Firebase Auth ID token
  app.post('/api/auth/verify', async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : String(req.body?.idToken || '');
      if (!token) {
        return res.status(401).json({ error: 'Missing Firebase ID token' });
      }
      const decoded = await verifyFirebaseIdToken(token);
      return res.json({ verified: true, user: decoded });
    } catch (error) {
      return res.status(401).json({
        verified: false,
        error: error instanceof Error ? error.message : 'Token verification failed',
      });
    }
  });

  // Authoritative server-side checkout quote & inventory/fulfillment verification
  app.post('/api/checkout/validate', async (req: Request, res: Response) => {
    try {
      const { items, couponCode, paymentMethod } = req.body || {};

      if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
        return res.status(400).json({ error: 'Order must include between 1 and 50 line items.' });
      }

      if (paymentMethod !== 'cod' && paymentMethod !== 'online') {
        return res.status(400).json({ error: 'Invalid payment method selected.' });
      }

      // Load live Store Configuration from Firestore
      let storeSettings = { ...DEFAULT_STORE_SETTINGS };
      try {
        const remoteSettings = await fetchFirestoreDocument('storeSettings', 'main');
        if (remoteSettings) {
          storeSettings = { ...storeSettings, ...remoteSettings };
        }
      } catch (err) {
        console.warn('Checkout validation fallback to default store settings:', err);
      }

      if (paymentMethod === 'cod' && !storeSettings.codEnabled) {
        return res.status(400).json({ error: 'Cash on Delivery is currently disabled in store settings.' });
      }
      if (paymentMethod === 'online' && !storeSettings.onlinePaymentEnabled) {
        return res.status(400).json({
          error: 'Online payment gateway is not active yet. Please select Cash on Delivery.',
        });
      }

      // Validate every item directly against live Firestore product prices & stock
      const productCache = new Map<string, Record<string, any>>();
      const verifiedItems: any[] = [];
      let subtotal = 0;
      const fulfillmentTypes = new Set<string>();
      const supplierIds = new Set<string>();
      const vendorIds = new Set<string>();

      for (const rawItem of items) {
        const productId = typeof rawItem?.productId === 'string' ? rawItem.productId.trim() : '';
        const size = typeof rawItem?.size === 'string' ? rawItem.size.trim() : '';
        const color = typeof rawItem?.color === 'string' ? rawItem.color.trim() : '';
        const quantity = Number(rawItem?.quantity);

        if (!productId || !/^[a-zA-Z0-9_-]+$/.test(productId)) {
          return res.status(400).json({ error: 'Invalid product identifier in cart.' });
        }
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
          return res.status(400).json({ error: 'Each item quantity must be between 1 and 20.' });
        }

        let product = productCache.get(productId);
        if (!product) {
          const fetched = await fetchFirestoreDocument('products', productId);
          if (!fetched) {
            return res.status(404).json({ error: `Product "${productId}" is no longer available.` });
          }
          product = fetched;
          productCache.set(productId, product);
        }

        const status = product.status || 'active';
        if (status !== 'active') {
          return res.status(400).json({ error: `"${product.productName}" is currently unavailable for purchase.` });
        }

        const currentStock = Number(product.stock || 0);
        if (currentStock < quantity) {
          return res.status(409).json({
            error: `Insufficient stock for "${product.productName}". Available: ${currentStock}.`,
          });
        }

        const fulfillmentType = product.fulfillmentType || 'own_inventory';
        if (fulfillmentType === 'supplier_fulfilled' && (!storeSettings.allowSupplierFulfillment || storeSettings.businessModel === 'single_store')) {
          return res.status(400).json({
            error: `"${product.productName}" requires dropshipping fulfillment which is not enabled in the current store model.`,
          });
        }
        if (fulfillmentType === 'vendor_fulfilled') {
          return res.status(400).json({
            error: 'Multi-vendor marketplace fulfillment is not activated yet.',
          });
        }

        fulfillmentTypes.add(fulfillmentType);
        if (product.supplierId) supplierIds.add(String(product.supplierId));
        if (product.vendorId) vendorIds.add(String(product.vendorId));

        const authoritativePrice = Number(product.price || 0);
        const authoritativeOriginalPrice = Number(product.originalPrice || authoritativePrice);
        subtotal += authoritativePrice * quantity;

        const images = Array.isArray(product.images) ? product.images : [];
        verifiedItems.push({
          id: `${productId}_${size}_${color}`,
          productId,
          productName: String(product.productName || 'Royal Attire'),
          image: String(images[0] || ''),
          price: authoritativePrice,
          originalPrice: authoritativeOriginalPrice,
          size: size || (Array.isArray(product.sizes) && product.sizes[0]) || 'Standard',
          color: color || 'Royal Ruby',
          quantity,
          department: product.department || 'women',
          category: product.category || 'Ethnic Wear',
          fulfillmentType,
        });
      }

      // Authoritative coupon computation
      const normalizedCoupon = typeof couponCode === 'string' ? couponCode.trim().toUpperCase() : '';
      let discountPercent = 0;
      if (normalizedCoupon === 'ROYAL10') discountPercent = 10;
      else if (normalizedCoupon === 'WEDDING20') discountPercent = 20;

      const discount = Math.round((subtotal * discountPercent) / 100);
      const discountedSubtotal = Math.max(0, subtotal - discount);

      // Authoritative GST & shipping calculation
      const gstPercent = storeSettings.gstEnabled ? Number(storeSettings.gstPercent || 0) : 0;
      let taxAmount = 0;
      if (storeSettings.gstEnabled && gstPercent > 0) {
        if (storeSettings.taxInclusive) {
          // Display included GST component accurately without inflating MRP
          taxAmount = Math.round(discountedSubtotal - discountedSubtotal / (1 + gstPercent / 100));
        } else {
          taxAmount = Math.round((discountedSubtotal * gstPercent) / 100);
        }
      }

      const freeThreshold = Number(storeSettings.freeShippingThreshold || 5000);
      const standardDelivery = Number(storeSettings.standardDeliveryCharge || 250);
      const deliveryCharge = subtotal === 0 || subtotal >= freeThreshold ? 0 : standardDelivery;

      const finalTotal = storeSettings.taxInclusive
        ? Math.max(0, discountedSubtotal + deliveryCharge)
        : Math.max(0, discountedSubtotal + taxAmount + deliveryCharge);

      const resolvedFulfillmentType =
        fulfillmentTypes.size > 1
          ? 'mixed'
          : Array.from(fulfillmentTypes)[0] || 'own_inventory';

      const quotePayload = {
        subtotal,
        discount,
        couponCode: discountPercent > 0 ? normalizedCoupon : '',
        taxAmount,
        taxInclusive: Boolean(storeSettings.taxInclusive),
        gstPercent,
        deliveryCharge,
        finalTotal,
        fulfillmentType: resolvedFulfillmentType,
        supplierId: supplierIds.size === 1 ? Array.from(supplierIds)[0] : '',
        vendorId: vendorIds.size === 1 ? Array.from(vendorIds)[0] : '',
        items: verifiedItems,
        paymentStatus: 'pending',
        serverVerified: true,
        issuedAt: new Date().toISOString(),
      };

      const quoteSignature = crypto
        .createHmac('sha256', QUOTE_SECRET)
        .update(JSON.stringify({ subtotal, discount, taxAmount, deliveryCharge, finalTotal, itemCount: verifiedItems.length }))
        .digest('hex')
        .slice(0, 32);

      return res.json({
        ...quotePayload,
        quoteSignature,
      });
    } catch (error) {
      console.error('Checkout validation error:', error);
      return res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to validate checkout with server.',
      });
    }
  });

  // Dev vs Production Frontend Mounting
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ROYAL THREADS server running on http://0.0.0.0:${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
