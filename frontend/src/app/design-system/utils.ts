/**
 * Legacy Design System - Utility Helpers
 * Common patterns and helper functions
 */

import { CSSProperties } from 'react';
import { designTokens } from './tokens';

/**
 * Generate spacing style object
 * @example getSpacing('lg') => { padding: 'var(--legacy-spacing-lg)' }
 */
export function getSpacing(
  size: keyof typeof designTokens.spacing,
  property: 'padding' | 'margin' | 'gap' = 'padding'
): CSSProperties {
  return {
    [property]: `var(--legacy-spacing-${size})`,
  };
}

/**
 * Generate neuromorphic card styles
 * @example getCardStyles('z1') => { boxShadow, background, borderRadius, padding }
 */
export function getCardStyles(
  elevation: 'z0' | 'z1' | 'z2' | 'z3' = 'z1',
  options?: {
    padding?: keyof typeof designTokens.spacing;
    radius?: keyof typeof designTokens.radius;
    background?: 'base' | 'inset' | 'elevated';
  }
): CSSProperties {
  const { padding = 'lg', radius = 'xl', background = 'elevated' } = options || {};
  
  return {
    padding: `var(--legacy-spacing-${padding})`,
    background: `var(--legacy-surface-${background})`,
    borderRadius: `var(--legacy-radius-${radius})`,
    boxShadow: `var(--legacy-shadow-${elevation})`,
  };
}

/**
 * Generate transition styles with legacy-ease
 * @example getTransition('base') => { transition: 'all 400ms cubic-bezier(...)' }
 */
export function getTransition(
  duration: keyof typeof designTokens.motion.duration = 'base',
  easing: keyof typeof designTokens.motion.easing = 'legacy',
  properties: string = 'all'
): CSSProperties {
  return {
    transition: `${properties} var(--legacy-duration-${duration}) var(--legacy-ease-${easing})`,
  };
}

/**
 * Get Motion animation variants for common patterns
 */
export const motionVariants = {
  /**
   * Restrained reveal (for headers)
   */
  restrainedReveal: (delay: number = 0) => ({
    initial: { opacity: 0, y: 12 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.8,
        delay: delay / 1000,
        ease: [0.4, 0, 0.2, 1],
      },
    },
  }),

  /**
   * Fade in
   */
  fadeIn: (delay: number = 0) => ({
    initial: { opacity: 0 },
    animate: { 
      opacity: 1,
      transition: {
        duration: 0.6,
        delay: delay / 1000,
        ease: [0.4, 0, 0.2, 1],
      },
    },
  }),

  /**
   * Slide up
   */
  slideUp: (delay: number = 0) => ({
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.6,
        delay: delay / 1000,
        ease: [0.4, 0, 0.2, 1],
      },
    },
  }),

  /**
   * Scale in
   */
  scaleIn: (delay: number = 0) => ({
    initial: { opacity: 0, scale: 0.9 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: {
        duration: 0.5,
        delay: delay / 1000,
        ease: [0.4, 0, 0.2, 1],
      },
    },
  }),
};

/**
 * Get hover animation props for Motion components
 */
export function getHoverAnimation(
  elevation: 'z1' | 'z2' | 'z3' = 'z2',
  options?: {
    y?: number;
    scale?: number;
    duration?: number;
  }
) {
  const { y = -4, scale = 1.005, duration = 0.4 } = options || {};

  return {
    whileHover: {
      y,
      scale,
      boxShadow: `var(--legacy-shadow-${elevation})`,
      transition: {
        duration,
        ease: [0.4, 0, 0.2, 1],
      },
    },
  };
}

/**
 * Get tap animation props for Motion components (soft-press)
 */
export function getTapAnimation(options?: {
  scale?: number;
  duration?: number;
}) {
  const { scale = 0.98, duration = 0.2 } = options || {};

  return {
    whileTap: {
      scale,
      boxShadow: 'var(--legacy-shadow-inset)',
      transition: {
        duration,
        ease: [0.4, 0, 0.2, 1],
      },
    },
  };
}

/**
 * Responsive spacing helper
 * Generates different spacing for mobile/desktop
 */
export function getResponsiveSpacing(
  mobile: keyof typeof designTokens.spacing,
  desktop: keyof typeof designTokens.spacing
): string {
  return `clamp(var(--legacy-spacing-${mobile}), 5vw, var(--legacy-spacing-${desktop}))`;
}

/**
 * Generate section container styles
 */
export function getSectionStyles(options?: {
  paddingY?: keyof typeof designTokens.spacing;
  paddingX?: keyof typeof designTokens.spacing;
  maxWidth?: string;
  background?: 'base' | 'inset' | 'elevated';
}): CSSProperties {
  const { 
    paddingY = '3xl', 
    paddingX = 'xl', 
    maxWidth = '80rem',
    background = 'base',
  } = options || {};

  return {
    paddingTop: `var(--legacy-spacing-${paddingY})`,
    paddingBottom: `var(--legacy-spacing-${paddingY})`,
    paddingLeft: `var(--legacy-spacing-${paddingX})`,
    paddingRight: `var(--legacy-spacing-${paddingX})`,
    maxWidth,
    marginLeft: 'auto',
    marginRight: 'auto',
    background: `var(--legacy-surface-${background})`,
  };
}

/**
 * Get text color CSS variable
 */
export function getTextColor(color: 'primary' | 'secondary' | 'tertiary' | 'accent-glow' | 'accent-linear'): string {
  const colorMap = {
    primary: 'var(--legacy-ink-primary)',
    secondary: 'var(--legacy-ink-secondary)',
    tertiary: 'var(--legacy-ink-tertiary)',
    'accent-glow': 'var(--legacy-accent-glow)',
    'accent-linear': 'var(--legacy-accent-linear)',
  };
  return colorMap[color];
}

/**
 * Generate button styles
 */
export function getButtonStyles(
  variant: 'primary' | 'secondary' | 'ghost' = 'primary',
  size: 'sm' | 'md' | 'lg' = 'md'
): CSSProperties {
  const sizeMap = {
    sm: { padding: 'var(--legacy-spacing-sm) var(--legacy-spacing-md)' },
    md: { padding: 'var(--legacy-spacing-md) var(--legacy-spacing-lg)' },
    lg: { padding: 'var(--legacy-spacing-lg) var(--legacy-spacing-xl)' },
  };

  const variantMap = {
    primary: {
      background: 'var(--legacy-accent-glow)',
      color: 'white',
    },
    secondary: {
      background: 'var(--legacy-surface-base)',
      color: 'var(--legacy-ink-primary)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--legacy-ink-primary)',
    },
  };

  return {
    ...sizeMap[size],
    ...variantMap[variant],
    border: 'none',
    borderRadius: 'var(--legacy-radius-lg)',
    boxShadow: variant !== 'ghost' ? 'var(--legacy-shadow-z1)' : 'none',
    fontFamily: 'var(--legacy-font-body)',
    fontSize: 'var(--legacy-text-body-md)',
    fontWeight: 'var(--legacy-weight-medium)',
    cursor: 'pointer',
    transition: 'all var(--legacy-duration-base) var(--legacy-ease-legacy)',
  };
}

/**
 * Grid container with proper gaps
 */
export function getGridStyles(
  columns: number = 3,
  gap: keyof typeof designTokens.spacing = 'lg'
): CSSProperties {
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fit, minmax(${100 / columns}%, 1fr))`,
    gap: `var(--legacy-spacing-${gap})`,
  };
}

/**
 * Flex container with proper gaps
 */
export function getFlexStyles(
  direction: 'row' | 'column' = 'row',
  gap: keyof typeof designTokens.spacing = 'md',
  align: 'start' | 'center' | 'end' | 'stretch' = 'center',
  justify: 'start' | 'center' | 'end' | 'between' = 'start'
): CSSProperties {
  const justifyMap = {
    start: 'flex-start',
    center: 'center',
    end: 'flex-end',
    between: 'space-between',
  };

  return {
    display: 'flex',
    flexDirection: direction,
    gap: `var(--legacy-spacing-${gap})`,
    alignItems: align === 'start' ? 'flex-start' : align === 'end' ? 'flex-end' : align,
    justifyContent: justifyMap[justify],
  };
}

/**
 * Export all utilities
 */
export const LegacyUtils = {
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
};
