import React, { useState, useEffect } from 'react';
import {
  Store,
  Truck,
  CreditCard,
  Receipt,
  Building2,
  Save,
  Upload,
  CheckCircle2,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { BusinessModel, StoreSettings } from '../../types';
import { useStore } from '../../context/StoreContext';
import { uploadImageAsset } from '../../services/storageService';

interface StoreConfigPanelProps {
  onToast: (msg: string, isError?: boolean) => void;
}

export const StoreConfigPanel: React.FC<StoreConfigPanelProps> = ({ onToast }) => {
  const { settings, updateSettings } = useStore();
  const [form, setForm] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleBusinessModelChange = (model: BusinessModel) => {
    setForm((prev) => ({
      ...prev,
      businessModel: model,
      allowOwnInventory: true,
      allowSupplierFulfillment: model === 'dropshipping_hybrid',
      allowVendorMarketplace: false, // Staged until marketplace security & payment architecture is formally enabled
    }));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadImageAsset(file, 'store');
      setForm((prev) => ({ ...prev, logoUrl: url }));
      onToast('Store logo uploaded to Firebase Storage!');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Logo upload failed.', true);
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings(form);
      onToast('Store configuration saved to Firestore.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save store configuration.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Identity & Branding */}
        <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-4 foam-card">
          <h3 className="font-royal text-base font-bold text-[#8B112B] dark:text-[#E84A6A] flex items-center gap-2">
            <Store className="w-4 h-4 text-[#D4AF70]" /> Store Identity & Contact
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Store Name *</label>
              <input
                type="text"
                required
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Store Logo URL</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={form.logoUrl}
                  onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  placeholder="https://... or upload via Storage"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
                />
                <label className="px-3.5 py-2 rounded-xl bg-[#8B112B] text-white font-bold cursor-pointer hover:bg-[#A81B3A] flex items-center gap-1.5 shrink-0">
                  <Upload className="w-3.5 h-3.5 text-[#D4AF70]" />
                  <span>{uploadingLogo ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={uploadingLogo}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Contact Email</label>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Support Phone</label>
                <input
                  type="text"
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">WhatsApp Concierge</label>
                <input
                  type="text"
                  value={form.whatsappNumber}
                  onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Currency</label>
                <input
                  type="text"
                  readOnly
                  value="INR (₹ Indian Rupee)"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-100 dark:bg-[#200D15] text-gray-600 dark:text-gray-400 font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Flagship Atelier Address</label>
              <textarea
                rows={2}
                value={form.atelierAddress}
                onChange={(e) => setForm({ ...form, atelierAddress: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Shipping, Tax & Payments */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-4 foam-card text-xs">
            <h3 className="font-royal text-base font-bold text-[#8B112B] dark:text-[#E84A6A] flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#D4AF70]" /> Shipping Configuration
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Free Shipping Min (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.freeShippingThreshold}
                  onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Standard Charge (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.standardDeliveryCharge}
                  onChange={(e) => setForm({ ...form, standardDeliveryCharge: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Express Charge (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.expressDeliveryCharge}
                  onChange={(e) => setForm({ ...form, expressDeliveryCharge: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white font-bold"
                />
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-4 foam-card text-xs">
            <h3 className="font-royal text-base font-bold text-[#8B112B] dark:text-[#E84A6A] flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#D4AF70]" /> Tax (GST) & Payment Methods
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FFF9F0] dark:bg-[#200D15] border border-[#D4AF70]/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.gstEnabled}
                  onChange={(e) => setForm({ ...form, gstEnabled: e.target.checked })}
                  className="accent-[#8B112B]"
                />
                <span className="font-bold text-gray-800 dark:text-gray-200">GST Enabled</span>
              </label>

              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">GST Rate (%)</label>
                <input
                  type="number"
                  min={0}
                  max={28}
                  value={form.gstPercent}
                  onChange={(e) => setForm({ ...form, gstPercent: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white font-bold"
                />
              </div>

              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FFF9F0] dark:bg-[#200D15] border border-[#D4AF70]/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.taxInclusive}
                  onChange={(e) => setForm({ ...form, taxInclusive: e.target.checked })}
                  className="accent-[#8B112B]"
                />
                <span className="font-bold text-gray-800 dark:text-gray-200">MRP Tax-Inclusive</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-gray-100 dark:border-zinc-800">
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#D4AF70]/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.codEnabled}
                  onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })}
                  className="accent-[#8B112B]"
                />
                <div>
                  <span className="font-bold text-gray-800 dark:text-gray-200 block">Cash on Delivery (COD)</span>
                  <span className="text-[10px] text-gray-400">Active single-store fulfillment</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#D4AF70]/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.onlinePaymentEnabled}
                  onChange={(e) => setForm({ ...form, onlinePaymentEnabled: e.target.checked })}
                  className="accent-[#8B112B]"
                />
                <div>
                  <span className="font-bold text-gray-800 dark:text-gray-200 block flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5 text-[#D4AF70]" /> Online Gateway
                  </span>
                  <span className="text-[10px] text-gray-400">Requires live merchant integration</span>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Business Model Evolution Controls */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-4 foam-card text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-royal text-base font-bold text-[#8B112B] dark:text-[#E84A6A] flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#D4AF70]" /> Business Model & Fulfillment Architecture
          </h3>
          <span className="px-3 py-1 rounded-full bg-[#EDE1D0] dark:bg-[#2A1520] text-[#8B112B] dark:text-[#D4AF70] font-bold text-[10px] uppercase">
            Active Model: {form.businessModel.replace(/_/g, ' ')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => handleBusinessModelChange('single_store')}
            className={`p-4 rounded-2xl border-2 text-left space-y-1.5 transition ${
              form.businessModel === 'single_store'
                ? 'border-[#8B112B] bg-[#FFF9F0] dark:bg-[#200D15]'
                : 'border-gray-200 dark:border-zinc-800 hover:border-[#D4AF70]'
            }`}
          >
            <div className="flex items-center justify-between">
              <strong className="font-royal text-sm text-[#171414] dark:text-[#FFF9F0]">
                1. Single Store (Default)
              </strong>
              {form.businessModel === 'single_store' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            </div>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Own inventory curated and fulfilled directly from your atelier. Ideal for initial launch.
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleBusinessModelChange('dropshipping_hybrid')}
            className={`p-4 rounded-2xl border-2 text-left space-y-1.5 transition ${
              form.businessModel === 'dropshipping_hybrid'
                ? 'border-[#8B112B] bg-[#FFF9F0] dark:bg-[#200D15]'
                : 'border-gray-200 dark:border-zinc-800 hover:border-[#D4AF70]'
            }`}
          >
            <div className="flex items-center justify-between">
              <strong className="font-royal text-sm text-[#171414] dark:text-[#FFF9F0]">
                2. Own Inventory + Dropshipping
              </strong>
              {form.businessModel === 'dropshipping_hybrid' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            </div>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Enables assigning private supplier partners to select products via the Suppliers Vault.
            </p>
          </button>

          <div className="p-4 rounded-2xl border-2 border-dashed border-gray-300 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#12080B] space-y-1.5 opacity-80">
            <div className="flex items-center justify-between">
              <strong className="font-royal text-sm text-gray-700 dark:text-gray-300">
                3. Multi-Vendor Marketplace
              </strong>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                <Lock className="w-3 h-3" /> Staged
              </span>
            </div>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Collections for sellers, seller verification, commissions & settlements are prepared in schema/rules and locked until payment architecture is formally enabled.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 flex items-center gap-2 text-[11px] text-amber-900 dark:text-amber-200">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            Saving updates immediately syncs store settings to Firestore (`/storeSettings/main`), which controls checkout shipping, GST calculation, and Express backend order validation.
          </span>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-2xl foam-button-primary text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg"
        >
          <Save className="w-4 h-4 text-[#D4AF70]" />
          <span>{saving ? 'Saving Store Configuration...' : 'Save Store Configuration'}</span>
        </button>
      </div>
    </form>
  );
};
