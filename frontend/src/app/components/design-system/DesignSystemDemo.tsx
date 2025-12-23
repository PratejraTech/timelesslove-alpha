import React from "react";
import { GlassCard } from "@/app/components/ui/glass-card";
import { GlassButton } from "@/app/components/ui/glass-button";
import { GlassInput } from "@/app/components/ui/glass-input";
import { RoleBadge } from "@/app/components/ui/role-badge";
import {
  Dialog,
  DialogTrigger,
  GlassDialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/app/components/ui/glass-dialog";
import { UserRole } from "@/app/components/ui/role-badge";

export function DesignSystemDemo() {
  const roles: UserRole[] = ["Adult", "Teen", "Grandparent", "Child", "Pet"];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 p-8 space-y-12">
      <header className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">
          Timeless Love <span className="text-muted-foreground font-normal">Design System</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl">
          A foundation of glassmorphism, role-based identity, and fluid motion.
        </p>
      </header>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold border-b pb-2">Glass Cards</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard className="p-6">
            <h3 className="font-semibold mb-2">Default Card</h3>
            <p className="text-muted-foreground text-sm">
              Standard glass card with subtle border and blur.
            </p>
          </GlassCard>
          <GlassCard variant="hoverable" className="p-6">
            <h3 className="font-semibold mb-2">Hoverable Card</h3>
            <p className="text-muted-foreground text-sm">
              Scales up slightly on hover with a spring animation.
            </p>
          </GlassCard>
          <GlassCard variant="interactive" className="p-6 cursor-pointer">
            <h3 className="font-semibold mb-2">Interactive Card</h3>
            <p className="text-muted-foreground text-sm">
              Scales on hover and presses down on click.
            </p>
          </GlassCard>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold border-b pb-2">Buttons & Inputs</h2>
        <div className="flex flex-wrap gap-4 items-center">
          <GlassButton variant="primary">Primary</GlassButton>
          <GlassButton variant="secondary">Secondary</GlassButton>
          <GlassButton variant="glass">Glass Button</GlassButton>
          <GlassButton variant="destructive">Destructive</GlassButton>
          <GlassButton variant="ghost">Ghost</GlassButton>
          <GlassButton variant="glass" size="icon">
            <span className="text-lg">+</span>
          </GlassButton>
        </div>
        <div className="max-w-md space-y-4">
          <GlassInput placeholder="Standard Input" />
          <GlassInput placeholder="Error State" error defaultValue="Invalid Value" />
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold border-b pb-2">Role Identity</h2>
        <div className="flex flex-wrap gap-4">
          {roles.map((role) => (
            <div key={role} className="space-y-2">
              <RoleBadge role={role} size="lg" />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold border-b pb-2">Overlays</h2>
        <Dialog>
          <DialogTrigger asChild>
            <GlassButton>Open Glass Modal</GlassButton>
          </DialogTrigger>
          <GlassDialogContent>
            <DialogHeader>
              <DialogTitle>Glassmorphism Modal</DialogTitle>
              <DialogDescription>
                This modal uses the glass effect for its background, creating a sense of depth and context.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm">
                The backdrop blur helps separate the modal from the content behind it while maintaining visual continuity.
              </p>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <GlassButton variant="secondary">Cancel</GlassButton>
              </DialogClose>
              <GlassButton>Confirm Action</GlassButton>
            </DialogFooter>
          </GlassDialogContent>
        </Dialog>
      </section>
    </div>
  );
}
