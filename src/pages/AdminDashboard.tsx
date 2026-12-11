import React, { useState, useEffect, lazy, Suspense } from 'react';
import { 
  Crown, 
  Package, 
  ShoppingBag, 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  Search, 
  RefreshCw, 
  Filter, 
  ShieldCheck,
  Eye,
  ArrowRight,
  Copy,
  Sparkles,
  Flame,
  Star,
  Percent,
  Palette,
  Ruler,
  Scissors,
  Truck,
  Image as ImageIcon,
  CheckCircle2,
  Sliders,
  ChevronDown,
  Layers,
  Upload,
  AlertCircle,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Product, Order, Department, OrderStatus, FulfillmentType, ProductStatus, Supplier } from '../types';
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  seedInitialProducts
} from '../services/productService';
import { fetchAllOrders, updateOrderStatus } from '../services/orderService';
import { fetchSuppliers } from '../services/supplierService';
import { uploadImageAsset } from '../services/storageService';
import { SafeImage } from '../components/common/SafeImage';
import { resolveProductImage, resolveDepartmentFallbackImage } from '../utils/royalMedia';

const StoreConfigPanel = lazy(() =>
  import('../components/admin/StoreConfigPanel').then((m) => ({ default: m.StoreConfigPanel }))
);
const SuppliersPanel = lazy(() =>
  import('../components/admin/SuppliersPanel').then((m) => ({ default: m.SuppliersPanel }))
);

interface AdminDashboardProps {
  onNavigate: (path: string) => void;
  onRefreshCatalog: () => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate, onRefreshCatalog }) => {
  const { currentUser, isAdmin, loginWithGoogle } = useAuth();
  const { settings } = useStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'customers' | 'suppliers' | 'settings'>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  // Status feedback toast & inline confirmation modal
  const [toastState, setToastState] = useState<{ text: string; isError?: boolean } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [uploadingImagePct, setUploadingImagePct] = useState<number | null>(null);

  // Product Filter & Sorting in Products Tab
  const [productSearch, setProductSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<'all' | Department>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'inStock' | 'lowStock' | 'outOfStock'>('all');
  const [tagFilter, setTagFilter] = useState<'all' | 'wedding' | 'bestSeller' | 'newArrival' | 'featured'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'priceAsc' | 'priceDesc' | 'stockAsc' | 'nameAsc'>('newest');

  // Quick Discount Dropdown state per product ID
  const [activeQuickDiscountId, setActiveQuickDiscountId] = useState<string | null>(null);

  // Product Form Modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [modalTab, setModalTab] = useState<'pricing' | 'tailoring' | 'attributes' | 'images' | 'description'>('pricing');

  // Structured Product Form state
  const [productForm, setProductForm] = useState({
    productName: '',
    description: '',
    department: 'men' as Department,
    category: 'Designer Sherwani',
    price: 19999,
    originalPrice: 24999,
    discount: 20,
    stock: 10,
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'Royal Maroon', hex: '#8B112B' },
      { name: 'Champagne Gold', hex: '#D4AF70' }
    ],
    images: ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80'],
    fabric: 'Pure Raw Silk with Zardozi Work',
    occasion: 'Grand Wedding / Reception',
    workTechnique: 'Handcrafted Zardozi with Bullion Wire',
    dispatchWindow: 'Ready to Ship (24-48 Hours)',
    careInstructions: 'Professional Dry Clean Only, Store in Breathable Muslin Bag',
    isWeddingSpecial: true,
    isNewArrival: false,
    isBestSeller: false,
    featured: false,
    fulfillmentType: 'own_inventory' as FulfillmentType,
    supplierId: '',
    status: 'active' as ProductStatus,
  });

  // Modal custom inputs
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#8B112B');
  const [newImageUrl, setNewImageUrl] = useState('');

  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [seedingLoading, setSeedingLoading] = useState(false);

  const showToast = (text: string, isError = false) => {
    setToastState({ text, isError });
    setTimeout(() => setToastState(null), 4000);
  };

  const loadData = async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [fetchedProducts, fetchedOrders, fetchedSuppliers] = await Promise.all([
        fetchProducts(),
        fetchAllOrders(),
        fetchSuppliers().catch(() => [] as Supplier[]),
      ]);
      setProducts(fetchedProducts);
      setOrders(fetchedOrders);
      setSuppliers(fetchedSuppliers);
    } catch (e) {
      console.warn('Admin load note:', e);
      showToast('Failed to load some admin data. Verify Firestore rules & sign-in status.', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [isAdmin]);

  // Quick Inline Actions on Catalog Dresses
  const handleQuickStockChange = async (productId: string, delta: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const newStock = Math.max(0, product.stock + delta);

    setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: newStock } : p));
    try {
      await updateProduct(productId, { stock: newStock });
      await onRefreshCatalog();
      showToast(`Updated stock for "${product.productName}" to ${newStock} units`);
    } catch (err) {
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: product.stock } : p));
      showToast('Failed to update stock: ' + (err instanceof Error ? err.message : String(err)), true);
    }
  };

  const handleQuickToggleFlag = async (
    productId: string,
    flag: 'isWeddingSpecial' | 'isNewArrival' | 'isBestSeller' | 'featured'
  ) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const newVal = !product[flag];

    setProducts(prev => prev.map(p => p.id === productId ? { ...p, [flag]: newVal } : p));
    try {
      await updateProduct(productId, { [flag]: newVal });
      await onRefreshCatalog();
      const flagLabels = {
        isWeddingSpecial: 'Wedding Special',
        isNewArrival: 'New Arrival',
        isBestSeller: 'Best Seller',
        featured: 'Featured'
      };
      showToast(`${flagLabels[flag]} set to ${newVal ? 'Active' : 'Inactive'} for "${product.productName}"`);
    } catch (err) {
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, [flag]: product[flag] } : p));
      showToast('Failed to toggle option: ' + (err instanceof Error ? err.message : String(err)), true);
    }
  };

  const handleQuickApplyDiscount = async (productId: string, discountPercent: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const orig = product.originalPrice || product.price;
    const newPrice = Math.round(orig * (1 - discountPercent / 100));

    setProducts(prev => prev.map(p => p.id === productId ? {
      ...p,
      originalPrice: orig,
      price: newPrice,
      discount: discountPercent
    } : p));
    setActiveQuickDiscountId(null);

    try {
      await updateProduct(productId, {
        originalPrice: orig,
        price: newPrice,
        discount: discountPercent
      });
      await onRefreshCatalog();
      showToast(`Applied ${discountPercent}% discount to "${product.productName}" (Now ₹${newPrice.toLocaleString('en-IN')})`);
    } catch (err) {
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, price: product.price, discount: product.discount } : p));
      showToast('Failed to update discount: ' + (err instanceof Error ? err.message : String(err)), true);
    }
  };

  const handleDuplicateProduct = async (product: Product) => {
    try {
      const clonedPayload = {
        productName: `${product.productName} (Copy)`,
        description: product.description,
        department: product.department,
        category: product.category,
        price: product.price,
        originalPrice: product.originalPrice,
        discount: product.discount,
        stock: product.stock || 5,
        sizes: product.sizes || ['Standard'],
        colors: product.colors || [{ name: 'Royal Standard', hex: '#8B112B' }],
        images: product.images || ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80'],
        fabric: product.fabric,
        occasion: product.occasion,
        workTechnique: product.workTechnique || 'Handcrafted Zardozi',
        dispatchWindow: product.dispatchWindow || 'Ready to Ship (24-48 Hours)',
        careInstructions: product.careInstructions || 'Dry Clean Only',
        isWeddingSpecial: product.isWeddingSpecial || false,
        isNewArrival: true,
        isBestSeller: false,
        featured: false,
        fulfillmentType: product.fulfillmentType || 'own_inventory',
        supplierId: product.supplierId || '',
        status: 'draft' as ProductStatus,
        rating: 5.0,
        reviewsCount: 1
      };

      const newId = await createProduct(clonedPayload);
      await loadData();
      await onRefreshCatalog();
      showToast(`Cloned dress as Draft: "${clonedPayload.productName}"`);
      handleOpenEditProduct({ id: newId, ...clonedPayload });
    } catch (err) {
      showToast('Failed to duplicate dress: ' + (err instanceof Error ? err.message : String(err)), true);
    }
  };

  // Guard: strictly enforce verified Firebase Administrator credentials
  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-[#8B112B] text-[#D4AF70] flex items-center justify-center mx-auto shadow-xl">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="font-royal text-2xl font-bold text-[#171414] dark:text-[#FFF9F0]">Restricted Admin Portal</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
          This command center is secured by Firebase Authentication & Firestore Security Rules. Sign in with the authorized verified administrator account (<span className="font-mono">rajan.gupta.96678@gmail.com</span>).
        </p>
        {currentUser && !currentUser.emailVerified && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300">
            Signed in as {currentUser.email}, but email verification is required. Use Google Sign-In to verify immediately.
          </div>
        )}
        <div className="pt-3 flex flex-col gap-2">
          <button
            onClick={() => loginWithGoogle()}
            className="w-full py-2.5 rounded-xl foam-button-gold text-[#171414] font-bold text-xs uppercase tracking-wider shadow-sm"
          >
            Sign In with Authorized Google Account
          </button>
          <button
            onClick={() => onNavigate('/')}
            className="w-full py-2.5 rounded-xl border border-gray-300 dark:border-zinc-700 text-xs font-bold text-gray-700 dark:text-gray-200"
          >
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  // Analytics Stats
  const totalRevenue = orders.reduce((sum, o) => o.orderStatus !== 'Cancelled' ? sum + o.finalTotal : sum, 0);
  const pendingOrdersCount = orders.filter(o => o.orderStatus === 'Pending' || o.orderStatus === 'Confirmed').length;
  const lowStockCount = products.filter(p => p.stock < 5).length;
  const uniqueCustomersCount = new Set(orders.map(o => o.customerEmail)).size;

  const handleOpenAddProduct = () => {
    setEditingProductId(null);
    setModalTab('pricing');
    setProductForm({
      productName: '',
      description: '',
      department: 'men',
      category: 'Designer Sherwani',
      price: 19999,
      originalPrice: 24999,
      discount: 20,
      stock: 10,
      sizes: ['38', '40', '42', '44'],
      colors: [
        { name: 'Royal Maroon', hex: '#8B112B' },
        { name: 'Champagne Gold', hex: '#D4AF70' }
      ],
      images: ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80'],
      fabric: 'Pure Raw Silk with Zardozi Work',
      occasion: 'Grand Wedding / Reception',
      workTechnique: 'Handcrafted Zardozi with Bullion Wire',
      dispatchWindow: 'Ready to Ship (24-48 Hours)',
      careInstructions: 'Professional Dry Clean Only, Store in Breathable Muslin Bag',
      isWeddingSpecial: true,
      isNewArrival: false,
      isBestSeller: false,
      featured: false,
      fulfillmentType: 'own_inventory',
      supplierId: '',
      status: 'active',
    });
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProductId(prod.id);
    setModalTab('pricing');
    setProductForm({
      productName: prod.productName,
      description: prod.description || '',
      department: prod.department,
      category: prod.category,
      price: prod.price,
      originalPrice: prod.originalPrice || prod.price,
      discount: prod.discount || 0,
      stock: prod.stock,
      sizes: prod.sizes && prod.sizes.length ? prod.sizes : ['Standard'],
      colors: prod.colors && prod.colors.length ? prod.colors : [{ name: 'Royal Maroon', hex: '#8B112B' }],
      images: prod.images && prod.images.length ? prod.images : ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80'],
      fabric: prod.fabric || 'Pure Raw Silk',
      occasion: prod.occasion || 'Grand Wedding',
      workTechnique: prod.workTechnique || 'Handcrafted Zardozi',
      dispatchWindow: prod.dispatchWindow || 'Ready to Ship (24-48 Hours)',
      careInstructions: prod.careInstructions || 'Professional Dry Clean Only',
      isWeddingSpecial: prod.isWeddingSpecial || false,
      isNewArrival: prod.isNewArrival || false,
      isBestSeller: prod.isBestSeller || false,
      featured: prod.featured || false,
      fulfillmentType: prod.fulfillmentType || 'own_inventory',
      supplierId: prod.supplierId || '',
      status: prod.status || 'active',
    });
    setIsProductModalOpen(true);
  };

  const handlePriceChange = (val: number) => {
    const original = productForm.originalPrice || val;
    const computedDiscount = original > val ? Math.round(((original - val) / original) * 100) : 0;
    setProductForm(prev => ({
      ...prev,
      price: val,
      discount: computedDiscount
    }));
  };

  const handleOriginalPriceChange = (val: number) => {
    const currentPrice = productForm.price;
    const computedDiscount = val > currentPrice ? Math.round(((val - currentPrice) / val) * 100) : 0;
    setProductForm(prev => ({
      ...prev,
      originalPrice: val,
      discount: computedDiscount
    }));
  };

  const handleDiscountChange = (discountVal: number) => {
    const orig = productForm.originalPrice;
    const newPrice = Math.round(orig * (1 - discountVal / 100));
    setProductForm(prev => ({
      ...prev,
      discount: discountVal,
      price: newPrice
    }));
  };

  const handleAddSize = (sz: string) => {
    const trimmed = sz.trim();
    if (!trimmed || productForm.sizes.includes(trimmed)) return;
    setProductForm(prev => ({ ...prev, sizes: [...prev.sizes, trimmed] }));
    setCustomSizeInput('');
  };

  const handleRemoveSize = (sz: string) => {
    setProductForm(prev => ({ ...prev, sizes: prev.sizes.filter(s => s !== sz) }));
  };

  const handleAddColor = (name: string, hex: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    setProductForm(prev => ({
      ...prev,
      colors: [...prev.colors, { name: trimmedName, hex }]
    }));
    setCustomColorName('');
  };

  const handleRemoveColor = (index: number) => {
    setProductForm(prev => ({
      ...prev,
      colors: prev.colors.filter((_, i) => i !== index)
    }));
  };

  const handleAddImage = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    setProductForm(prev => ({
      ...prev,
      images: [...prev.images, trimmed]
    }));
    setNewImageUrl('');
  };

  const handleRemoveImage = (index: number) => {
    if (productForm.images.length <= 1) {
      showToast('Every royal garment must have at least one image.', true);
      return;
    }
    setProductForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleUploadProductPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImagePct(0);
    try {
      const url = await uploadImageAsset(file, 'products', (pct) => setUploadingImagePct(pct));
      setProductForm(prev => ({ ...prev, images: [...prev.images, url] }));
      showToast('Garment photo uploaded to Firebase Storage!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Firebase Storage upload failed.', true);
    } finally {
      setUploadingImagePct(null);
      e.target.value = '';
    }
  };

  const handleSetCoverImage = (index: number) => {
    if (index === 0) return;
    setProductForm(prev => {
      const selected = prev.images[index];
      const remaining = prev.images.filter((_, i) => i !== index);
      return {
        ...prev,
        images: [selected, ...remaining]
      };
    });
    showToast('Cover photo updated to primary position!');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.productName.trim()) {
      showToast('Please enter a garment title.', true);
      return;
    }

    const productPayload = {
      productName: productForm.productName.trim(),
      description: productForm.description.trim(),
      department: productForm.department,
      category: productForm.category.trim(),
      price: Number(productForm.price),
      originalPrice: Number(productForm.originalPrice),
      discount: Number(productForm.discount),
      stock: Number(productForm.stock),
      sizes: productForm.sizes.length ? productForm.sizes : ['Standard'],
      colors: productForm.colors.length ? productForm.colors : [{ name: 'Royal Maroon', hex: '#8B112B' }],
      images: productForm.images.length ? productForm.images : ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80'],
      fabric: productForm.fabric.trim(),
      occasion: productForm.occasion.trim(),
      workTechnique: productForm.workTechnique.trim(),
      dispatchWindow: productForm.dispatchWindow.trim(),
      careInstructions: productForm.careInstructions.trim(),
      isWeddingSpecial: productForm.isWeddingSpecial,
      isNewArrival: productForm.isNewArrival,
      isBestSeller: productForm.isBestSeller,
      featured: productForm.featured,
      fulfillmentType: productForm.fulfillmentType || 'own_inventory',
      supplierId: productForm.fulfillmentType === 'supplier_fulfilled' ? (productForm.supplierId || '') : '',
      vendorId: '',
      status: productForm.status || 'active',
      rating: 5.0,
      reviewsCount: 12
    };

    try {
      if (editingProductId) {
        await updateProduct(editingProductId, productPayload);
        showToast(`Saved updates for "${productPayload.productName}"`);
      } else {
        await createProduct(productPayload);
        showToast(`Created new dress "${productPayload.productName}"`);
      }
      setIsProductModalOpen(false);
      await loadData();
      await onRefreshCatalog();
    } catch (err) {
      showToast('Error saving dress to Firestore: ' + (err instanceof Error ? err.message : String(err)), true);
    }
  };

  const handleDeleteProduct = (id: string) => {
    const prod = products.find(p => p.id === id);
    setConfirmDialog({
      title: 'Delete Ceremonial Garment',
      message: `Are you sure you want to permanently remove "${prod?.productName || 'this dress'}" from Firestore?`,
      onConfirm: async () => {
        try {
          await deleteProduct(id);
          setProducts(prev => prev.filter(p => p.id !== id));
          await onRefreshCatalog();
          showToast('Garment deleted from catalog');
        } catch (err) {
          showToast('Failed to delete product: ' + (err instanceof Error ? err.message : String(err)), true);
        }
      },
    });
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, status);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, orderStatus: status } : o));
      showToast(`Order status updated to ${status}`);
    } catch (err) {
      showToast('Failed to update status: ' + (err instanceof Error ? err.message : String(err)), true);
    }
  };

  const handleSeedCatalog = () => {
    setConfirmDialog({
      title: 'Seed Royal Couture Catalog',
      message: 'This will add the curated 24 luxury garments across Men, Women, Boys, and Girls into Firestore.',
      onConfirm: async () => {
        setSeedingLoading(true);
        try {
          const seeded = await seedInitialProducts();
          setProducts(prev => [...seeded, ...prev]);
          await onRefreshCatalog();
          showToast(`Luxury catalog seeded with ${seeded.length} royal items!`);
        } catch (e) {
          showToast('Catalog seed failed: ' + (e instanceof Error ? e.message : String(e)), true);
        } finally {
          setSeedingLoading(false);
        }
      },
    });
  };

  // Filtered & Sorted Products for Catalog Management
  const filteredProducts = products
    .filter(p => {
      if (productSearch) {
        const query = productSearch.toLowerCase();
        const matchesName = p.productName.toLowerCase().includes(query);
        const matchesCategory = p.category?.toLowerCase().includes(query);
        const matchesFabric = p.fabric?.toLowerCase().includes(query);
        if (!matchesName && !matchesCategory && !matchesFabric) return false;
      }
      if (departmentFilter !== 'all' && p.department !== departmentFilter) return false;
      if (stockFilter === 'inStock' && p.stock <= 0) return false;
      if (stockFilter === 'lowStock' && (p.stock > 5 || p.stock <= 0)) return false;
      if (stockFilter === 'outOfStock' && p.stock > 0) return false;
      if (tagFilter === 'wedding' && !p.isWeddingSpecial) return false;
      if (tagFilter === 'bestSeller' && !p.isBestSeller) return false;
      if (tagFilter === 'newArrival' && !p.isNewArrival) return false;
      if (tagFilter === 'featured' && !p.featured) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'priceAsc') return a.price - b.price;
      if (sortBy === 'priceDesc') return b.price - a.price;
      if (sortBy === 'stockAsc') return a.stock - b.stock;
      if (sortBy === 'nameAsc') return a.productName.localeCompare(b.productName);
      return 0;
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Toast Alert Banner */}
      {toastState && (
        <div className={`fixed top-24 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl border-2 shadow-2xl animate-fade-in ${
          toastState.isError
            ? 'bg-red-900 text-white border-red-400'
            : 'bg-[#8B112B] text-[#FFF9F0] border-[#D4AF70]'
        }`}>
          {toastState.isError ? (
            <AlertCircle className="w-5 h-5 text-red-200 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-[#D4AF70] shrink-0" />
          )}
          <span className="text-xs font-bold">{toastState.text}</span>
        </div>
      )}

      {/* In-App Confirmation Modal (replaces browser confirm) */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-[#FFF9F0] dark:bg-[#160C10] border-2 border-[#D4AF70]/60 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="font-royal text-lg font-bold text-[#8B112B] dark:text-[#D4AF70]">
              {confirmDialog.title}
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              {confirmDialog.message}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 text-xs font-bold text-gray-700 dark:text-gray-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  await fn();
                }}
                className="px-4 py-2 rounded-xl bg-[#8B112B] text-white text-xs font-bold hover:bg-[#A81B3A]"
              >
                Confirm Action
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Admin Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#200B13] via-[#350F1E] to-[#171414] text-[#FFF9F0] border-2 border-[#D4AF70] shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#8B112B] text-[#D4AF70] flex items-center justify-center border border-[#D4AF70]/60 shadow-lg">
            <Crown className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-royal text-2xl font-bold tracking-wide">Royal Threads Command Center</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF70] text-[#171414] font-black text-[10px] uppercase shadow-sm">
                Admin
              </span>
            </div>
            <p className="text-xs text-[#EDE1D0]/80 mt-0.5">
              Live inventory management, order processing, and customer registries
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            disabled={loading}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#FFF9F0] text-xs font-bold transition flex items-center gap-1.5"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            onClick={handleSeedCatalog}
            disabled={seedingLoading}
            className="px-4 py-2.5 rounded-xl foam-button-gold text-[#171414] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${seedingLoading ? 'animate-spin' : ''}`} />
            <span>Seed Royal Catalog</span>
          </button>
        </div>
      </div>

      {/* Stats Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm foam-card">
          <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">Total Outfits</span>
          <p className="text-2xl font-black text-[#8B112B] dark:text-[#E84A6A] mt-1">{products.length}</p>
          <span className="text-[10px] text-gray-400">In 4 departments</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm foam-card">
          <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">Total Orders</span>
          <p className="text-2xl font-black text-[#171414] dark:text-[#FFF9F0] mt-1">{orders.length}</p>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">{pendingOrdersCount} to process</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm foam-card">
          <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">Total Revenue</span>
          <p className="text-2xl font-black text-[#8B112B] dark:text-[#E84A6A] mt-1">₹{totalRevenue.toLocaleString('en-IN')}</p>
          <span className="text-[10px] text-gray-400">Net verified sales</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm foam-card">
          <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">Patrons</span>
          <p className="text-2xl font-black text-[#171414] dark:text-[#FFF9F0] mt-1">{uniqueCustomersCount || 1}</p>
          <span className="text-[10px] text-gray-400">Registered customers</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm foam-card col-span-2 lg:col-span-1">
          <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider block">Low Stock Vault</span>
          <p className="text-2xl font-black text-amber-600 dark:text-amber-300 mt-1">{lowStockCount}</p>
          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">Garments &lt; 5 units</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#D4AF70]/40 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition shrink-0 ${
            activeTab === 'overview'
              ? 'border-[#8B112B] text-[#8B112B] dark:border-[#E84A6A] dark:text-[#E84A6A]'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          Storefront Overview
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition shrink-0 ${
            activeTab === 'products'
              ? 'border-[#8B112B] text-[#8B112B] dark:border-[#E84A6A] dark:text-[#E84A6A]'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          Products Catalog ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition shrink-0 ${
            activeTab === 'orders'
              ? 'border-[#8B112B] text-[#8B112B] dark:border-[#E84A6A] dark:text-[#E84A6A]'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          Customer Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('customers')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition shrink-0 ${
            activeTab === 'customers'
              ? 'border-[#8B112B] text-[#8B112B] dark:border-[#E84A6A] dark:text-[#E84A6A]'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          Patrons Registry
        </button>
        <button
          onClick={() => setActiveTab('suppliers')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition shrink-0 ${
            activeTab === 'suppliers'
              ? 'border-[#8B112B] text-[#8B112B] dark:border-[#E84A6A] dark:text-[#E84A6A]'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          Suppliers Vault ({suppliers.length})
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition shrink-0 ${
            activeTab === 'settings'
              ? 'border-[#8B112B] text-[#8B112B] dark:border-[#E84A6A] dark:text-[#E84A6A]'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          Store Configuration
        </button>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Quick Actions */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-4 foam-card">
              <h3 className="font-royal text-base font-bold text-[#8B112B] dark:text-[#E84A6A]">Administrative Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <button
                  onClick={handleOpenAddProduct}
                  className="p-3.5 rounded-2xl bg-[#8B112B] text-white font-bold flex items-center justify-center gap-2 hover:bg-[#A81B3A] transition shadow"
                >
                  <Plus className="w-4 h-4 text-[#D4AF70]" /> Add New Outfit
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="p-3.5 rounded-2xl bg-[#EDE1D0] dark:bg-[#200D15] text-[#8B112B] dark:text-[#E84A6A] font-bold flex items-center justify-center gap-2 hover:bg-[#EDE1D0]/80 transition shadow-sm"
                >
                  <Package className="w-4 h-4" /> Manage Orders
                </button>
                <button
                  onClick={() => onNavigate('/')}
                  className="p-3.5 rounded-2xl border border-[#D4AF70]/50 text-gray-800 dark:text-gray-200 font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition"
                >
                  <Eye className="w-4 h-4" /> View Storefront
                </button>
                <button
                  onClick={handleSeedCatalog}
                  disabled={seedingLoading}
                  className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 text-amber-900 dark:text-amber-300 font-bold flex items-center justify-center gap-2 hover:bg-amber-100 transition"
                >
                  <RefreshCw className="w-4 h-4 text-amber-700 dark:text-amber-400" /> Re-seed Catalog
                </button>
              </div>
            </div>

            {/* Low Stock Watchlist */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-4 foam-card">
              <h3 className="font-royal text-base font-bold text-[#8B112B] dark:text-[#E84A6A]">Vault Low-Stock Alerts</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {products.filter(p => p.stock < 10).map(prod => (
                  <div key={prod.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#FFF9F0] dark:bg-[#200D15] text-xs">
                    <span className="font-bold text-gray-900 dark:text-gray-100 truncate max-w-[200px]">{prod.productName}</span>
                    <span className={`font-bold px-2 py-0.5 rounded ${prod.stock < 5 ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300' : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'}`}>
                      {prod.stock} units
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          {/* Top Search & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search by outfit name, category, fabric..."
                className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl bg-white dark:bg-[#160C10] border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A] shadow-sm"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleOpenAddProduct}
                className="px-5 py-2.5 rounded-xl foam-button-primary text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow"
              >
                <Plus className="w-4 h-4 text-[#D4AF70]" /> Add New Outfit
              </button>
            </div>
          </div>

          {/* Catalog Filter & Sort Bar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              
              {/* Department Pills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mr-1">Department:</span>
                {(['all', 'men', 'women', 'boys', 'girls'] as const).map(dep => (
                  <button
                    key={dep}
                    onClick={() => setDepartmentFilter(dep)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition ${
                      departmentFilter === dep
                        ? 'bg-[#8B112B] text-white shadow-sm'
                        : 'bg-[#FFF9F0] dark:bg-[#200D15] text-gray-700 dark:text-gray-300 hover:border-[#D4AF70] border border-transparent'
                    }`}
                  >
                    {dep === 'all' ? 'All Depts' : dep}
                  </button>
                ))}
              </div>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-2.5 py-1 rounded-lg border border-[#D4AF70]/50 bg-[#FFF9F0] dark:bg-[#200D15] text-xs font-bold text-gray-800 dark:text-gray-200 focus:outline-none"
                >
                  <option value="newest">Newest First</option>
                  <option value="priceAsc">Price: Low to High</option>
                  <option value="priceDesc">Price: High to Low</option>
                  <option value="stockAsc">Stock: Lowest First</option>
                  <option value="nameAsc">Alphabetical (A-Z)</option>
                </select>
              </div>
            </div>

            {/* Secondary Filter Line (Stock status & Tags) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mr-1">Stock Status:</span>
                {[
                  { key: 'all', label: 'All Vault' },
                  { key: 'inStock', label: 'In Stock' },
                  { key: 'lowStock', label: 'Low Stock (<5)' },
                  { key: 'outOfStock', label: 'Out of Stock' }
                ].map(item => (
                  <button
                    key={item.key}
                    onClick={() => setStockFilter(item.key as any)}
                    className={`px-2.5 py-0.5 rounded text-[11px] font-semibold transition ${
                      stockFilter === item.key
                        ? 'bg-[#D4AF70] text-[#171414] font-black'
                        : 'bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mr-1">Highlight Tag:</span>
                {[
                  { key: 'all', label: 'All' },
                  { key: 'wedding', label: '👑 Wedding' },
                  { key: 'bestSeller', label: '🔥 Best Seller' },
                  { key: 'newArrival', label: '✨ New' },
                  { key: 'featured', label: '💎 Featured' }
                ].map(item => (
                  <button
                    key={item.key}
                    onClick={() => setTagFilter(item.key as any)}
                    className={`px-2.5 py-0.5 rounded text-[11px] font-semibold transition ${
                      tagFilter === item.key
                        ? 'bg-[#8B112B] text-white font-bold'
                        : 'bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <span className="text-[11px] text-gray-400 font-semibold">
                Showing {filteredProducts.length} of {products.length} garments
              </span>
            </div>
          </div>

          {/* Enriched Products Table */}
          <div className="overflow-x-auto rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-md">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#EDE1D0] dark:bg-[#2A1520] text-[#8B112B] dark:text-[#E84A6A] font-royal border-b border-[#D4AF70]/40">
                  <th className="p-3.5 font-bold min-w-[220px]">Garment & Spec</th>
                  <th className="p-3.5 font-bold">Dept</th>
                  <th className="p-3.5 font-bold min-w-[140px]">Price & Promo</th>
                  <th className="p-3.5 font-bold min-w-[130px]">Vault Stock</th>
                  <th className="p-3.5 font-bold min-w-[180px]">Storefront Highlights</th>
                  <th className="p-3.5 font-bold text-right min-w-[140px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500 dark:text-gray-400">
                      No ceremonial garments match your active filters. Try clearing filters or search query.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map(prod => (
                    <tr key={prod.id} className="hover:bg-[#FFF9F0]/60 dark:hover:bg-[#200D15]/60 transition">
                      
                      {/* Image & Title & Fabric */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <SafeImage
                            src={resolveProductImage(prod, 0)}
                            fallbackSrc={resolveDepartmentFallbackImage(prod.department)}
                            alt={prod.productName}
                            loading="lazy"
                            className="w-12 h-16 rounded-xl object-cover shrink-0 shadow-sm border border-[#D4AF70]/40"
                          />
                          <div className="min-w-0">
                            <button
                              onClick={() => handleOpenEditProduct(prod)}
                              className="font-bold text-gray-900 dark:text-gray-100 hover:text-[#8B112B] dark:hover:text-[#E84A6A] text-left block truncate max-w-xs transition"
                              title="Click to edit garment"
                            >
                              {prod.productName}
                            </button>
                            <span className="text-[11px] text-[#8B112B] dark:text-[#E84A6A] block font-medium">
                              {prod.category}
                            </span>
                            <span className="text-[10px] text-gray-400 truncate block max-w-[200px]">
                              {prod.fabric || 'Royal Silk'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Department */}
                      <td className="p-3.5 capitalize font-semibold text-gray-700 dark:text-gray-300">
                        <span className="px-2 py-0.5 rounded-full bg-[#EDE1D0] dark:bg-[#2A1520] text-[#8B112B] dark:text-[#E84A6A] font-bold text-[10px]">
                          {prod.department}
                        </span>
                      </td>

                      {/* Pricing & Instant Promo Tool */}
                      <td className="p-3.5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-gray-900 dark:text-gray-100">
                              ₹{prod.price.toLocaleString('en-IN')}
                            </span>
                            {prod.originalPrice > prod.price && (
                              <span className="line-through text-gray-400 text-[10px]">
                                ₹{prod.originalPrice.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>

                          {/* Quick Discount Popover Trigger */}
                          <div className="relative inline-block">
                            <button
                              onClick={() => setActiveQuickDiscountId(activeQuickDiscountId === prod.id ? null : prod.id)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 text-[10px] font-bold hover:bg-amber-100 transition"
                              title="Quick discount applicator"
                            >
                              <Percent className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                              {prod.discount ? `${prod.discount}% OFF` : 'Set Promo %'}
                              <ChevronDown className="w-2.5 h-2.5" />
                            </button>

                            {activeQuickDiscountId === prod.id && (
                              <div className="absolute left-0 mt-1 z-30 w-44 p-2 bg-white dark:bg-[#160C10] rounded-xl border border-[#D4AF70] shadow-xl space-y-1">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block px-1">
                                  Quick Discount %
                                </span>
                                <div className="grid grid-cols-3 gap-1">
                                  {[10, 15, 20, 25, 30, 40].map(pct => (
                                    <button
                                      key={pct}
                                      onClick={() => handleQuickApplyDiscount(prod.id, pct)}
                                      className="px-1.5 py-1 rounded bg-[#FFF9F0] dark:bg-[#200D15] hover:bg-[#8B112B] hover:text-white text-gray-800 dark:text-gray-200 text-[10px] font-bold transition text-center"
                                    >
                                      {pct}%
                                    </button>
                                  ))}
                                </div>
                                <div className="pt-1 border-t border-gray-100 dark:border-zinc-800 flex gap-1">
                                  <button
                                    onClick={() => handleQuickApplyDiscount(prod.id, 50)}
                                    className="flex-1 py-1 rounded bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-[10px] font-bold"
                                  >
                                    50% Half
                                  </button>
                                  <button
                                    onClick={() => handleQuickApplyDiscount(prod.id, 0)}
                                    className="flex-1 py-1 rounded bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400 text-[10px] font-bold"
                                  >
                                    Clear
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Vault Stock with Quick Inline Steppers */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleQuickStockChange(prod.id, -1)}
                            disabled={prod.stock <= 0}
                            className="w-6 h-6 rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-gray-300 font-bold flex items-center justify-center transition disabled:opacity-30"
                            title="Decrease vault stock by 1"
                          >
                            -
                          </button>
                          <span className={`px-2 py-0.5 rounded font-black text-xs min-w-[36px] text-center ${
                            prod.stock <= 0 
                              ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300' 
                              : prod.stock < 5 
                              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300' 
                              : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                          }`}>
                            {prod.stock}
                          </span>
                          <button
                            onClick={() => handleQuickStockChange(prod.id, 1)}
                            className="w-6 h-6 rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-gray-300 font-bold flex items-center justify-center transition"
                            title="Increase vault stock by 1"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-[10px] text-gray-400 block mt-0.5">
                          {prod.stock <= 0 ? 'Out of Stock' : prod.stock < 5 ? 'Critical Alert' : 'Available in Vault'}
                        </span>
                      </td>

                      {/* Storefront One-Click Badges */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            onClick={() => handleQuickToggleFlag(prod.id, 'isWeddingSpecial')}
                            className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition ${
                              prod.isWeddingSpecial
                                ? 'bg-[#8B112B] text-white shadow-xs'
                                : 'bg-gray-100 dark:bg-zinc-800/80 text-gray-400 hover:text-gray-700'
                            }`}
                            title="Toggle Wedding Special"
                          >
                            👑 Wedding
                          </button>

                          <button
                            onClick={() => handleQuickToggleFlag(prod.id, 'isBestSeller')}
                            className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition ${
                              prod.isBestSeller
                                ? 'bg-amber-500 text-[#171414] shadow-xs'
                                : 'bg-gray-100 dark:bg-zinc-800/80 text-gray-400 hover:text-gray-700'
                            }`}
                            title="Toggle Best Seller"
                          >
                            🔥 Best
                          </button>

                          <button
                            onClick={() => handleQuickToggleFlag(prod.id, 'isNewArrival')}
                            className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition ${
                              prod.isNewArrival
                                ? 'bg-emerald-700 text-white shadow-xs'
                                : 'bg-gray-100 dark:bg-zinc-800/80 text-gray-400 hover:text-gray-700'
                            }`}
                            title="Toggle New Arrival"
                          >
                            ✨ New
                          </button>

                          <button
                            onClick={() => handleQuickToggleFlag(prod.id, 'featured')}
                            className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition ${
                              prod.featured
                                ? 'bg-[#D4AF70] text-[#171414] shadow-xs font-black'
                                : 'bg-gray-100 dark:bg-zinc-800/80 text-gray-400 hover:text-gray-700'
                            }`}
                            title="Toggle Featured Garment"
                          >
                            💎 Star
                          </button>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditProduct(prod)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#8B112B] hover:bg-[#A81B3A] text-white text-[11px] font-bold transition flex items-center gap-1 shadow-xs"
                            title="Edit all dress specifications"
                          >
                            <Edit3 className="w-3 h-3 text-[#D4AF70]" />
                            <span>Edit</span>
                          </button>

                          <button
                            onClick={() => handleDuplicateProduct(prod)}
                            className="p-1.5 rounded-lg bg-[#EDE1D0] dark:bg-[#2A1520] hover:bg-[#D4AF70] text-[#8B112B] dark:text-[#E84A6A] transition"
                            title="Duplicate/Clone this garment"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="p-1.5 rounded-lg bg-red-100 dark:bg-red-950/60 hover:bg-red-200 text-red-700 dark:text-red-300 transition"
                            title="Delete Garment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['all', 'Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(st => (
              <button
                key={st}
                onClick={() => setOrderFilter(st)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition capitalize ${
                  orderFilter === st
                    ? 'bg-[#8B112B] text-white shadow-sm'
                    : 'bg-white dark:bg-[#160C10] border border-[#D4AF70]/40 text-gray-700 dark:text-gray-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {orders
              .filter(o => orderFilter === 'all' || o.orderStatus === orderFilter)
              .map(order => (
                <div key={order.id} className="p-5 rounded-2xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-3 foam-card">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-100 dark:border-zinc-800">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#8B112B] dark:text-[#E84A6A]">{order.orderNumber}</span>
                      <span className="text-gray-400 text-xs ml-2">by {order.customerName} ({order.customerEmail})</span>
                    </div>

                    {/* Status Dropdown */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400 font-semibold">Change Status:</span>
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                        className="px-2.5 py-1 rounded-lg border border-[#D4AF70]/50 bg-[#FFF9F0] dark:bg-[#200D15] text-xs font-bold text-[#8B112B] dark:text-[#E84A6A] focus:outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 font-medium">Items: {order.items.map(i => `${i.productName} (${i.size}) x${i.quantity}`).join(', ')}</p>
                      <p className="text-gray-400 text-[11px] mt-0.5">Ship to: {order.shippingAddress.addressLine}, {order.shippingAddress.city}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-sm text-[#8B112B] dark:text-[#E84A6A]">₹{order.finalTotal.toLocaleString('en-IN')}</span>
                      <span className="block text-[10px] text-gray-400 uppercase">{order.paymentMethod === 'cod' ? 'COD' : 'PREPAID'}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* SUPPLIERS TAB (Strictly Admin-Only) */}
      {activeTab === 'suppliers' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-gray-500">Loading Suppliers...</div>}>
          <SuppliersPanel onToast={showToast} onSuppliersLoaded={setSuppliers} />
        </Suspense>
      )}

      {/* STORE CONFIGURATION TAB */}
      {activeTab === 'settings' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-gray-500">Loading Store Settings...</div>}>
          <StoreConfigPanel onToast={showToast} />
        </Suspense>
      )}

      {/* CUSTOMERS TAB */}
      {activeTab === 'customers' && (
        <div className="space-y-4">
          <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm foam-card">
            <h3 className="font-royal text-base font-bold text-[#8B112B] dark:text-[#E84A6A] mb-4">Patron Directory</h3>
            <div className="space-y-3">
              {Array.from(new Set(orders.map(o => o.customerEmail))).map((email, idx) => {
                const customerOrder = orders.find(o => o.customerEmail === email);
                return (
                  <div key={idx} className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FFF9F0] dark:bg-[#200D15] border border-[#EDE1D0] dark:border-[#2A1520] text-xs">
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-gray-100">{customerOrder?.customerName || 'Royal Patron'}</h4>
                      <p className="text-gray-500 dark:text-gray-400">{email} • Phone: +91 {customerOrder?.customerPhone}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold text-[11px]">
                      Active Patron
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* LUXURY DRESS UPDATE & MANAGEMENT MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
          <div className="relative w-full max-w-3xl bg-[#FFF9F0] dark:bg-[#160C10] rounded-3xl shadow-2xl border-2 border-[#D4AF70]/60 overflow-hidden flex flex-col max-h-[92vh]">
            
            {/* Modal Header */}
            <div className="p-5 bg-gradient-to-r from-[#350F1E] via-[#5E0619] to-[#8B112B] text-[#FFF9F0] border-b border-[#D4AF70]/40 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF70] text-[#171414] flex items-center justify-center font-bold shadow">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-royal font-bold text-base sm:text-lg text-[#FFF9F0] flex items-center gap-2">
                    {editingProductId ? 'Update Garment Specifications' : 'Add New Ceremonial Outfit'}
                  </h3>
                  <p className="text-[11px] text-[#EDE1D0]/80">
                    {editingProductId ? `Catalog ID: ${editingProductId} • ${productForm.productName || 'Royal Dress'}` : 'Curate a new masterpiece for the Royal Threads collection'}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsProductModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Tab Nav */}
            <div className="flex border-b border-[#D4AF70]/30 bg-[#EDE1D0]/50 dark:bg-[#200D15] px-4 overflow-x-auto gap-2 shrink-0">
              {[
                { id: 'pricing', label: 'Pricing & Stock', icon: Sliders },
                { id: 'tailoring', label: 'Fabric & Craft', icon: Scissors },
                { id: 'attributes', label: 'Sizes & Colors', icon: Palette },
                { id: 'images', label: 'Image Gallery', icon: ImageIcon },
                { id: 'description', label: 'Story & Description', icon: Layers }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = modalTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setModalTab(tab.id as any)}
                    className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-1.5 transition shrink-0 ${
                      isActive
                        ? 'border-[#8B112B] dark:border-[#E84A6A] text-[#8B112B] dark:text-[#E84A6A] bg-white/40 dark:bg-white/5'
                        : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
              
              {/* TAB 1: PRICING & INVENTORY */}
              {modalTab === 'pricing' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Title */}
                    <div className="sm:col-span-2">
                      <label className="font-bold text-gray-800 dark:text-gray-200 block mb-1">
                        Garment Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={productForm.productName}
                        onChange={(e) => setProductForm({ ...productForm, productName: e.target.value })}
                        placeholder="e.g. Maharaja Royal Crimson Zardozi Sherwani"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A] font-semibold text-sm"
                      />
                    </div>

                    {/* Department */}
                    <div>
                      <label className="font-bold text-gray-800 dark:text-gray-200 block mb-1">Department</label>
                      <select
                        value={productForm.department}
                        onChange={(e) => setProductForm({ ...productForm, department: e.target.value as Department })}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
                      >
                        <option value="men">Men's Wedding Collection</option>
                        <option value="women">Women's Bridal Collection</option>
                        <option value="boys">Boys' Festive & Wedding</option>
                        <option value="girls">Girls' Royal Festive</option>
                      </select>
                    </div>

                    {/* Category */}
                    <div>
                      <label className="font-bold text-gray-800 dark:text-gray-200 block mb-1">Category</label>
                      <input
                        type="text"
                        required
                        value={productForm.category}
                        onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                        placeholder="e.g. Designer Sherwani"
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
                      />
                    </div>

                    {/* Quick Category Presets */}
                    <div className="sm:col-span-2">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1.5">
                        Category Presets:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          'Designer Sherwani',
                          'Bridal Lehenga',
                          'Banarasi Silk Saree',
                          'Jodhpuri Bandhgala',
                          'Anarkali Suit',
                          'Kurta Pajama Set',
                          'Indo-Western Tuxedo',
                          'Royal Ghagra',
                          'Pathani Suit'
                        ].map(preset => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setProductForm({ ...productForm, category: preset })}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                              productForm.category === preset
                                ? 'bg-[#8B112B] text-white border-[#8B112B]'
                                : 'bg-white dark:bg-[#200D15] text-gray-700 dark:text-gray-300 border-gray-200 dark:border-zinc-800 hover:border-[#D4AF70]'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Pricing Grid */}
                    <div className="sm:col-span-2 p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-royal font-bold text-[#8B112B] dark:text-[#E84A6A] text-xs uppercase tracking-wider">
                          Royal Pricing Structure
                        </span>
                        {productForm.originalPrice > productForm.price && (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold text-[11px]">
                            Patrons Save ₹{(productForm.originalPrice - productForm.price).toLocaleString('en-IN')} ({productForm.discount}% OFF)
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Original MRP (₹)</label>
                          <input
                            type="number"
                            min="0"
                            required
                            value={productForm.originalPrice}
                            onChange={(e) => handleOriginalPriceChange(Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white font-bold"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Selling Price (₹)</label>
                          <input
                            type="number"
                            min="0"
                            required
                            value={productForm.price}
                            onChange={(e) => handlePriceChange(Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-[#8B112B] dark:text-[#E84A6A] font-black text-sm"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Discount %</label>
                          <input
                            type="number"
                            min="0"
                            max="90"
                            value={productForm.discount}
                            onChange={(e) => handleDiscountChange(Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white font-bold"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Stock in Vault */}
                    <div>
                      <label className="font-bold text-gray-800 dark:text-gray-200 block mb-1">Units in Vault</label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={productForm.stock}
                        onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white font-bold"
                      />
                    </div>

                    {/* Quick Stock Presets */}
                    <div className="flex flex-col justify-end">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1.5">
                        Stock Presets:
                      </span>
                      <div className="flex gap-2">
                        {[5, 10, 20, 50].map(cnt => (
                          <button
                            key={cnt}
                            type="button"
                            onClick={() => setProductForm({ ...productForm, stock: cnt })}
                            className="px-2.5 py-1.5 rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-[#D4AF70] hover:text-[#171414] text-gray-700 dark:text-gray-300 font-bold text-[11px] transition"
                          >
                            {cnt} pcs
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Badges / Storefront Flags */}
                    <div className="sm:col-span-2 pt-2 border-t border-gray-200 dark:border-zinc-800">
                      <label className="font-bold text-gray-800 dark:text-gray-200 block mb-2">
                        Storefront Promotional Badges
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { key: 'isWeddingSpecial', label: 'Wedding Special', emoji: '👑' },
                          { key: 'isBestSeller', label: 'Best Seller', emoji: '🔥' },
                          { key: 'isNewArrival', label: 'New Arrival', emoji: '✨' },
                          { key: 'featured', label: 'Featured Outfit', emoji: '💎' }
                        ].map(item => {
                          const isChecked = (productForm as any)[item.key];
                          return (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() => setProductForm({ ...productForm, [item.key]: !isChecked })}
                              className={`p-2.5 rounded-xl border text-left font-bold flex items-center justify-between transition ${
                                isChecked
                                  ? 'bg-[#8B112B] text-white border-[#8B112B] shadow-sm'
                                  : 'bg-white dark:bg-[#200D15] text-gray-600 dark:text-gray-400 border-gray-200 dark:border-zinc-800'
                              }`}
                            >
                              <span>{item.emoji} {item.label}</span>
                              <div className={`w-4 h-4 rounded-full flex items-center justify-center ${isChecked ? 'bg-[#D4AF70] text-[#171414]' : 'bg-gray-200 dark:bg-zinc-700'}`}>
                                {isChecked && <Check className="w-2.5 h-2.5" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Flexible Fulfillment & Listing Status */}
                    <div className="sm:col-span-2 p-4 rounded-2xl bg-white dark:bg-[#200D15] border border-[#D4AF70]/40 space-y-3">
                      <span className="font-royal font-bold text-[#8B112B] dark:text-[#E84A6A] text-xs uppercase tracking-wider block">
                        Fulfillment Architecture & Visibility
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Fulfillment Type</label>
                          <select
                            value={productForm.fulfillmentType}
                            onChange={(e) => setProductForm({ ...productForm, fulfillmentType: e.target.value as FulfillmentType })}
                            className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#160C10] text-gray-900 dark:text-white font-semibold"
                          >
                            <option value="own_inventory">Own Inventory (Active)</option>
                            <option
                              value="supplier_fulfilled"
                              disabled={!settings.allowSupplierFulfillment || settings.businessModel === 'single_store'}
                            >
                              Supplier Dropship {!settings.allowSupplierFulfillment ? '(Enable in Store Config)' : ''}
                            </option>
                            <option value="vendor_fulfilled" disabled>
                              Vendor Marketplace (Staged / Inactive)
                            </option>
                          </select>
                        </div>

                        <div>
                          <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Supplier Reference</label>
                          <select
                            disabled={productForm.fulfillmentType !== 'supplier_fulfilled'}
                            value={productForm.supplierId}
                            onChange={(e) => setProductForm({ ...productForm, supplierId: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#160C10] text-gray-900 dark:text-white disabled:opacity-50"
                          >
                            <option value="">None (Own Atelier)</option>
                            {suppliers.map(s => (
                              <option key={s.id} value={s.id}>{s.supplierName}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Visibility Status</label>
                          <select
                            value={productForm.status}
                            onChange={(e) => setProductForm({ ...productForm, status: e.target.value as ProductStatus })}
                            className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#160C10] text-gray-900 dark:text-white font-semibold"
                          >
                            <option value="active">Active (Live in Storefront)</option>
                            <option value="draft">Draft (Admin Only)</option>
                            <option value="archived">Archived (Hidden)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* TAB 2: FABRIC & CRAFTSMANSHIP */}
              {modalTab === 'tailoring' && (
                <div className="space-y-4">
                  {/* Fabric */}
                  <div>
                    <label className="font-bold text-gray-800 dark:text-gray-200 block mb-1">
                      Fabric & Weave Type
                    </label>
                    <input
                      type="text"
                      value={productForm.fabric}
                      onChange={(e) => setProductForm({ ...productForm, fabric: e.target.value })}
                      placeholder="e.g. Pure Raw Silk with Gold Zari"
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[
                        'Pure Raw Silk with Zardozi Work',
                        'Banarasi Katan Silk with Gold Zari',
                        'Handloom Chanderi with Resham Weave',
                        'Heavy Royal Velvet & Brocade',
                        'Pure Mulberry Tussar Silk',
                        'Georgette with Mirror & Mukaish'
                      ].map(fab => (
                        <button
                          key={fab}
                          type="button"
                          onClick={() => setProductForm({ ...productForm, fabric: fab })}
                          className="px-2 py-0.5 rounded text-[10px] bg-gray-100 dark:bg-zinc-800 hover:border-[#D4AF70] border border-transparent text-gray-700 dark:text-gray-300 font-medium"
                        >
                          {fab}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Work Technique */}
                  <div>
                    <label className="font-bold text-gray-800 dark:text-gray-200 block mb-1">
                      Embroidery & Work Technique
                    </label>
                    <input
                      type="text"
                      value={productForm.workTechnique}
                      onChange={(e) => setProductForm({ ...productForm, workTechnique: e.target.value })}
                      placeholder="e.g. Handcrafted Zardozi with Bullion Wire"
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[
                        'Handcrafted Zardozi with Bullion Wire',
                        'Lucknowi Chikankari & Mukaish',
                        'Rajasthani Gotta Patti & Cutdana',
                        'Intricate Resham Threadwork',
                        'Hand-Beaded Pearls & Dabka'
                      ].map(work => (
                        <button
                          key={work}
                          type="button"
                          onClick={() => setProductForm({ ...productForm, workTechnique: work })}
                          className="px-2 py-0.5 rounded text-[10px] bg-gray-100 dark:bg-zinc-800 hover:border-[#D4AF70] border border-transparent text-gray-700 dark:text-gray-300 font-medium"
                        >
                          {work}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Occasion */}
                  <div>
                    <label className="font-bold text-gray-800 dark:text-gray-200 block mb-1">Occasion</label>
                    <input
                      type="text"
                      value={productForm.occasion}
                      onChange={(e) => setProductForm({ ...productForm, occasion: e.target.value })}
                      placeholder="e.g. Grand Wedding & Varmala"
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[
                        'Grand Wedding & Varmala',
                        'Sangeet & Mehendi Night',
                        'Royal Reception & Cocktail',
                        'Baraat & Groom Procession',
                        'Festive Celebrations'
                      ].map(occ => (
                        <button
                          key={occ}
                          type="button"
                          onClick={() => setProductForm({ ...productForm, occasion: occ })}
                          className="px-2 py-0.5 rounded text-[10px] bg-gray-100 dark:bg-zinc-800 hover:border-[#D4AF70] border border-transparent text-gray-700 dark:text-gray-300 font-medium"
                        >
                          {occ}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dispatch Window */}
                  <div>
                    <label className="font-bold text-gray-800 dark:text-gray-200 block mb-1">
                      Dispatch & Tailoring Window
                    </label>
                    <input
                      type="text"
                      value={productForm.dispatchWindow}
                      onChange={(e) => setProductForm({ ...productForm, dispatchWindow: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[
                        'Ready to Ship (24-48 Hours)',
                        'Made to Measure (7-10 Days)',
                        'Bespoke Bridal Tailoring (14-21 Days)'
                      ].map(disp => (
                        <button
                          key={disp}
                          type="button"
                          onClick={() => setProductForm({ ...productForm, dispatchWindow: disp })}
                          className="px-2 py-0.5 rounded text-[10px] bg-gray-100 dark:bg-zinc-800 hover:border-[#D4AF70] border border-transparent text-gray-700 dark:text-gray-300 font-medium"
                        >
                          {disp}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Care Instructions */}
                  <div>
                    <label className="font-bold text-gray-800 dark:text-gray-200 block mb-1">
                      Care & Storage Instructions
                    </label>
                    <input
                      type="text"
                      value={productForm.careInstructions}
                      onChange={(e) => setProductForm({ ...productForm, careInstructions: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[
                        'Professional Dry Clean Only, Store in Breathable Muslin Bag',
                        'Specialist Steam Press Only, Keep in Padded Wooden Hanger',
                        'Delicate Dry Clean, Do Not Iron Directly on Zardozi Metal Work'
                      ].map(care => (
                        <button
                          key={care}
                          type="button"
                          onClick={() => setProductForm({ ...productForm, careInstructions: care })}
                          className="px-2 py-0.5 rounded text-[10px] bg-gray-100 dark:bg-zinc-800 hover:border-[#D4AF70] border border-transparent text-gray-700 dark:text-gray-300 font-medium"
                        >
                          {care}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SIZES & COLORWAYS */}
              {modalTab === 'attributes' && (
                <div className="space-y-6">
                  
                  {/* Sizes Manager */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#200D15] border border-gray-200 dark:border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                        <Ruler className="w-4 h-4 text-[#8B112B] dark:text-[#E84A6A]" />
                        Available Sizes ({productForm.sizes.length})
                      </span>
                      <span className="text-[10px] text-gray-400">Patrons can select these sizes at checkout</span>
                    </div>

                    {/* Active Size Chips */}
                    <div className="flex flex-wrap gap-2 min-h-[36px] p-2 rounded-xl bg-[#FFF9F0] dark:bg-[#160C10] border border-[#D4AF70]/40">
                      {productForm.sizes.map((sz) => (
                        <span
                          key={sz}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#8B112B] text-[#FFF9F0] font-bold text-xs shadow-xs"
                        >
                          {sz}
                          <button
                            type="button"
                            onClick={() => handleRemoveSize(sz)}
                            className="hover:text-[#D4AF70] transition"
                            title="Remove size"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>

                    {/* Add Custom Size */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customSizeInput}
                        onChange={(e) => setCustomSizeInput(e.target.value)}
                        placeholder="Add custom size (e.g. 48, XXL, Custom Tailored)"
                        className="flex-1 px-3 py-1.5 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#160C10] text-gray-900 dark:text-white"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSize(customSizeInput);
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSize(customSizeInput)}
                        className="px-4 py-1.5 rounded-xl bg-[#8B112B] text-white font-bold hover:bg-[#A81B3A] transition"
                      >
                        Add Size
                      </button>
                    </div>

                    {/* Quick Size Presets */}
                    <div className="space-y-1.5 pt-2">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                        Apply Presets:
                      </span>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setProductForm({ ...productForm, sizes: ['36', '38', '40', '42', '44', '46'] })}
                          className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 font-semibold hover:border-[#D4AF70] border border-transparent"
                        >
                          Men's Chest (36 to 46)
                        </button>
                        <button
                          type="button"
                          onClick={() => setProductForm({ ...productForm, sizes: ['XS', 'S', 'M', 'L', 'XL', 'Free Size'] })}
                          className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 font-semibold hover:border-[#D4AF70] border border-transparent"
                        >
                          Women's Ethnic (XS to Free Size)
                        </button>
                        <button
                          type="button"
                          onClick={() => setProductForm({ ...productForm, sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'] })}
                          className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 font-semibold hover:border-[#D4AF70] border border-transparent"
                        >
                          Kids Age (2Y to 12Y)
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Colors Manager */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#200D15] border border-gray-200 dark:border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                        <Palette className="w-4 h-4 text-[#8B112B] dark:text-[#E84A6A]" />
                        Colorway Swatches ({productForm.colors.length})
                      </span>
                      <span className="text-[10px] text-gray-400">Visual swatches rendered on product card</span>
                    </div>

                    {/* Active Color Chips */}
                    <div className="flex flex-wrap gap-2 min-h-[36px] p-2 rounded-xl bg-[#FFF9F0] dark:bg-[#160C10] border border-[#D4AF70]/40">
                      {productForm.colors.map((col, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-800 text-gray-900 dark:text-white border border-gray-300 dark:border-zinc-700 font-semibold text-xs shadow-xs"
                        >
                          <span 
                            className="w-3.5 h-3.5 rounded-full border border-black/20 shadow-inner shrink-0" 
                            style={{ backgroundColor: col.hex }} 
                          />
                          <span>{col.name}</span>
                          <span className="text-[10px] text-gray-400 font-mono">{col.hex}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveColor(idx)}
                            className="text-gray-400 hover:text-red-500 transition ml-1"
                            title="Remove color"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>

                    {/* Add Custom Colorway */}
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={customColorHex}
                        onChange={(e) => setCustomColorHex(e.target.value)}
                        className="w-10 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                        title="Pick Hex Color"
                      />
                      <input
                        type="text"
                        value={customColorName}
                        onChange={(e) => setCustomColorName(e.target.value)}
                        placeholder="Color name (e.g. Imperial Ruby, Haldi Ochre)"
                        className="flex-1 px-3 py-1.5 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#160C10] text-gray-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddColor(customColorName, customColorHex)}
                        className="px-4 py-1.5 rounded-xl bg-[#8B112B] text-white font-bold hover:bg-[#A81B3A] transition"
                      >
                        Add Color
                      </button>
                    </div>

                    {/* Royal Color Presets */}
                    <div className="space-y-1.5 pt-2">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                        Royal Palette Presets:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { name: 'Imperial Maroon', hex: '#8B112B' },
                          { name: 'Champagne Gold', hex: '#D4AF70' },
                          { name: 'Emerald Green', hex: '#0F432A' },
                          { name: 'Royal Peacock Blue', hex: '#10375C' },
                          { name: 'Ivory Pearl', hex: '#FFF9F0' },
                          { name: 'Midnight Obsidian', hex: '#171414' },
                          { name: 'Rani Bridal Pink', hex: '#C2185B' },
                          { name: 'Turmeric Haldi', hex: '#E0A922' }
                        ].map(col => (
                          <button
                            key={col.name}
                            type="button"
                            onClick={() => handleAddColor(col.name, col.hex)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 text-[11px] font-medium hover:border-[#D4AF70] border border-transparent"
                          >
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: col.hex }} />
                            {col.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 4: IMAGE GALLERY */}
              {modalTab === 'images' && (
                <div className="space-y-4">
                  
                  {/* Current Gallery Grid */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-800 dark:text-gray-200">
                        Outfit Gallery ({productForm.images.length} Photos)
                      </span>
                      <span className="text-[10px] text-gray-400">
                        Drag or click "Set Cover" to change main storefront cover photo
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {productForm.images.map((url, idx) => (
                        <div 
                          key={idx}
                          className={`relative group rounded-2xl overflow-hidden border-2 shadow-sm ${
                            idx === 0 ? 'border-[#8B112B] dark:border-[#E84A6A] ring-2 ring-[#D4AF70]/50' : 'border-gray-200 dark:border-zinc-800'
                          }`}
                        >
                          <img
                            src={url}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="w-full h-36 object-cover object-top"
                          />

                          {/* Primary Cover Badge */}
                          {idx === 0 ? (
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#8B112B] text-white font-bold text-[10px] shadow">
                              👑 Primary Cover
                            </span>
                          ) : (
                            <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/60 text-white font-mono text-[9px]">
                              #{idx + 1}
                            </span>
                          )}

                          {/* Overlay Controls */}
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 p-2">
                            {idx !== 0 && (
                              <button
                                type="button"
                                onClick={() => handleSetCoverImage(idx)}
                                className="px-2 py-1 rounded bg-[#D4AF70] text-[#171414] font-bold text-[10px] hover:bg-white transition"
                              >
                                Set Cover
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              className="p-1.5 rounded bg-red-600 text-white hover:bg-red-700 transition"
                              title="Delete photo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Upload Directly to Firebase Storage */}
                  <div className="p-4 rounded-2xl bg-[#FFF9F0] dark:bg-[#200D15] border border-[#D4AF70]/50 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-[#8B112B] dark:text-[#D4AF70] block">
                          Upload Garment Photography (Firebase Storage)
                        </span>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400">
                          Supports JPG, PNG, WEBP up to 10 MB
                        </span>
                      </div>
                      <label className="px-4 py-2 rounded-xl bg-[#8B112B] text-white font-bold cursor-pointer hover:bg-[#A81B3A] flex items-center gap-1.5 shrink-0">
                        <Upload className="w-3.5 h-3.5 text-[#D4AF70]" />
                        <span>{uploadingImagePct !== null ? `Uploading ${uploadingImagePct}%` : 'Choose File'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadProductPhoto}
                          disabled={uploadingImagePct !== null}
                          className="hidden"
                        />
                      </label>
                    </div>
                    {uploadingImagePct !== null && (
                      <div className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-[#8B112B] transition-all"
                          style={{ width: `${uploadingImagePct}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Add New Image URL */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#200D15] border border-gray-200 dark:border-zinc-800 space-y-3">
                    <span className="font-bold text-gray-800 dark:text-gray-200 block">
                      Or Add High-Resolution Image URL
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={newImageUrl}
                        onChange={(e) => setNewImageUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/photo-..."
                        className="flex-1 px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#160C10] text-gray-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddImage(newImageUrl)}
                        className="px-4 py-2 rounded-xl bg-[#8B112B] text-white font-bold hover:bg-[#A81B3A] transition"
                      >
                        Add Photo
                      </button>
                    </div>

                    {/* Curated Royal Presets */}
                    <div className="space-y-1.5 pt-2 border-t border-gray-100 dark:border-zinc-800">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                        Quick Royal Image Presets:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { label: 'Royal Sherwani', url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80' },
                          { label: 'Bridal Crimson Lehenga', url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80' },
                          { label: 'Banarasi Gold Saree', url: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1000&q=80' },
                          { label: 'Junior Boy Sherwani', url: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1000&q=80' },
                          { label: 'Girls Festive Ghagra', url: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=1000&q=80' }
                        ].map(item => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => handleAddImage(item.url)}
                            className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 text-[10px] font-semibold hover:border-[#D4AF70] border border-transparent"
                          >
                            + {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 5: DESCRIPTION & STORY */}
              {modalTab === 'description' && (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-gray-800 dark:text-gray-200">
                        Heritage Garment Story & Details
                      </label>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {productForm.description.length} characters
                      </span>
                    </div>
                    <textarea
                      rows={6}
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      placeholder="Narrate the royal heritage, embroidery craftsmanship, weaving origins, and ceremony presence of this outfit..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white leading-relaxed"
                    />
                  </div>

                  {/* Narrative Templates */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#200D15] border border-gray-200 dark:border-zinc-800 space-y-2">
                    <span className="font-bold text-gray-800 dark:text-gray-200 block text-[11px]">
                      Append Royal Heritage Narrative:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setProductForm(prev => ({
                          ...prev,
                          description: prev.description ? `${prev.description}\n\nHandcrafted by master royal artisans in Varanasi with pure gold bullion wire and bullion metallic zardozi threads.` : 'Handcrafted by master royal artisans in Varanasi with pure gold bullion wire and bullion metallic zardozi threads.'
                        }))}
                        className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 text-[11px] font-semibold hover:bg-[#EDE1D0] transition"
                      >
                        + Master Artisan Heritage
                      </button>
                      <button
                        type="button"
                        onClick={() => setProductForm(prev => ({
                          ...prev,
                          description: prev.description ? `${prev.description}\n\nDesigned exclusively for grand varmalas, royal weddings, and ceremonial receptions.` : 'Designed exclusively for grand varmalas, royal weddings, and ceremonial receptions.'
                        }))}
                        className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 text-[11px] font-semibold hover:bg-[#EDE1D0] transition"
                      >
                        + Ceremonial Varmala Note
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Footer Controls */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-gray-200 dark:border-zinc-800 shrink-0">
                
                {/* Tab Switcher navigation */}
                <div className="flex items-center gap-1.5 w-full sm:w-auto">
                  {modalTab !== 'pricing' && (
                    <button
                      type="button"
                      onClick={() => {
                        const tabs = ['pricing', 'tailoring', 'attributes', 'images', 'description'] as const;
                        const currIdx = tabs.indexOf(modalTab);
                        if (currIdx > 0) setModalTab(tabs[currIdx - 1]);
                      }}
                      className="px-3 py-1.5 rounded-xl border border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-gray-300 text-xs font-semibold"
                    >
                      &larr; Previous Tab
                    </button>
                  )}
                  {modalTab !== 'description' && (
                    <button
                      type="button"
                      onClick={() => {
                        const tabs = ['pricing', 'tailoring', 'attributes', 'images', 'description'] as const;
                        const currIdx = tabs.indexOf(modalTab);
                        if (currIdx < tabs.length - 1) setModalTab(tabs[currIdx + 1]);
                      }}
                      className="px-3 py-1.5 rounded-xl border border-[#D4AF70]/60 text-[#8B112B] dark:text-[#E84A6A] text-xs font-bold"
                    >
                      Next Tab &rarr;
                    </button>
                  )}
                </div>

                {/* Main Action Buttons */}
                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setIsProductModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-gray-300 font-bold hover:bg-gray-100 dark:hover:bg-zinc-800 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl foam-button-primary font-bold shadow-md flex items-center gap-2"
                  >
                    <Check className="w-4 h-4 text-[#D4AF70]" />
                    <span>Save Garment to Vault</span>
                  </button>
                </div>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
