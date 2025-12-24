/**
 * Legacy Design System
 * Central export for all design system components and utilities
 */

// Theme Provider & Hooks
export { LegacyThemeProvider, useLegacyTheme, useTokens } from './LegacyThemeProvider';

// Design Tokens
export { designTokens } from './tokens';
export type {
  DesignTokens,
  SpacingToken,
  FontSizeToken,
  ElevationLevel,
  ColorToken,
} from './tokens';

// Typography Components
export { Text, H1, H2, H3, H4, H5, H6, Body, Small, Display, Heading, Content, Meta } from './Text';
export type { TextProps } from './Text';

// Utilities
export { 
  LegacyUtils,
  getSpacing,
  getCardStyles,
  getTransition,
  getHoverAnimation,
  getTapAnimation,
  getResponsiveSpacing,
  getSectionStyles,
  getTextColor,
  getButtonStyles,
  getGridStyles,
  getFlexStyles,
  motionVariants,
} from './utils';

// Showcase (for testing/demo)
export { DesignSystemShowcase } from './DesignSystemShowcase';

// Verification (for debugging)
export { verifyDesignSystem } from './verify';