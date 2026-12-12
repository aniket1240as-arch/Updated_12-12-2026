import React, { createContext, useContext, useEffect, useState } from 'react';

export const ERP_THEMES = [
  {
    id: 'aurora',
    name: 'Aurora Blue Modern',
    short: 'Aurora',
    swatch: '#0284C7',
    description: 'Luminous Aurora Blue accents on crisp cool-porcelain surfaces',
  },
  {
    id: 'indigo',
    name: 'Executive Indigo',
    short: 'Indigo',
    swatch: '#1E40AF',
    description: 'Clean enterprise slate with deep royal indigo highlights',
  },
  {
    id: 'obsidian',
    name: 'Midnight Aurora Dark',
    short: 'Dark',
    swatch: '#38BDF8',
    description: 'Low-glare dark workspace with luminous aurora cyan highlights',
  },
];

const THEME_STORAGE_KEY = 'soilex_erp_theme_v2';
const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved && ERP_THEMES.some((t) => t.id === saved)) return saved;
    } catch {
      // ignore storage errors
    }
    return 'aurora';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const cycleTheme = () => {
    const idx = ERP_THEMES.findIndex((t) => t.id === theme);
    const next = ERP_THEMES[(idx + 1) % ERP_THEMES.length];
    setTheme(next.id);
  };

  const activeThemeMeta = ERP_THEMES.find((t) => t.id === theme) || ERP_THEMES[0];

  return (
    <ThemeContext.Provider value={{ theme, setTheme, cycleTheme, themes: ERP_THEMES, activeThemeMeta }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
