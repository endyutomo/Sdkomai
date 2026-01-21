'use client';

import React, {
  createContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
  useContext,
} from 'react';

type ThemeMode = 'light' | 'dark';
type ColorTheme = 'default' | 'green' | 'orange';

type Settings = {
  companyName: string;
  logo: string | null;
  themeMode: ThemeMode;
  colorTheme: ColorTheme;
};

type SettingsContextType = {
  settings: Settings;
  saveSettings: (newSettings: Partial<Settings>) => void;
  isLoaded: boolean;
};

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined
);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

const defaultSettings: Settings = {
  companyName: 'AI Penjualan Teknologi',
  logo: null,
  themeMode: 'light',
  colorTheme: 'default',
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  const applyTheme = useCallback(
    (themeMode: ThemeMode, colorTheme: ColorTheme) => {
      const root = document.documentElement;
      root.classList.remove('light', 'dark');
      root.classList.add(themeMode);
      root.setAttribute('data-theme', colorTheme);
    },
    []
  );

  useEffect(() => {
    let storedSettings;
    try {
      storedSettings = localStorage.getItem('app-settings');
    } catch (e) {
      // localStorage not available
    }

    if (storedSettings) {
      const parsedSettings = JSON.parse(storedSettings);
      setSettings(parsedSettings);
      applyTheme(parsedSettings.themeMode, parsedSettings.colorTheme);
    } else {
      applyTheme(defaultSettings.themeMode, defaultSettings.colorTheme);
    }
    setIsLoaded(true);
  }, [applyTheme]);

  const saveSettings = (newSettings: Partial<Settings>) => {
    setSettings((prevSettings) => {
      const updatedSettings = { ...prevSettings, ...newSettings };
      try {
        localStorage.setItem('app-settings', JSON.stringify(updatedSettings));
      } catch (e) {
        // localStorage not available
      }
      applyTheme(updatedSettings.themeMode, updatedSettings.colorTheme);
      return updatedSettings;
    });
  };

  return (
    <SettingsContext.Provider value={{ settings, saveSettings, isLoaded }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return <SettingsProvider>{children}</SettingsProvider>;
}
