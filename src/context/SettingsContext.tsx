'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_SETTINGS, type StoreSettings } from '@/lib/default-settings';

interface SettingsContextValue {
  settings: StoreSettings;
  refresh: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  refresh: async () => {},
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);

  const refresh = async () => {
    try {
      const response = await fetch('/api/settings', { cache: 'no-store' });
      const json = await response.json();
      if (json.ok) setSettings((current) => ({ ...current, ...json.data }));
    } catch {}
  };

  useEffect(() => {
    void refresh();
  }, []);

  return <SettingsContext.Provider value={{ settings, refresh }}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
