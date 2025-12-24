# 🚀 Legacy Design System - Quick Reference

**1-Page Cheatsheet for Developers**

---

## 📦 Import

```tsx
import { 
  Display, Heading, Body, Meta,
  useLegacyTheme, useTokens 
} from './design-system';
```

---

## 📐 Spacing

```css
var(--legacy-spacing-xs)   /* 8px */
var(--legacy-spacing-sm)   /* 16px */
var(--legacy-spacing-md)   /* 24px */
var(--legacy-spacing-lg)   /* 32px - minimum for sections */
var(--legacy-spacing-xl)   /* 48px */
var(--legacy-spacing-2xl)  /* 64px */
var(--legacy-spacing-3xl)  /* 96px */
var(--legacy-spacing-4xl)  /* 128px */
```

---

## 📝 Typography

### Components

```tsx
<Display size="2xl | xl | lg" animated delay={400}>
  Hero Headline
</Display>

<Heading level={1 | 2 | 3 | 4 | 5} animated>
  Section Title
</Heading>

<Body size="lg | md | sm | xs" color="primary | secondary | tertiary">
  Paragraph text
</Body>

<Meta size="lg | md | sm">
  Timestamp or metadata
</Meta>
```

### CSS Variables

```css
/* Font Families */
font-family: var(--legacy-font-display);  /* Playfair Display */
font-family: var(--legacy-font-body);     /* Inter */

/* Font Sizes */
font-size: var(--legacy-text-display-2xl);  /* 72px */
font-size: var(--legacy-text-heading-xl);   /* 40px */
font-size: var(--legacy-text-body-md);      /* 16px */
font-size: var(--legacy-text-meta-sm);      /* 11px */
```

---

## 🎨 Colors

```css
/* Surface */
background: var(--legacy-surface-base);     /* #f5f3f0 - Alabaster */
background: var(--legacy-surface-inset);    /* #e5ddd5 - Warm Taupe */
background: var(--legacy-surface-elevated); /* #ffffff */

/* Ink (Text) */
color: var(--legacy-ink-primary);   /* #3a3430 - Deep Charcoal */
color: var(--legacy-ink-secondary); /* #8a847d - Slate Grey */
color: var(--legacy-ink-tertiary);  /* #b5afa8 - Light Grey */

/* Accent */
color: var(--legacy-accent-glow);       /* #c9a19b - Muted Rose */
color: var(--legacy-accent-linear);     /* #c8a882 - Burnished Gold */
color: var(--legacy-accent-sage);       /* #8b9d83 - Sage Green */
color: var(--legacy-accent-terracotta); /* #d87355 */
```

---

## 🌓 Elevation (Neuromorphic Shadows)

```css
box-shadow: var(--legacy-shadow-z0);    /* Flat */
box-shadow: var(--legacy-shadow-z1);    /* Cards */
box-shadow: var(--legacy-shadow-z2);    /* Hover */
box-shadow: var(--legacy-shadow-z3);    /* Modals */
box-shadow: var(--legacy-shadow-inset); /* Pressed */
```

**Hover Pattern:**
```tsx
<motion.div
  whileHover={{ boxShadow: 'var(--legacy-shadow-z2)' }}
  style={{ boxShadow: 'var(--legacy-shadow-z1)' }}
>
```

---

## 🎬 Motion

```css
/* Transitions */
transition: all var(--legacy-duration-base) var(--legacy-ease-legacy);
transition: opacity var(--legacy-duration-slow) var(--legacy-ease-entrance);

/* Easing */
--legacy-ease-legacy   /* cubic-bezier(0.4, 0, 0.2, 1) */
--legacy-ease-entrance /* cubic-bezier(0.0, 0.0, 0.2, 1) */

/* Durations */
--legacy-duration-instant /* 100ms */
--legacy-duration-fast    /* 200ms */
--legacy-duration-base    /* 400ms */
--legacy-duration-slow    /* 600ms */
```

**Soft-Press Animation:**
```tsx
<motion.button
  whileTap={{ 
    scale: 0.98, 
    boxShadow: 'var(--legacy-shadow-inset)' 
  }}
  transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
>
```

---

## 🪝 Hooks

### useLegacyTheme()

```tsx
const { mode, toggleTheme, setTheme } = useLegacyTheme();

<button onClick={toggleTheme}>
  {mode === 'light' ? '🌙' : '☀️'}
</button>
```

### useTokens()

```tsx
const tokens = useTokens();
console.log(tokens.spacing.lg);        // '32px'
console.log(tokens.colors.ink.primary); // '#3a3430'
```

---

## 🎯 Common Patterns

### Hero Section

```tsx
<section style={{ 
  padding: 'var(--legacy-spacing-3xl)',
  background: 'var(--legacy-surface-base)',
  textAlign: 'center',
}}>
  <Display size="2xl" animated>Headline</Display>
  <Body size="lg" color="secondary" style={{ 
    marginTop: 'var(--legacy-spacing-lg)' 
  }}>
    Subheadline
  </Body>
</section>
```

### Card

```tsx
<motion.div
  whileHover={{ y: -4, boxShadow: 'var(--legacy-shadow-z2)' }}
  transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
  style={{
    padding: 'var(--legacy-spacing-lg)',
    background: 'var(--legacy-surface-elevated)',
    borderRadius: 'var(--legacy-radius-xl)',
    boxShadow: 'var(--legacy-shadow-z1)',
  }}
>
  <Heading level={3}>Card Title</Heading>
  <Body size="md">Content...</Body>
</motion.div>
```

### Button

```tsx
<motion.button
  whileHover={{ 
    y: -2, 
    boxShadow: 'var(--legacy-shadow-z2)' 
  }}
  whileTap={{ 
    scale: 0.98, 
    boxShadow: 'var(--legacy-shadow-inset)' 
  }}
  style={{
    padding: 'var(--legacy-spacing-md) var(--legacy-spacing-lg)',
    background: 'var(--legacy-accent-glow)',
    color: 'white',
    border: 'none',
    borderRadius: 'var(--legacy-radius-lg)',
    boxShadow: 'var(--legacy-shadow-z1)',
    fontFamily: 'var(--legacy-font-body)',
    fontSize: 'var(--legacy-text-body-md)',
    transition: 'all var(--legacy-duration-base) var(--legacy-ease-legacy)',
  }}
>
  Click Me
</motion.button>
```

---

## ✅ Do's and Don'ts

### ✅ DO

- Use design tokens: `var(--legacy-spacing-lg)`
- Use typography components: `<Heading>`, `<Body>`
- Respect elevation scale: `z1` → `z2` → `z3`
- Apply legacy-ease: `ease: [0.4, 0, 0.2, 1]`
- Favor large spacing: `32px+` for sections

### ❌ DON'T

- Hardcode values: `padding: 32px`
- Use raw HTML: `<h1>`, `<p>`
- Random shadows: `box-shadow: 0 4px 8px rgba(0,0,0,0.1)`
- Fast transitions: `transition: 0.2s ease`
- Tight spacing: `margin: 8px`

---

## 🔍 Debugging

**Check if provider is wrapped:**
```tsx
// App.tsx should have:
<LegacyThemeProvider>
  <AuthProvider>
    <AppContent />
  </AuthProvider>
</LegacyThemeProvider>
```

**Inspect CSS variables:**
```js
// Browser console
getComputedStyle(document.documentElement).getPropertyValue('--legacy-spacing-lg')
// Should return: '32px'
```

---

## 📚 Full Docs

- **Complete Guide**: `/LEGACY_DESIGN_SYSTEM.md`
- **Implementation**: `/IMPLEMENTATION_COMPLETE.md`
- **Live Demo**: `<DesignSystemShowcase />`

---

**Built with ❤️ for Timeless Love**
