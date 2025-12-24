import React from "react";
import { cn } from "../../../lib/utils";
import { motion, HTMLMotionProps } from "motion/react";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  variant?: "default" | "hoverable" | "interactive";
  blur?: "sm" | "md" | "lg" | "xl";
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ children, className, variant = "default", blur = "lg", ...props }, ref) => {
    const variants = {
      default: {},
      hoverable: {
        whileHover: { scale: 1.02, y: -2 },
        transition: { type: "spring", stiffness: 300, damping: 20 },
      },
      interactive: {
        whileHover: { scale: 1.02, y: -2 },
        whileTap: { scale: 0.98 },
        transition: { type: "spring", stiffness: 400, damping: 17 },
      },
    };

    const blurClass = {
      sm: "backdrop-blur-sm",
      md: "backdrop-blur-md",
      lg: "backdrop-blur-lg",
      xl: "backdrop-blur-xl",
    };

    return (
      <motion.div
        ref={ref}
        className={cn(
          "bg-glass border border-glass-border shadow-sm rounded-xl overflow-hidden",
          blurClass[blur],
          "text-foreground",
          className
        )}
        {...variants[variant]}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

GlassCard.displayName = "GlassCard";