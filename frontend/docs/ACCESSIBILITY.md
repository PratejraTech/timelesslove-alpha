# Accessibility & Inclusivity Guidelines

Timeless Love is designed to be accessible to all family members, from young children to grandparents.

## 1. Role-Specific Accessibility

### Grandparents (Senior Users)
- **Visuals**: High contrast ratios (WCAG AAA compliant where possible).
- **Typography**: Base font size increased by 20% (via `text-lg` or specific classes).
- **Touch Targets**: All interactive elements (buttons, inputs) have a minimum touch target size of 48x48px.
- **Navigation**: Simplified, labelled icons. Avoid hidden menus where possible.
- **Feedback**: Clear success/error messages with icons and text.

### Children (Young Users)
- **Visuals**: Bright, distinct colors for actions. Large icons.
- **Language**: Simplified terminology ("Pictures" vs "Memories").
- **Safety**: No access to destructive actions (Delete, Settings) or external links.
- **Input**: Voice input support (future) or simple emoji reactions.

## 2. Keyboard Navigation
- **Focus States**: All interactive elements must have a visible focus ring (`ring-2 ring-offset-2 ring-indigo-500`).
- **Tab Order**: Logical flow (Left -> Right, Top -> Bottom).
- **Skip Links**: "Skip to content" link available on first tab.
- **Shortcuts**: 
    - `Esc`: Close modals/lightboxes.
    - `Arrow Keys`: Navigate gallery/feed.
    - `Space/Enter`: Activate buttons.

## 3. Screen Readers (ARIA)
- **Images**: All user-uploaded content should have `alt` text (or user-prompted description).
- **Icons**: Decorative icons hidden with `aria-hidden="true"`. Functional icons have `aria-label`.
- **States**: Dynamic content (like loading feeds) uses `aria-live="polite"`.
- **Modals**: Use `role="dialog"`, `aria-modal="true"`, and trap focus within the modal.

## 4. Implementation Details
- **RoleGuard**: Ensures users only interact with permitted UI elements.
- **Contrast**: Tailwind colors selected to ensure text legibility on glassmorphism backgrounds (`text-gray-900` on `bg-white/40`).
- **Motion**: `prefers-reduced-motion` media query respected for animations.
