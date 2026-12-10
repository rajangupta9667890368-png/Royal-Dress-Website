import React, { useState, useEffect } from 'react';
import { Factory, Plus, Trash2, Edit3, ShieldAlert, Check, X } from 'lucide-react';
import { Supplier } from '../../types';
import {
  fetchSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from '../../services/supplierService';

interface SuppliersPanelProps {
  onToast: (msg: string, isError?: boolean) => void;
  onSuppliersLoaded?: (suppliers: Supplier[]) => void;
}

export const SuppliersPanel: React.FC<SuppliersPanelProps> = ({ onToast, onSuppliersLoaded }) => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState({
    supplierName: '',
    contactName: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    fulfillmentTerms: 'Dispatches within 48h in unbranded protective packaging.',
    leadTimeDays: 3,
    status: 'active' as 'active' | 'paused' | 'archived',
  });

  const loadSuppliers = async () => {
    setLoading(true);
    try {
      const list = await fetchSuppliers();
      setSuppliers(list);
      onSuppliersLoaded?.(list);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load suppliers vault.', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const openNew = () => {
    setEditingId(null);
    setForm({
      supplierName: '',
      contactName: '',
      email: '',
      phone: '',
      city: '',
      address: '',
      fulfillmentTerms: 'Dispatches within 48h in unbranded protective packaging.',
      leadTimeDays: 3,
      status: 'active',
    });
    setIsFormOpen(true);
  };

  const openEdit = (sup: Supplier) => {
    setEditingId(sup.id);
    setForm({
      supplierName: sup.supplierName,
      contactName: sup.contactName,
      email: sup.email,
      phone: sup.phone,
      city: sup.city || '',
      address: sup.address || '',
      fulfillmentTerms: sup.fulfillmentTerms || '',
      leadTimeDays: sup.leadTimeDays ?? 3,
      status: sup.status,
    });
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateSupplier(editingId, form);
        onToast(`Updated supplier "${form.supplierName}".`);
      } else {
        await createSupplier(form);
        onToast(`Added supplier "${form.supplierName}" to private vault.`);
      }
      setIsFormOpen(false);
      await loadSuppliers();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save supplier.', true);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteSupplier(id);
      setConfirmDeleteId(null);
      onToast('Supplier removed from vault.');
      await loadSuppliers();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete supplier.', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            <strong>Strictly Private Vault:</strong> Supplier contacts and fulfillment terms are protected by Admin-only Firestore rules and never exposed to storefront customers.
          </span>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 rounded-xl foam-button-primary text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-3.5 h-3.5 text-[#D4AF70]" /> Add Supplier Partner
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSave}
          className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/50 shadow-lg space-y-4 text-xs"
        >
          <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-zinc-800">
            <h4 className="font-royal font-bold text-sm text-[#8B112B] dark:text-[#E84A6A]">
              {editingId ? 'Edit Supplier Record' : 'Register New Dropshipping / Loom Supplier'}
            </h4>
            <button type="button" onClick={() => setIsFormOpen(false)} className="text-gray-400 hover:text-gray-700">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="font-bold block mb-1">Atelier / Company Name *</label>
              <input
                type="text"
                required
                value={form.supplierName}
                onChange={(e) => setForm({ ...form, supplierName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Primary Contact Person *</label>
              <input
                type="text"
                required
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Contact Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Phone Number *</label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Jaipur, Varanasi, Surat"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold block mb-1">Lead Time (Days)</label>
                <input
                  type="number"
                  min={0}
                  value={form.leadTimeDays}
                  onChange={(e) => setForm({ ...form, leadTimeDays: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                  className="w-full px-2.5 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-[#200D15] text-gray-900 dark:text-white"
                >
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="font-bold block mb-1">Fulfillment Terms</label>
              <input
                type="text"
                value={form.fulfillmentTerms}
                onChange={(e) => setForm({ ...form, fulfillmentTerms: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-4 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl foam-button-primary font-bold flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5 text-[#D4AF70]" /> Save Supplier
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="h-32 rounded-3xl bg-gray-100 dark:bg-[#1C0F15] animate-pulse" />
      ) : suppliers.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 text-center space-y-2">
          <Factory className="w-10 h-10 text-[#D4AF70] mx-auto" />
          <p className="font-royal text-base font-bold text-[#171414] dark:text-[#FFF9F0]">No Suppliers Registered Yet</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Add weaver clusters or dropship ateliers here when preparing to enable dropshipping fulfillment.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {suppliers.map((sup) => (
            <div
              key={sup.id}
              className="p-5 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-royal font-bold text-sm text-[#8B112B] dark:text-[#E84A6A]">
                    {sup.supplierName}
                  </h4>
                  <p className="text-gray-500 dark:text-gray-400">
                    {sup.contactName} • {sup.city || 'India'}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    sup.status === 'active'
                      ? 'bg-emerald-100 text-emerald-800'
                      : sup.status === 'paused'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {sup.status}
                </span>
              </div>

              <div className="text-[11px] text-gray-600 dark:text-gray-300 space-y-1">
                <p>
                  Email: <strong className="font-mono">{sup.email}</strong> • Phone:{' '}
                  <strong className="font-mono">{sup.phone}</strong>
                </p>
                <p>Lead Time: {sup.leadTimeDays ?? 3} days • {sup.fulfillmentTerms}</p>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => openEdit(sup)}
                  className="px-3 py-1.5 rounded-lg bg-[#EDE1D0] dark:bg-[#2A1520] text-[#8B112B] dark:text-[#E84A6A] font-bold flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
                {confirmDeleteId === sup.id ? (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handleDelete(sup.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white font-bold"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1.5 rounded-lg border border-gray-300 dark:border-zinc-700 font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(sup.id)}
                    className="p-1.5 rounded-lg bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300"
                    title="Delete supplier"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
