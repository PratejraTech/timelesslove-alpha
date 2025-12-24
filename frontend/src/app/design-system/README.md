# Legacy Design System

**Modern Paper + Emotional Warmth**

A production-ready design system for Timeless Love - built for decades, not trends.

---

## 🚀 Quick Start

### 1. Import Components

```tsx
import { Display, Content, Meta } from './design-system';

function MyComponent() {
  return (
    <>
      <Display size="md" animated>Welcome to Timeless Love</Display>
      <Content size="md" color="secondary">
        A secure space for families
      </Content>
      <Meta size="md">Posted 3 days ago</Meta>
    </>
  );
}
```

### 2. Use Design Tokens

```tsx
<div style={{
  padding: 'var(--legacy-spacing-4xl)',
  background: 'var(--legacy-surface-paper)',
  boxShadow: 'var(--legacy-shadow-paper)',
  borderRadius: 'var(--legacy-radius-lg)',
}}>
  {/* Your content */}
</div>
```

### 3. Use Hooks

```tsx
import { useLegacyTheme, useTokens } from './design-system';

function ThemeToggle() {
  const { mode, toggleTheme } = useLegacyTheme();
  const tokens = useTokens();
  
  return (
    <button onClick={toggleTheme}>
      {mode === 'light' ? '🌙' : '☀️'}
    </button>
  );
}
```

---

## 📁 Files

| File | Purpose |
|------|---------|
| `index.ts` | Central exports (import from here) |
| `tokens.ts` | Design tokens (spacing, colors, typography, etc.) |
| `LegacyThemeProvider.tsx` | React Context theme engine |
| `Text.tsx` | Typography components (Display, Content, Meta) |
| `utils.ts` | Utility helpers for common patterns |
| `DesignSystemShowcase.tsx` | Live demo of all components |
| `verify.ts` | Verification script for debugging |

---

## 🎨 Design Philosophy

### The Golden Rule

> **"Modern Paper for structure. Emotional warmth for memories."**

### 3-Tier Typography

```
Display (48-72px)  → Emotional headlines (Playfair Display)
Content (16-20px)  → Body text - 90% of use (Inter)
Meta (12-14px)     → System info (Inter)
```

### Modern Paper Elevation

```
flat   → Background (no shadow)
paper  → Default cards (subtle shadow)
hover  → Interactive states (medium shadow)
active → Pressed states (soft shadow)
modal  → Overlays (strong shadow)
```

### Generous Spacing

```
Rule: 2x vertical vs. horizontal in sections
Default section padding: 64px vertical, 32px horizontal
```

---

## 📊 CSS Variables

### Spacing

```css
--legacy-spacing-xs   /* 4px */
--legacy-spacing-sm   /* 8px */
--legacy-spacing-md   /* 12px */
--legacy-spacing-lg   /* 16px */
--legacy-spacing-xl   /* 24px */
--legacy-spacing-2xl  /* 32px */
--legacy-spacing-3xl  /* 48px */
--legacy-spacing-4xl  /* 64px */
--legacy-spacing-5xl  /* 96px */
--legacy-spacing-6xl  /* 128px */
```

### Typography

```css
/* Font Families */
--legacy-font-display  /* Playfair Display */
--legacy-font-body     /* Inter */

/* Font Sizes */
--legacy-text-display-sm   /* 48px */
--legacy-text-display-md   /* 60px */
--legacy-text-display-lg   /* 72px */
--legacy-text-content-sm   /* 16px */
--legacy-text-content-md   /* 18px */
--legacy-text-content-lg   /* 20px */
--legacy-text-meta-sm      /* 12px */
--legacy-text-meta-md      /* 13px */
--legacy-text-meta-lg      /* 14px */

/* Font Weights */
--legacy-weight-regular    /* 400 */
--legacy-weight-medium     /* 500 */
--legacy-weight-semibold   /* 600 */
--legacy-weight-bold       /* 700 */

/* Line Heights */
--legacy-leading-tight     /* 1.1 */
--legacy-leading-normal    /* 1.4 */
--legacy-leading-relaxed   /* 1.6 */
--legacy-leading-loose     /* 1.8 */
```

### Colors

```css
/* Surface */
--legacy-surface-paper     /* #ffffff */
--legacy-surface-warm      /* #fafaf9 */
--legacy-surface-divider   /* #f5f5f4 */

/* Text */
--legacy-text-primary      /* #18181b */
--legacy-text-secondary    /* #71717a */
--legacy-text-tertiary     /* #a1a1aa */

/* Accents */
--legacy-accent-warm       /* #f59e0b */
--legacy-accent-sage       /* #84cc16 */
--legacy-accent-rose       /* #f472b6 */
--legacy-accent-sky        /* #0ea5e9 */
```

### Elevation

```css
--legacy-shadow-flat       /* none */
--legacy-shadow-paper      /* subtle */
--legacy-shadow-hover      /* medium */
--legacy-shadow-active     /* soft */
--legacy-shadow-modal      /* strong */
```

### Motion

```css
--legacy-duration-instant  /* 100ms */
--legacy-duration-fast     /* 200ms */
--legacy-duration-base     /* 300ms */
--legacy-duration-slow     /* 500ms */

--legacy-ease-standard     /* cubic-bezier(0.4, 0, 0.2, 1) */
```

---

## 🧩 Components

### Display

Emotional headlines - use sparingly

```tsx
<Display size="sm | md | lg" animated delay={ms}>
  Headline
</Display>
```

### Content

Body text - default for 90% of text

```tsx
<Content size="sm | md | lg" color="primary | secondary | tertiary">
  Paragraph text
</Content>
```

### Meta

System information - timestamps, labels

```tsx
<Meta size="sm | md | lg" color="secondary | tertiary">
  Posted 3 days ago
</Meta>
```

---

## 🔧 Utilities

### getCardStyles

```tsx
import { getCardStyles } from './design-system';

<div style={getCardStyles('paper', { padding: 'lg', radius: 'xl' })}>
  Card content
</div>
```

### getHoverAnimation

```tsx
import { motion } from 'motion/react';
import { getHoverAnimation } from './design-system';

<motion.div {...getHoverAnimation('hover', { y: -4 })}>
  Hoverable content
</motion.div>
```

### motionVariants

```tsx
import { motion } from 'motion/react';
import { motionVariants } from './design-system';

<motion.div {...motionVariants.fadeIn(200)}>
  Fades in with 200ms delay
</motion.div>
```

---

## 🧪 Testing

### Verify Design System

```tsx
import { verifyDesignSystem } from './design-system';

// In browser console or component
verifyDesignSystem();
```

### View Showcase

```tsx
import { DesignSystemShowcase } from './design-system';

function App() {
  return <DesignSystemShowcase />;
}
```

---

## 📚 Documentation

**Root Documentation** (detailed guides):
- `/LEGACY_DESIGN_SYSTEM.md` - Complete API reference (11,000+ words)
- `/DESIGN_REFINEMENT_MODERN_PAPER.md` - Modern Paper philosophy
- `/MODERN_PAPER_COMPLETE.md` - Implementation summary
- `/DESIGN_SYSTEM_QUICK_REF.md` - 1-page cheatsheet
- `/DEPLOYMENT_CHECKLIST.md` - Pre-deployment review
- `/EXECUTIVE_SUMMARY.md` - Executive overview

---

## ✅ Best Practices

### Do's ✅

- Use design tokens: `var(--legacy-spacing-lg)`
- Use typography components: `<Display>`, `<Content>`, `<Meta>`
- Respect elevation scale: `paper` → `hover` → `active` → `modal`
- Apply legacy-ease: `ease: [0.4, 0, 0.2, 1]`
- Favor large spacing: `32px+` for sections
- Animate sparingly: Only emotional moments

### Don'ts ❌

- Don't hardcode values: `padding: 32px`
- Don't use raw HTML: `<h1>`, `<p>`
- Don't create random shadows: `box-shadow: 0 4px 8px rgba(0,0,0,0.1)`
- Don't animate everything: Static text should not fade in
- Don't use tight spacing: `margin: 8px` for sections
- Don't overuse Display tier: 90% should be Content tier

---

## 🎯 Common Patterns

### Hero Section

```tsx
<section style={{
  padding: 'var(--legacy-spacing-6xl) var(--legacy-spacing-2xl)',
  background: 'var(--legacy-surface-paper)',
  maxWidth: '1200px',
  margin: '0 auto',
  textAlign: 'center',
}}>
  <Display size="lg" animated>
    Where Generations Come Together
  </Display>
  
  <Content 
    size="lg" 
    color="secondary"
    style={{ 
      marginTop: 'var(--legacy-spacing-lg)',
      maxWidth: '600px',
      marginLeft: 'auto',
      marginRight: 'auto',
    }}
  >
    A secure space for families
  </Content>
</section>
```

### Memory Card

```tsx
import { motion } from 'motion/react';
import { Content, Meta } from './design-system';

<motion.div
  whileHover={{ boxShadow: 'var(--legacy-shadow-hover)' }}
  transition={{ duration: 0.3 }}
  style={{
    background: 'var(--legacy-surface-paper)',
    borderRadius: 'var(--legacy-radius-lg)',
    boxShadow: 'var(--legacy-shadow-paper)',
    padding: 'var(--legacy-spacing-lg)',
  }}
>
  <img 
    src={photo}
    style={{
      width: '100%',
      borderRadius: 'var(--legacy-radius-md)',
      marginBottom: 'var(--legacy-spacing-md)',
    }}
  />
  
  <Content size="md" weight="semibold">
    Family Reunion 2024
  </Content>
  
  <Meta size="md" style={{ marginTop: 'var(--legacy-spacing-xs)' }}>
    Posted 3 days ago
  </Meta>
</motion.div>
```

---

## 🐛 Troubleshooting

### CSS Variables Not Working

```bash
# Check if provider is wrapped
# App.tsx should have:
<LegacyThemeProvider>
  <YourApp />
</LegacyThemeProvider>
```

### Verify in Browser Console

```javascript
getComputedStyle(document.documentElement).getPropertyValue('--legacy-spacing-lg')
// Should return: '16px'
```

### Run Verification Script

```tsx
import { verifyDesignSystem } from './design-system';
verifyDesignSystem(); // Checks all CSS variables
```

---

## 📞 Support

**Questions?** Check the main documentation:
- API Reference: `/LEGACY_DESIGN_SYSTEM.md`
- Quick Reference: `/DESIGN_SYSTEM_QUICK_REF.md`
- Deployment Guide: `/DEPLOYMENT_CHECKLIST.md`

---

**Version**: 1.0.0  
**Status**: Production Ready  
**Built**: December 23, 2024
