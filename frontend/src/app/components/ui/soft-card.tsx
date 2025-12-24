import * as React from "react";
import { motion, HTMLMotionProps } from "motion/react";
import { cn } from "./utils";

export interface SoftCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: React.ReactNode;
  variant?: "default" | "elevated" | "flat" | "interactive";
  padding?: "none" | "sm" | "md" | "lg" | "xl";
  hoverable?: boolean;
}

export const SoftCard = React.forwardRef<HTMLDivElement, SoftCardProps>(
  (
    {
      children,
      className,
      variant = "default",
      padding = "md",
      hoverable = false,
      ...props
    },
    ref
  ) => {
    const paddingClasses = {
      none: "",
      sm: "p-3",
      md: "p-6",
      lg: "p-8",
      xl: "p-10",
    };

    const variantClasses = {
      default: [
        "bg-gradient-to-br from-white to-[#faf8f5]",
        "[box-shadow:var(--shadow-neu-light)]",
        "border border-white/50",
      ].join(" "),
      
      elevated: [
        "bg-gradient-to-br from-white to-[#faf8f5]",
        "[box-shadow:var(--shadow-neu-medium)]",
        "border border-white/60",
      ].join(" "),
      
      flat: [
        "bg-gradient-to-br from-[#faf8f5] to-[#f5f2ee]",
        "[box-shadow:var(--shadow-elevation-1)]",
        "border border-border/20",
      ].join(" "),
      
      interactive: [
        "bg-gradient-to-br from-white to-[#faf8f5]",
        "[box-shadow:var(--shadow-neu-light)]",
        "hover:[box-shadow:var(--shadow-neu-strong)]",
        "active:[box-shadow:var(--shadow-neu-inset)]",
        "border border-white/50",
        "cursor-pointer",
        "transition-shadow duration-300 ease-out",
      ].join(" "),
    };

    // Enhanced micro-interactions for hoverable cards
    const hoverVariants = hoverable
      ? {
          rest: {
            y: 0,
            scale: 1,
          },
          hover: {
            y: -8,
            scale: 1.01,
            transition: {
              type: "spring",
              stiffness: 400,
              damping: 25,
            },
          },
          tap: {
            y: -2,
            scale: 0.99,
            transition: {
              type: "spring",
              stiffness: 600,
              damping: 30,
            },
          },
        }
      : {};

    return (
      <motion.div
        ref={ref}
        className={cn(
          "rounded-2xl overflow-hidden",
          variantClasses[variant],
          paddingClasses[padding],
          className
        )}
        variants={hoverVariants}
        initial={hoverable ? "rest" : undefined}
        whileHover={hoverable ? "hover" : undefined}
        whileTap={hoverable ? "tap" : undefined}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

SoftCard.displayName = "SoftCard";

/* Semantic Card Components */

export const SoftCardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5", className)}
    {...props}
  />
));
SoftCardHeader.displayName = "SoftCardHeader";

export const SoftCardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("font-semibold leading-none tracking-tight", className)}
    {...props}
  />
));
SoftCardTitle.displayName = "SoftCardTitle";

export const SoftCardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
SoftCardDescription.displayName = "SoftCardDescription";

export const SoftCardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("pt-0", className)} {...props} />
));
SoftCardContent.displayName = "SoftCardContent";

export const SoftCardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center pt-4 border-t border-border/30", className)}
    {...props}
  />
));
SoftCardFooter.displayName = "SoftCardFooter";
