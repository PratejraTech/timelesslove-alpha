/**
 * Legacy Design System - Theme Provider
 * React Context + CSS Variables for sub-millisecond theme switching
 */

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { designTokens } from './tokens';

type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  mode: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  tokens: typeof designTokens;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface LegacyThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: ThemeMode;
  storageKey?: string;
}

export function LegacyThemeProvider({
  children,
  defaultTheme = 'light',
  storageKey = 'legacy-theme',
}: LegacyThemeProviderProps) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    // Check localStorage on initial mount
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(storageKey);
      return (stored as ThemeMode) || defaultTheme;
    }
    return defaultTheme;
  });

  /**
   * Inject CSS Variables into :root
   * Sub-millisecond performance via direct style manipulation
   */
  useEffect(() => {
    const root = document.documentElement;
    const tokens = designTokens;

    // Spacing tokens
    Object.entries(tokens.spacing).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-spacing-${key}`, value);
    });

    // Typography - Font Families
    Object.entries(tokens.typography.fontFamily).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-font-${key}`, value);
    });

    // Typography - Font Sizes
    Object.entries(tokens.typography.fontSize).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-text-${key}`, value);
    });

    // Typography - Font Weights
    Object.entries(tokens.typography.fontWeight).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-weight-${key}`, String(value));
    });

    // Typography - Line Heights
    Object.entries(tokens.typography.lineHeight).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-leading-${key}`, String(value));
    });

    // Typography - Letter Spacing
    Object.entries(tokens.typography.letterSpacing).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-tracking-${key}`, value);
    });

    // Elevation - Shadows (REFINED: Modern Paper)
    root.style.setProperty('--legacy-shadow-flat', tokens.elevation.flat.shadow);
    root.style.setProperty('--legacy-shadow-paper', tokens.elevation.paper.shadow);
    root.style.setProperty('--legacy-shadow-hover', tokens.elevation.hover.shadow);
    root.style.setProperty('--legacy-shadow-active', tokens.elevation.active.shadow);
    root.style.setProperty('--legacy-shadow-modal', tokens.elevation.modal.shadow);

    // Colors - Heritage Blue (PRIMARY)
    Object.entries(tokens.colors.heritage).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-heritage-${key}`, value);
    });

    // Colors - Memory Lavender (SECONDARY)
    Object.entries(tokens.colors.memory).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-memory-${key}`, value);
    });

    // Colors - Sage Green (TERTIARY)
    Object.entries(tokens.colors.sage).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-sage-${key}`, value);
    });

    // Colors - Honey Gold (ACCENT)
    Object.entries(tokens.colors.honey).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-honey-${key}`, value);
    });

    // Colors - Neutrals
    Object.entries(tokens.colors.neutral).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-neutral-${key}`, value);
    });

    // Colors - Surface (Quick access)
    Object.entries(tokens.colors.surface).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-surface-${key}`, value);
    });

    // Colors - Text (Quick access)
    Object.entries(tokens.colors.text).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-text-${key}`, value);
    });

    // Colors - Interactive (Quick access)
    Object.entries(tokens.colors.interactive).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-interactive-${key}`, value);
    });

    // Colors - Semantic
    Object.entries(tokens.colors.semantic).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-semantic-${key}`, value);
    });

    // Colors - Legacy compatibility
    Object.entries(tokens.colors.accent).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-accent-${key}`, value);
    });

    Object.entries(tokens.colors.ink).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-ink-${key}`, value);
    });

    // Motion - Durations
    Object.entries(tokens.motion.duration).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-duration-${key}`, value);
    });

    // Motion - Easing
    Object.entries(tokens.motion.easing).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-ease-${key}`, value);
    });

    // Radius
    Object.entries(tokens.radius).forEach(([key, value]) => {
      root.style.setProperty(`--legacy-radius-${key}`, value);
    });

    // Add theme mode class
    root.classList.remove('light', 'dark');
    root.classList.add(mode);

  }, [mode]);

  /**
   * Persist theme to localStorage
   */
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, mode);
    }
  }, [mode, storageKey]);

  const toggleTheme = () => {
    setMode(prev => prev === 'light' ? 'dark' : 'light');
  };

  const setTheme = (newMode: ThemeMode) => {
    setMode(newMode);
  };

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      mode,
      toggleTheme,
      setTheme,
      tokens: designTokens,
    }),
    [mode]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Hook to use the Legacy Design System theme
 */
export function useLegacyTheme() {
  const context = useContext(ThemeContext);
  
  if (context === undefined) {
    throw new Error('useLegacyTheme must be used within LegacyThemeProvider');
  }
  
  return context;
}

/**
 * Hook to access design tokens directly
 */
export function useTokens() {
  const { tokens } = useLegacyTheme();
  return tokens;
}