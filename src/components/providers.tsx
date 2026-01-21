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
type ColorTheme =
  | 'default'
  | 'green'
  | 'orange'
  | 'green-dark'
  | 'teal'
  | 'red'
  | 'pink'
  | 'blue-dark';
type FontFamily = 'inter' | 'sourceCodePro';
type FontSize = 'sm' | 'md' | 'lg';
type FontColor = 'default' | 'slate' | 'zinc';

type Settings = {
  companyName: string;
  logo: string | null;
  themeMode: ThemeMode;
  colorTheme: ColorTheme;
  fontFamily: FontFamily;
  fontSize: FontSize;
  fontColor: FontColor;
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
  fontFamily: 'inter',
  fontSize: 'md',
  fontColor: 'default',
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  const applySettings = useCallback((settingsToApply: Settings) => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(settingsToApply.themeMode);
    root.setAttribute('data-theme', settingsToApply.colorTheme);
    root.setAttribute('data-font-color', settingsToApply.fontColor);

    if (settingsToApply.fontFamily === 'inter') {
      root.style.setProperty('--font-body', 'var(--font-inter)');
      root.style.setProperty('--font-headline', 'var(--font-inter)');
    } else if (settingsToApply.fontFamily === 'sourceCodePro') {
      root.style.setProperty('--font-body', 'var(--font-source-code-pro)');
      root.style.setProperty('--font-headline', 'var(--font-source-code-pro)');
    }

    if (settingsToApply.fontSize === 'sm') {
      root.style.fontSize = '14px';
    } else if (settingsToApply.fontSize === 'md') {
      root.style.fontSize = '16px';
    } else if (settingsToApply.fontSize === 'lg') {
      root.style.fontSize = '18px';
    }
  }, []);

  useEffect(() => {
    let storedSettings;
    try {
      storedSettings = localStorage.getItem('app-settings');
    } catch (e) {
      // localStorage not available
    }

    const initialSettings = storedSettings
      ? { ...defaultSettings, ...JSON.parse(storedSettings) }
      : defaultSettings;

    setSettings(initialSettings);
    applySettings(initialSettings);
    setIsLoaded(true);
  }, [applySettings]);

  const saveSettings = (newSettings: Partial<Settings>) => {
    setSettings((prevSettings) => {
      const updatedSettings = { ...prevSettings, ...newSettings };
      try {
        localStorage.setItem('app-settings', JSON.stringify(updatedSettings));
      } catch (e) {
        // localStorage not available
      }
      applySettings(updatedSettings);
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
