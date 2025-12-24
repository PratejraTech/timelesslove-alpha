/**
 * Legacy Design System - Polymorphic Text Component
 * FIXED: Proper semantic heading hierarchy (h1-h6)
 * Emerald color palette
 */

import React, { ElementType, ComponentPropsWithoutRef } from 'react';
import { motion, HTMLMotionProps, Variants } from 'motion/react';
import { designTokens, FontSizeToken } from './tokens';

// Type utilities for polymorphic component
type AsProp<C extends ElementType> = {
  as?: C;
};

type PropsToOmit<C extends ElementType, P> = keyof (AsProp<C> & P);

type PolymorphicComponentProp<
  C extends ElementType,
  Props = object
> = React.PropsWithChildren<Props & AsProp<C>> &
  Omit<ComponentPropsWithoutRef<C>, PropsToOmit<C, Props>>;

// Text component props - SEMANTIC HIERARCHY
interface TextOwnProps {
  /** Typography variant - semantic hierarchy */
  variant?:
    | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
    | 'body-lg' | 'body-md' | 'body-sm'
    | 'small-lg' | 'small-md' | 'small-sm';
  
  /** Font weight override */
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  
  /** Line height override */
  lineHeight?: 'tight' | 'snug' | 'normal' | 'relaxed' | 'loose';
  
  /** Color from design tokens */
  color?: 'primary' | 'secondary' | 'tertiary' | 'disabled' | 
          'heritage' | 'memory' | 'sage' | 'honey' | 'inherit';
  
  /** Enable animation - USE SPARINGLY (emotional moments only) */
  animated?: boolean;
  
  /** Animation delay (ms) */
  delay?: number;
  
  /** Text alignment */
  align?: 'left' | 'center' | 'right' | 'justify';
  
  /** Additional CSS classes */
  className?: string;
}

type TextProps<C extends ElementType> = PolymorphicComponentProp<C, TextOwnProps>;

/**
 * Default element mapping based on variant - SEMANTIC
 */
const defaultElementMap: Record<string, ElementType> = {
  'h1': 'h1',
  'h2': 'h2',
  'h3': 'h3',
  'h4': 'h4',
  'h5': 'h5',
  'h6': 'h6',
  'body-lg': 'p',
  'body-md': 'p',
  'body-sm': 'p',
  'small-lg': 'span',
  'small-md': 'span',
  'small-sm': 'span',
};

/**
 * Font family based on variant
 */
const getFontFamily = (variant: string): string => {
  // Use display font for h1 and h2 only
  if (variant === 'h1' || variant === 'h2') {
    return 'var(--legacy-font-display)';
  }
  return 'var(--legacy-font-body)';
};

/**
 * Default line height based on variant
 */
const getDefaultLineHeight = (variant: string): string => {
  if (variant === 'h1' || variant === 'h2') return 'var(--legacy-leading-tight)';
  if (variant === 'h3' || variant === 'h4') return 'var(--legacy-leading-snug)';
  if (variant === 'h5' || variant === 'h6') return 'var(--legacy-leading-normal)';
  if (variant.startsWith('body-lg')) return 'var(--legacy-leading-loose)';
  if (variant.startsWith('body')) return 'var(--legacy-leading-relaxed)';
  return 'var(--legacy-leading-normal)';
};

/**
 * Default font weight based on variant
 */
const getDefaultFontWeight = (variant: string): string => {
  if (variant.startsWith('h')) return 'var(--legacy-weight-semibold)';
  if (variant.startsWith('small')) return 'var(--legacy-weight-medium)';
  return 'var(--legacy-weight-regular)';
};

/**
 * Color mapping - EMERALD PALETTE
 */
const colorMap: Record<string, string> = {
  primary: 'var(--legacy-text-primary)',       // Deep emerald
  secondary: 'var(--legacy-text-secondary)',   // Medium emerald
  tertiary: 'var(--legacy-text-tertiary)',     // Light emerald
  disabled: 'var(--legacy-text-disabled)',     // Disabled text
  heritage: 'var(--legacy-text-heritage)',     // Heritage color
  memory: 'var(--legacy-text-memory)',         // Memory color
  sage: 'var(--legacy-text-sage)',             // Sage color
  honey: 'var(--legacy-text-honey)',           // Honey color
  inherit: 'inherit',
};

/**
 * Animation variants - ONLY for h1/h2 (emotional headlines)
 */
const createAnimationVariants = (delay: number = 0): Variants => ({
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      delay: delay / 1000,
      ease: [0.4, 0, 0.2, 1],
    },
  },
});

/**
 * Polymorphic Text Component - SEMANTIC HIERARCHY
 */
export const Text = <C extends ElementType = 'p'>({
  as,
  variant = 'body-md',
  weight,
  lineHeight,
  color = 'primary',
  animated = false,
  delay = 0,
  align = 'left',
  className = '',
  children,
  style,
  ...props
}: TextProps<C>) => {
  // Determine the element to render
  const Component = (as || defaultElementMap[variant] || 'p') as ElementType;
  
  // Only animate h1 and h2 (emotional headlines)
  const isHeadline = variant === 'h1' || variant === 'h2';
  const shouldAnimate = animated && isHeadline;

  // Build inline styles
  const computedStyles: React.CSSProperties = {
    fontFamily: getFontFamily(variant),
    fontSize: `var(--legacy-text-${variant})`,
    fontWeight: weight ? `var(--legacy-weight-${weight})` : getDefaultFontWeight(variant),
    lineHeight: lineHeight ? `var(--legacy-leading-${lineHeight})` : getDefaultLineHeight(variant),
    color: colorMap[color] || 'var(--legacy-text-primary)',
    textAlign: align,
    margin: 0, // Reset default margins
    ...style,
  };

  // Render with or without animation
  if (shouldAnimate) {
    const MotionComponent = motion[Component as keyof typeof motion] || motion.div;
    
    return (
      <MotionComponent
        initial="hidden"
        animate="visible"
        variants={createAnimationVariants(delay)}
        style={computedStyles}
        className={className}
        {...props}
      >
        {children}
      </MotionComponent>
    );
  }

  return (
    <Component
      style={computedStyles}
      className={className}
      {...props}
    >
      {children}
    </Component>
  );
};

/**
 * Convenience components - SEMANTIC HEADINGS
 */

// H1 - Main page title
export const H1 = (props: Omit<TextProps<'h1'>, 'variant' | 'as'>) => (
  <Text as="h1" variant="h1" animated {...props} />
);

// H2 - Section headers
export const H2 = (props: Omit<TextProps<'h2'>, 'variant' | 'as'>) => (
  <Text as="h2" variant="h2" animated {...props} />
);

// H3 - Subsection headers
export const H3 = (props: Omit<TextProps<'h3'>, 'variant' | 'as'>) => (
  <Text as="h3" variant="h3" {...props} />
);

// H4 - Card titles
export const H4 = (props: Omit<TextProps<'h4'>, 'variant' | 'as'>) => (
  <Text as="h4" variant="h4" {...props} />
);

// H5 - Small headings
export const H5 = (props: Omit<TextProps<'h5'>, 'variant' | 'as'>) => (
  <Text as="h5" variant="h5" {...props} />
);

// H6 - Minimal headings
export const H6 = (props: Omit<TextProps<'h6'>, 'variant' | 'as'>) => (
  <Text as="h6" variant="h6" {...props} />
);

// Body - Default paragraph text
export const Body = ({
  size = 'md',
  ...props
}: Omit<TextProps<'p'>, 'variant' | 'as'> & { size?: 'sm' | 'md' | 'lg' }) => (
  <Text as="p" variant={`body-${size}` as any} {...props} />
);

// Small - Metadata, captions
export const Small = ({
  size = 'lg',
  ...props
}: Omit<TextProps<'span'>, 'variant' | 'as'> & { size?: 'sm' | 'md' | 'lg' }) => (
  <Text as="span" variant={`small-${size}` as any} color="secondary" {...props} />
);

// Legacy aliases for backward compatibility
export const Display = H1;
export const Heading = H1;
export const Content = Body;
export const Meta = Small;

/**
 * Export type for external use
 */
export type { TextProps };