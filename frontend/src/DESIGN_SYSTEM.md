# Timeless Love Design System

## Foundations

### Glassmorphism
The core aesthetic is "Soft Glassmorphism".
- **Background**: `bg-white/20` (light) or `bg-black/20` (dark)
- **Blur**: `backdrop-blur-lg` or `backdrop-blur-xl`
- **Border**: `border-white/25` (light) or `border-white/10` (dark)
- **Shadow**: `shadow-lg` (soft, diffuse)

### Colors & Roles
Each family role has a distinct color identity used for badges and accents.

| Role | Color | Token |
|------|-------|-------|
| Adult | Slate Blue | `--role-adult` |
| Teen | Purple/Indigo | `--role-teen` |
| Grandparent | Emerald/Teal | `--role-grandparent` |
| Child | Amber/Orange | `--role-child` |
| Pet | Pink/Rose | `--role-pet` |

### Typography
- **Font Family**: Default system sans-serif (Inter/SF Pro)
- **Scale**: Standard Tailwind fluid scale.
- **Weights**: Medium (500) for headings/buttons, Normal (400) for body.

## Components

### GlassCard
A container component with the glass effect.
```tsx
import { GlassCard } from "@/app/components/ui/glass-card";

<GlassCard blur="lg" variant="hoverable">
  Content
</GlassCard>
```

### GlassButton
Interactive button with spring animations and glass styling.
```tsx
import { GlassButton } from "@/app/components/ui/glass-button";

<GlassButton variant="glass" onClick={...}>
  Action
</GlassButton>
```

### RoleBadge
Displays a user's role with the correct color and icon.
```tsx
import { RoleBadge } from "@/app/components/ui/role-badge";

<RoleBadge role="Adult" />
<RoleBadge role="Teen" />
```

### GlassInput
Input field with glass transparency.
```tsx
import { GlassInput } from "@/app/components/ui/glass-input";

<GlassInput placeholder="Enter text..." />
```

### GlassDialog
Modal with glass overlay and content.
```tsx
import { Dialog, GlassDialogContent, DialogTrigger } from "@/app/components/ui/glass-dialog";

<Dialog>
  <DialogTrigger>Open</DialogTrigger>
  <GlassDialogContent>
    ...
  </GlassDialogContent>
</Dialog>
```

## Motion
We use `motion/react` for micro-interactions.
- **Hover**: Scale 1.02
- **Tap**: Scale 0.98
- **Spring**: Stiffness 400, Damping 17
