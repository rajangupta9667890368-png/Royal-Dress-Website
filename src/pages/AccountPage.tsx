import React, { useState, useEffect } from 'react';
import { 
  User, 
  Crown, 
  Package, 
  Heart, 
  MapPin, 
  Phone, 
  Mail, 
  Check, 
  LogOut, 
  ShieldCheck,
  Compass
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserProfile } from '../types';

interface AccountPageProps {
  onNavigate: (path: string) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({ onNavigate }) => {
  const { currentUser, userProfile, isAdmin, logout, updateCustomerProfile } = useAuth();

  const [displayName, setDisplayName] = useState(userProfile?.displayName || currentUser?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [address, setAddress] = useState(userProfile?.address || '');
  const [city, setCity] = useState(userProfile?.city || '');
  const [state, setState] = useState(userProfile?.state || '');
  const [pinCode, setPinCode] = useState(userProfile?.pinCode || '');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || currentUser?.displayName || '');
      setPhone(userProfile.phone || '');
      setAddress(userProfile.address || '');
      setCity(userProfile.city || '');
      setState(userProfile.state || '');
      setPinCode(userProfile.pinCode || '');
    }
  }, [userProfile, currentUser]);

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <Crown className="w-12 h-12 text-[#D4AF70] mx-auto" />
        <h2 className="font-royal text-2xl font-bold text-[#171414] dark:text-[#FFF9F0]">Patron Login Required</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">Please sign in to manage your royal address and profile preferences.</p>
        <button
          onClick={() => onNavigate('/login')}
          className="px-6 py-2.5 rounded-xl foam-button-primary text-xs font-bold uppercase tracking-wider"
        >
          Sign In
        </button>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      await updateCustomerProfile({
        displayName,
        phone,
        address,
        city,
        state,
        pinCode
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save your profile changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Profile Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-[#5E0619] via-[#8B112B] to-[#A81B3A] text-[#FFF9F0] border border-[#D4AF70]/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5 text-center sm:text-left">
          <div className="w-20 h-20 rounded-3xl bg-[#FFF9F0] text-[#8B112B] font-black text-2xl flex items-center justify-center border-2 border-[#D4AF70] shadow-md">
            {displayName ? displayName[0].toUpperCase() : 'R'}
          </div>
          <div>
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <h1 className="font-royal text-2xl font-bold text-white">{displayName || 'Royal Patron'}</h1>
              {isAdmin && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF70] text-[#171414] font-bold text-[10px] uppercase flex items-center gap-1 shadow-sm">
                  <Crown className="w-3 h-3" /> Royal Admin
                </span>
              )}
            </div>
            <p className="text-xs text-[#EDE1D0] mt-1">{currentUser.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <button
              onClick={() => onNavigate('/admin')}
              className="px-4 py-2.5 rounded-xl foam-button-gold text-[#171414] font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md"
            >
              <Crown className="w-3.5 h-3.5" /> Admin Center
            </button>
          )}
          <button
            onClick={() => { logout(); onNavigate('/'); }}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-xs font-bold text-white flex items-center gap-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* Navigation Quick Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigate('/orders')}
          className="p-5 rounded-2xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm hover:border-[#8B112B] dark:hover:border-[#E84A6A] transition flex items-center gap-4 text-left foam-card"
        >
          <div className="w-12 h-12 rounded-xl bg-[#EDE1D0] dark:bg-[#2A1520] text-[#8B112B] dark:text-[#E84A6A] flex items-center justify-center shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#171414] dark:text-[#FFF9F0]">My Orders</h4>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">View orders & invoices</p>
          </div>
        </button>

        <button
          onClick={() => onNavigate('/track-order')}
          className="p-5 rounded-2xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm hover:border-[#8B112B] dark:hover:border-[#E84A6A] transition flex items-center gap-4 text-left foam-card"
        >
          <div className="w-12 h-12 rounded-xl bg-[#EDE1D0] dark:bg-[#2A1520] text-[#8B112B] dark:text-[#E84A6A] flex items-center justify-center shrink-0">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#171414] dark:text-[#FFF9F0]">Track Order</h4>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">Live courier radar</p>
          </div>
        </button>

        <button
          onClick={() => onNavigate('/wishlist')}
          className="p-5 rounded-2xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm hover:border-[#8B112B] dark:hover:border-[#E84A6A] transition flex items-center gap-4 text-left foam-card"
        >
          <div className="w-12 h-12 rounded-xl bg-[#EDE1D0] dark:bg-[#2A1520] text-[#8B112B] dark:text-[#E84A6A] flex items-center justify-center shrink-0">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#171414] dark:text-[#FFF9F0]">Saved Wishlist</h4>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">Couture reserved</p>
          </div>
        </button>
      </div>

      {/* Profile Details Edit Form */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-md space-y-6 foam-card">
        <h3 className="font-royal text-base font-bold text-[#8B112B] dark:text-[#E84A6A] pb-3 border-b border-[#EDE1D0] dark:border-[#2A1520]">
          Personal Profile & Default Delivery Palace
        </h3>

        {saveSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>Your profile details have been saved successfully to your Royal Threads account!</span>
          </div>
        )}

        {saveError && (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 text-xs font-semibold">
            {saveError}
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Full Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Mobile Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Street Address / Palace Residence</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Apartment, Street, House Name"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">State</label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">PIN Code (6 Digits)</label>
            <input
              type="text"
              maxLength={6}
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#D4AF70]/40 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
            />
          </div>

          <div className="sm:col-span-2 pt-3">
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 rounded-xl foam-button-primary text-xs font-bold uppercase tracking-wider shadow-md"
            >
              {saving ? 'Saving...' : 'Save Profile Details'}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};
