import React from "react";
import { motion } from "motion/react";
import { cn } from "../ui/utils";

interface LogoProps {
  variant?: "full" | "icon" | "text";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  animated?: boolean;
  className?: string;
}

export function Logo({ 
  variant = "full", 
  size = "md", 
  animated = true,
  className 
}: LogoProps) {
  const sizes = {
    xs: { icon: 24, text: "text-sm" },
    sm: { icon: 32, text: "text-base" },
    md: { icon: 40, text: "text-lg" },
    lg: { icon: 48, text: "text-xl" },
    xl: { icon: 64, text: "text-2xl" },
  };

  const iconSize = sizes[size].icon;
  const textSize = sizes[size].text;

  // Animated logo icon - Abstract family tree/heart fusion
  const LogoIcon = () => (
    <motion.svg
      width={iconSize}
      height={iconSize}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      initial={animated ? { scale: 0, rotate: -180 } : undefined}
      animate={animated ? { scale: 1, rotate: 0 } : undefined}
      transition={animated ? { 
        type: "spring", 
        stiffness: 260, 
        damping: 20,
        delay: 0.1 
      } : undefined}
    >
      {/* Outer heart shape - Heritage Blue gradient */}
      <motion.path
        d="M32 54C32 54 12 42 12 28C12 22 15 18 20 18C24 18 27 20 32 26C37 20 40 18 44 18C49 18 52 22 52 28C52 42 32 54 32 54Z"
        fill="url(#gradient-heritage)"
        initial={animated ? { pathLength: 0, opacity: 0 } : undefined}
        animate={animated ? { pathLength: 1, opacity: 1 } : undefined}
        transition={animated ? { duration: 1, delay: 0.3 } : undefined}
      />
      
      {/* Inner family tree structure */}
      <motion.circle
        cx="32"
        cy="24"
        r="3"
        fill="#ffffff"
        initial={animated ? { scale: 0 } : undefined}
        animate={animated ? { scale: 1 } : undefined}
        transition={animated ? { delay: 0.8 } : undefined}
      />
      <motion.circle
        cx="24"
        cy="32"
        r="2.5"
        fill="#ffffff"
        initial={animated ? { scale: 0 } : undefined}
        animate={animated ? { scale: 1 } : undefined}
        transition={animated ? { delay: 0.9 } : undefined}
      />
      <motion.circle
        cx="40"
        cy="32"
        r="2.5"
        fill="#ffffff"
        initial={animated ? { scale: 0 } : undefined}
        animate={animated ? { scale: 1 } : undefined}
        transition={animated ? { delay: 0.9 } : undefined}
      />
      <motion.circle
        cx="32"
        cy="40"
        r="2.5"
        fill="#ffffff"
        initial={animated ? { scale: 0 } : undefined}
        animate={animated ? { scale: 1 } : undefined}
        transition={animated ? { delay: 1.0 } : undefined}
      />
      
      {/* Connecting lines */}
      <motion.path
        d="M32 24 L24 32 M32 24 L40 32 M32 24 L32 40"
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={animated ? { pathLength: 0, opacity: 0 } : undefined}
        animate={animated ? { pathLength: 1, opacity: 0.8 } : undefined}
        transition={animated ? { duration: 0.6, delay: 0.7 } : undefined}
      />
      
      {/* Gradient definitions */}
      <defs>
        <linearGradient id="gradient-heritage" x1="12" y1="18" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#64748b" />  {/* Heritage 500 */}
          <stop offset="50%" stopColor="#8b5cf6" /> {/* Memory 500 */}
          <stop offset="100%" stopColor="#64748b" /> {/* Heritage 500 */}
        </linearGradient>
      </defs>
    </motion.svg>
  );

  const LogoText = () => (
    <motion.div
      className={cn("font-bold tracking-tight", textSize)}
      initial={animated ? { opacity: 0, x: -20 } : undefined}
      animate={animated ? { opacity: 1, x: 0 } : undefined}
      transition={animated ? { delay: 0.5, duration: 0.6 } : undefined}
    >
      <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
        Timeless
      </span>
      <span className="text-foreground ml-1.5">Love</span>
    </motion.div>
  );

  if (variant === "icon") {
    return (
      <div className={cn("inline-flex items-center justify-center", className)}>
        <LogoIcon />
      </div>
    );
  }

  if (variant === "text") {
    return (
      <div className={cn("inline-flex items-center", className)}>
        <LogoText />
      </div>
    );
  }

  // Full logo (icon + text)
  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <LogoIcon />
      <LogoText />
    </div>
  );
}

// Compact logo for navbar/favicon
export function LogoCompact({ className }: { className?: string }) {
  return (
    <div className={cn(
      "w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary",
      "flex items-center justify-center shadow-lg shadow-primary/20",
      "relative overflow-hidden",
      className
    )}>
      <svg width="24" height="24" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M32 54C32 54 12 42 12 28C12 22 15 18 20 18C24 18 27 20 32 26C37 20 40 18 44 18C49 18 52 22 52 28C52 42 32 54 32 54Z"
          fill="white"
        />
        <circle cx="32" cy="24" r="2" fill="#f59e0b" />  {/* Honey Gold */}
        <circle cx="24" cy="32" r="1.5" fill="#f59e0b" />  {/* Honey Gold */}
        <circle cx="40" cy="32" r="1.5" fill="#f59e0b" />  {/* Honey Gold */}
        <circle cx="32" cy="40" r="1.5" fill="#f59e0b" />  {/* Honey Gold */}
      </svg>
      
      {/* Subtle pulse animation */}
      <motion.div
        className="absolute inset-0 bg-white/20 rounded-xl"
        animate={{ opacity: [0, 0.3, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
    </div>
  );
}