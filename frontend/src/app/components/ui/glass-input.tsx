import React from "react";
import { cn } from "../../../lib/utils";
import { motion, HTMLMotionProps } from "motion/react";

export interface GlassInputProps extends Omit<HTMLMotionProps<"input">, "ref"> {
  error?: boolean;
}

export const GlassInput = React.forwardRef<HTMLInputElement, GlassInputProps>(
  ({ className, type, error, ...props }, ref) => {
    return (
      <motion.input
        whileFocus={{ scale: 1.01 }}
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-glass-border bg-glass px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 backdrop-blur-sm transition-all duration-200",
          error && "border-destructive ring-destructive",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
GlassInput.displayName = "GlassInput";
