/**
 * Legacy Design System - Design Tokens
 * GLOBAL COLOR PALETTE: "Heritage Blue" System
 * 
 * Philosophy:
 * - Heritage Blue: Trust, timelessness, legacy (moves away from orange)
 * - Memory Lavender: Nostalgia, creativity, intergenerational bridge
 * - Sage Green: Growth, life, family tree
 * - Honey Gold: Precious moments, warmth (replaces harsh orange)
 * - Built for decades, not trends
 */

export const designTokens = {
  /**
   * SPACING SCALE
   * Modern Paper rhythm: generous vertical, contained horizontal
   */
  spacing: {
    // Component spacing (tight, internal)
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    
    // Layout spacing (generous, external)
    xl: '24px',
    '2xl': '32px',
    '3xl': '48px',    // Section padding
    '4xl': '64px',    // Major section padding (2x horizontal)
    '5xl': '96px',    // Hero sections
    '6xl': '128px',   // Exceptional spacing
  },

  /**
   * TYPOGRAPHY SCALE
   * Proper semantic hierarchy (h1-h6) + body text
   */
  typography: {
    // Font Families
    fontFamily: {
      display: '"Playfair Display", "Georgia", serif',  // Emotional headlines
      body: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      mono: '"JetBrains Mono", "Courier New", monospace',
    },

    // Semantic Heading Hierarchy
    fontSize: {
      // Headings (h1-h6)
      'h1': '48px',      // Main page title
      'h2': '36px',      // Section headers
      'h3': '28px',      // Subsection headers
      'h4': '24px',      // Card titles
      'h5': '20px',      // Small headings
      'h6': '18px',      // Minimal headings
      
      // Body Text
      'body-lg': '20px',    // Lead paragraphs
      'body-md': '18px',    // Default body (most common)
      'body-sm': '16px',    // Compact body
      
      // Small Text
      'small-lg': '14px',   // Metadata, labels
      'small-md': '13px',   // Captions
      'small-sm': '12px',   // Fine print
    },

    // Font Weights
    fontWeight: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },

    // Line Heights - generous for readability
    lineHeight: {
      tight: 1.1,     // Large headings (h1, h2)
      snug: 1.3,      // Medium headings (h3, h4)
      normal: 1.5,    // Small headings (h5, h6)
      relaxed: 1.6,   // Body text (default)
      loose: 1.8,     // Lead paragraphs
    },

    // Letter Spacing
    letterSpacing: {
      tight: '-0.025em',
      normal: '0',
      wide: '0.025em',
    },
  },

  /**
   * ELEVATION SYSTEM
   * Modern Paper layers (not neuromorphic)
   */
  elevation: {
    flat: {
      name: 'Flush',
      shadow: 'none',
      description: 'No elevation',
    },
    
    paper: {
      name: 'Paper',
      shadow: '0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.06)',
      description: 'Default card elevation - Heritage Blue tint',
    },
    
    hover: {
      name: 'Hover',
      shadow: '0 4px 12px rgba(15, 23, 42, 0.10), 0 2px 4px rgba(15, 23, 42, 0.06)',
      description: 'Interactive hover state',
    },
    
    active: {
      name: 'Pressed',
      shadow: '0 2px 6px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)',
      description: 'Pressed/active state',
    },
    
    modal: {
      name: 'Overlay',
      shadow: '0 20px 40px rgba(15, 23, 42, 0.15), 0 8px 16px rgba(15, 23, 42, 0.10)',
      description: 'Modal and overlay elevation',
    },
  },

  /**
   * COLORS - Heritage Blue Global Palette
   * Moving away from orange/terracotta to timeless blue-centered system
   */
  colors: {
    // PRIMARY: Heritage Blue (Trust, Timelessness, Legacy)
    heritage: {
      900: '#0f172a',  // Deep Navy - headlines, primary text
      800: '#1e293b',  // Navy
      700: '#334155',  // Dark Blue
      600: '#475569',  // Steel Blue - links
      500: '#64748b',  // Blue Gray - PRIMARY brand color
      400: '#94a3b8',  // Slate
      300: '#cbd5e1',  // Light Slate
      200: '#e2e8f0',  // Pale Blue - photo borders
      100: '#f1f5f9',  // Ice Blue - card backgrounds
      50: '#f8fafc',   // Whisper - hover states
    },

    // SECONDARY: Memory Lavender (Nostalgia, Creativity, Intergenerational)
    memory: {
      900: '#4c1d95',  // Deep Purple
      800: '#5b21b6',  // Purple
      700: '#6d28d9',  // Violet
      600: '#7c3aed',  // Bright Violet
      500: '#8b5cf6',  // Lavender - SECONDARY brand color
      400: '#a78bfa',  // Light Lavender
      300: '#c4b5fd',  // Soft Lavender
      200: '#ddd6fe',  // Pale Lavender
      100: '#ede9fe',  // Whisper Lavender
      50: '#f5f3ff',   // Blush Lavender
    },

    // TERTIARY: Sage Green (Growth, Life, Family Tree)
    sage: {
      900: '#14532d',  // Forest
      800: '#166534',  // Deep Green
      700: '#15803d',  // Garden
      600: '#16a34a',  // Emerald
      500: '#22c55e',  // Sage - TERTIARY brand color
      400: '#4ade80',  // Mint
      300: '#86efac',  // Light Mint
      200: '#bbf7d0',  // Pale Mint
      100: '#dcfce7',  // Whisper Green
      50: '#f0fdf4',   // Mint Cream
    },

    // ACCENT: Honey Gold (Precious Moments, Warmth - replaces orange)
    honey: {
      900: '#78350f',  // Bronze
      800: '#92400e',  // Amber
      700: '#b45309',  // Dark Honey
      600: '#d97706',  // Honey
      500: '#f59e0b',  // Golden - ACCENT brand color
      400: '#fbbf24',  // Light Gold
      300: '#fcd34d',  // Soft Gold
      200: '#fde68a',  // Pale Gold
      100: '#fef3c7',  // Cream
      50: '#fefce8',   // Vanilla
    },

    // NEUTRALS: Warm Neutrals (Comfort, Timelessness)
    neutral: {
      950: '#0a0a0a',  // Ink
      900: '#171717',  // Charcoal
      800: '#262626',  // Graphite
      700: '#404040',  // Slate - body text
      600: '#525252',  // Steel
      500: '#737373',  // Gray - metadata
      400: '#a3a3a3',  // Silver - disabled
      300: '#d4d4d4',  // Light Gray
      200: '#e5e5e5',  // Whisper - dividers
      100: '#f5f5f5',  // Cloud
      50: '#fafafa',   // Snow - card backgrounds
    },

    // SEMANTIC COLORS
    semantic: {
      success: '#16a34a',    // Sage 600 - growth, achievements
      warning: '#d97706',    // Honey 600 - cautions
      error: '#dc2626',      // Red 600 - errors
      info: '#0284c7',       // Sky 600 - information
    },

    // SURFACE COLORS (Quick access)
    surface: {
      paper: '#ffffff',      // Pure white
      card: '#fafafa',       // Neutral 50 - elevated cards
      hover: '#f8fafc',      // Heritage 50 - hover states
      selected: '#f5f3ff',   // Memory 50 - selected items
      divider: '#e5e5e5',    // Neutral 200 - borders
    },

    // TEXT COLORS (Quick access)
    text: {
      primary: '#0f172a',    // Heritage 900 - headlines
      secondary: '#404040',  // Neutral 700 - body text
      tertiary: '#737373',   // Neutral 500 - metadata
      disabled: '#a3a3a3',   // Neutral 400 - disabled
      link: '#475569',       // Heritage 600 - links
      linkHover: '#334155',  // Heritage 700 - link hover
    },

    // INTERACTIVE COLORS (Quick access)
    interactive: {
      primary: '#64748b',       // Heritage 500 - primary buttons
      primaryHover: '#475569',  // Heritage 600 - hover
      secondary: '#8b5cf6',     // Memory 500 - secondary actions
      secondaryHover: '#7c3aed',// Memory 600 - hover
      accent: '#f59e0b',        // Honey 500 - highlights
      accentHover: '#d97706',   // Honey 600 - hover
    },

    // Legacy compatibility (can be removed later)
    accent: {
      primary: '#64748b',    // Heritage 500 (replaces emerald)
      light: '#94a3b8',      // Heritage 400
      dark: '#475569',       // Heritage 600
      glow: '#8b5cf6',       // Memory 500 (replaces emerald glow)
    },

    ink: {
      primary: '#0f172a',    // Heritage 900
      secondary: '#404040',  // Neutral 700
      tertiary: '#737373',   // Neutral 500
    },
  },

  /**
   * MOTION - Restrained, purposeful animation
   */
  motion: {
    duration: {
      instant: '100ms',
      fast: '200ms',
      base: '300ms',
      slow: '500ms',
    },
    
    easing: {
      standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
      decelerate: 'cubic-bezier(0, 0, 0.2, 1)',
      accelerate: 'cubic-bezier(0.4, 0, 1, 1)',
      spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    },
  },

  /**
   * RADIUS - Modern, soft corners
   */
  radius: {
    none: '0',
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    '2xl': '20px',
    full: '9999px',
  },
} as const;

// Type exports for TypeScript
export type DesignTokens = typeof designTokens;
export type SpacingToken = keyof typeof designTokens.spacing;
export type FontSizeToken = keyof typeof designTokens.typography.fontSize;
export type ElevationLevel = 'flat' | 'paper' | 'hover' | 'active' | 'modal';
export type ColorToken = keyof typeof designTokens.colors;
