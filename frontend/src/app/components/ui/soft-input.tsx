import React from "react";
import { motion, HTMLMotionProps } from "motion/react";
import { cn } from "./utils";
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";

export interface SoftInputProps extends Omit<HTMLMotionProps<"input">, "size"> {
  label?: string;
  error?: string;
  success?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "filled" | "outlined";
}

export const SoftInput = React.forwardRef<HTMLInputElement, SoftInputProps>(
  (
    {
      label,
      error,
      success,
      hint,
      leftIcon,
      rightIcon,
      size = "md",
      variant = "default",
      className,
      type,
      disabled,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const [isFocused, setIsFocused] = React.useState(false);

    const sizeClasses = {
      sm: "h-9 px-3 text-sm",
      md: "h-11 px-4 text-base",
      lg: "h-13 px-5 text-lg",
    };

    const variantClasses = {
      default: [
        "bg-gradient-to-br from-white to-[#faf8f5]",
        "[box-shadow:var(--shadow-neu-light)]",
        "border border-white/60",
        "focus-within:[box-shadow:var(--shadow-neu-inset)]",
      ].join(" "),
      
      filled: [
        "bg-muted/50",
        "[box-shadow:var(--shadow-elevation-1)]",
        "border border-transparent",
        "focus-within:bg-white",
        "focus-within:[box-shadow:var(--shadow-elevation-2)]",
      ].join(" "),
      
      outlined: [
        "bg-white",
        "border-2 border-border",
        "focus-within:border-primary",
        "focus-within:[box-shadow:0_0_0_4px_rgba(216,115,85,0.1)]",
      ].join(" "),
    };

    const inputType = type === "password" && showPassword ? "text" : type;

    return (
      <div className="w-full">
        {/* Label */}
        {label && (
          <label className="block text-sm font-medium text-foreground mb-2">
            {label}
          </label>
        )}

        {/* Input Container */}
        <motion.div
          initial={false}
          animate={
            isFocused
              ? { scale: 1.01 }
              : { scale: 1 }
          }
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className={cn(
            "relative flex items-center rounded-xl overflow-hidden",
            "transition-all duration-200",
            variantClasses[variant],
            sizeClasses[size],
            error && "border-destructive focus-within:border-destructive",
            success && "border-secondary focus-within:border-secondary",
            disabled && "opacity-50 cursor-not-allowed",
            className
          )}
        >
          {/* Left Icon */}
          {leftIcon && (
            <div className="flex items-center justify-center text-muted-foreground shrink-0 pr-2">
              {leftIcon}
            </div>
          )}

          {/* Input */}
          <input
            ref={ref}
            type={inputType}
            disabled={disabled}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className={cn(
              "flex-1 bg-transparent outline-none",
              "text-foreground placeholder:text-muted-foreground",
              "disabled:cursor-not-allowed"
            )}
            {...props}
          />

          {/* Password Toggle */}
          {type === "password" && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shrink-0 pl-2"
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          )}

          {/* Right Icon */}
          {rightIcon && !type?.includes("password") && (
            <div className="flex items-center justify-center text-muted-foreground shrink-0 pl-2">
              {rightIcon}
            </div>
          )}

          {/* Error Icon */}
          {error && (
            <div className="flex items-center justify-center text-destructive shrink-0 pl-2">
              <AlertCircle className="w-5 h-5" />
            </div>
          )}

          {/* Success Icon */}
          {success && (
            <div className="flex items-center justify-center text-secondary shrink-0 pl-2">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          )}
        </motion.div>

        {/* Hint/Error/Success Text */}
        <div className="mt-1.5 min-h-[20px]">
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-destructive flex items-center gap-1"
            >
              <AlertCircle className="w-4 h-4" />
              {error}
            </motion.p>
          )}
          {success && !error && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-secondary flex items-center gap-1"
            >
              <CheckCircle2 className="w-4 h-4" />
              {success}
            </motion.p>
          )}
          {hint && !error && !success && (
            <p className="text-sm text-muted-foreground">{hint}</p>
          )}
        </div>
      </div>
    );
  }
);

SoftInput.displayName = "SoftInput";

/* Textarea variant */
export interface SoftTextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "size"> {
  label?: string;
  error?: string;
  success?: string;
  hint?: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "filled" | "outlined";
}

export const SoftTextarea = React.forwardRef<
  HTMLTextAreaElement,
  SoftTextareaProps
>(
  (
    {
      label,
      error,
      success,
      hint,
      size = "md",
      variant = "default",
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = React.useState(false);

    const sizeClasses = {
      sm: "min-h-[80px] px-3 py-2 text-sm",
      md: "min-h-[120px] px-4 py-3 text-base",
      lg: "min-h-[160px] px-5 py-4 text-lg",
    };

    const variantClasses = {
      default: [
        "bg-gradient-to-br from-white to-[#faf8f5]",
        "[box-shadow:var(--shadow-neu-light)]",
        "border border-white/60",
        "focus-within:[box-shadow:var(--shadow-neu-inset)]",
      ].join(" "),
      
      filled: [
        "bg-muted/50",
        "[box-shadow:var(--shadow-elevation-1)]",
        "border border-transparent",
        "focus-within:bg-white",
        "focus-within:[box-shadow:var(--shadow-elevation-2)]",
      ].join(" "),
      
      outlined: [
        "bg-white",
        "border-2 border-border",
        "focus-within:border-primary",
        "focus-within:[box-shadow:0_0_0_4px_rgba(216,115,85,0.1)]",
      ].join(" "),
    };

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-foreground mb-2">
            {label}
          </label>
        )}

        <motion.div
          initial={false}
          animate={isFocused ? { scale: 1.01 } : { scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className={cn(
            "rounded-xl overflow-hidden transition-all duration-200",
            variantClasses[variant],
            sizeClasses[size],
            error && "border-destructive focus-within:border-destructive",
            success && "border-secondary focus-within:border-secondary",
            disabled && "opacity-50 cursor-not-allowed",
            className
          )}
        >
          <textarea
            ref={ref}
            disabled={disabled}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className={cn(
              "w-full bg-transparent outline-none resize-none",
              "text-foreground placeholder:text-muted-foreground",
              "disabled:cursor-not-allowed"
            )}
            {...props}
          />
        </motion.div>

        <div className="mt-1.5 min-h-[20px]">
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-destructive flex items-center gap-1"
            >
              <AlertCircle className="w-4 h-4" />
              {error}
            </motion.p>
          )}
          {success && !error && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-secondary flex items-center gap-1"
            >
              <CheckCircle2 className="w-4 h-4" />
              {success}
            </motion.p>
          )}
          {hint && !error && !success && (
            <p className="text-sm text-muted-foreground">{hint}</p>
          )}
        </div>
      </div>
    );
  }
);

SoftTextarea.displayName = "SoftTextarea";
