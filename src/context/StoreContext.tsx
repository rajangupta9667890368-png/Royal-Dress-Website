import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { StoreSettings } from '../types';
import {
  DEFAULT_STORE_SETTINGS,
  fetchStoreSettings,
  saveStoreSettings as apiSaveStoreSettings,
} from '../services/storeSettingsService';

interface StoreContextType {
  settings: StoreSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
  updateSettings: (next: StoreSettings) => Promise<StoreSettings>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshSettings = useCallback(async () => {
    setLoading(true);
    try {
      const loaded = await fetchStoreSettings();
      setSettings(loaded);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const updateSettings = async (next: StoreSettings) => {
    const saved = await apiSaveStoreSettings(next);
    setSettings(saved);
    return saved;
  };

  return (
    <StoreContext.Provider value={{ settings, loading, refreshSettings, updateSettings }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
