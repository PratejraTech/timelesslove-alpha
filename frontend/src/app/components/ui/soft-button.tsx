import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, HTMLMotionProps } from "motion/react";
import { cn } from "./utils";
import { Loader2 } from "lucide-react";

const softButtonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium outline-none disabled:pointer-events-none disabled:opacity-50 overflow-hidden",
  {
    variants: {
      variant: {
        // Neumorphic Primary - Soft UI with depth
        primary: [
          "bg-gradient-to-br from-primary to-primary/90",
          "text-primary-foreground",
          "border border-primary/20",
          "transition-all duration-200 ease-out",
        ],
        
        // Neumorphic Secondary - Soft raised surface
        secondary: [
          "bg-gradient-to-br from-[#faf8f5] to-[#f0ede8]",
          "text-foreground",
          "border border-border/30",
          "transition-all duration-200 ease-out",
        ],
        
        // Neumorphic Ghost - Subtle hover
        ghost: [
          "bg-transparent",
          "text-foreground",
          "hover:bg-gradient-to-br hover:from-muted/50 hover:to-muted/30",
          "transition-all duration-200 ease-out",
        ],
        
        // Destructive with soft treatment
        destructive: [
          "bg-gradient-to-br from-destructive to-destructive/90",
          "text-destructive-foreground",
          "border border-destructive/20",
          "transition-all duration-200 ease-out",
        ],
        
        // Outline with neumorphic hover
        outline: [
          "bg-background",
          "text-foreground",
          "border-2 border-border",
          "hover:bg-gradient-to-br hover:from-muted/30 hover:to-muted/10",
          "transition-all duration-200 ease-out",
        ],
      },
      size: {
        xs: "h-7 px-3 text-xs rounded-lg gap-1",
        sm: "h-9 px-4 text-sm rounded-xl gap-1.5",
        md: "h-11 px-6 text-base rounded-xl gap-2",
        lg: "h-13 px-8 text-lg rounded-2xl gap-2",
        xl: "h-16 px-10 text-xl rounded-2xl gap-3",
        icon: "size-10 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface SoftButtonProps
  extends Omit<HTMLMotionProps<"button">, "size">,
    VariantProps<typeof softButtonVariants> {
  asChild?: boolean;
  loading?: boolean;
  loadingText?: string;
}

export const SoftButton = React.forwardRef<HTMLButtonElement, SoftButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      loadingText,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : motion.button;

    // Enhanced micro-interaction variants
    const motionVariants = {
      rest: {
        scale: 1,
        y: 0,
      },
      hover: {
        scale: 1.02,
        y: -2,
        transition: {
          type: "spring",
          stiffness: 400,
          damping: 17,
        },
      },
      tap: {
        scale: 0.98,
        y: 0,
        transition: {
          type: "spring",
          stiffness: 600,
          damping: 20,
        },
      },
    };

    // Shadow styles based on variant
    const getShadowClass = () => {
      if (disabled || loading) return "";
      
      switch (variant) {
        case "primary":
        case "destructive":
          return "[box-shadow:var(--shadow-elevation-2)] hover:[box-shadow:var(--shadow-elevation-3)] active:[box-shadow:var(--shadow-elevation-1)]";
        case "secondary":
          return "[box-shadow:var(--shadow-neu-light)] hover:[box-shadow:var(--shadow-neu-medium)] active:[box-shadow:var(--shadow-neu-inset)]";
        case "outline":
          return "hover:[box-shadow:var(--shadow-elevation-1)]";
        default:
          return "";
      }
    };

    return (
      <Comp
        ref={ref}
        className={cn(
          softButtonVariants({ variant, size }),
          getShadowClass(),
          className
        )}
        disabled={disabled || loading}
        variants={motionVariants}
        initial="rest"
        whileHover="hover"
        whileTap="tap"
        {...(asChild ? {} : props)}
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            {loadingText && <span>{loadingText}</span>}
          </>
        ) : (
          children
        )}

        {/* Shine effect on hover for primary/destructive */}
        {(variant === "primary" || variant === "destructive") && !disabled && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            initial={{ x: "-100%" }}
            whileHover={{ x: "100%" }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          />
        )}
      </Comp>
    );
  }
);

SoftButton.displayName = "SoftButton";

export { softButtonVariants };
