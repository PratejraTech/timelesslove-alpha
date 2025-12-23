import React from "react";
import { cn } from "../../../lib/utils";
import { motion } from "motion/react";
import { User, Sparkles, Glasses, Baby, Dog } from "lucide-react";

export type UserRole = "Adult" | "Teen" | "Grandparent" | "Child" | "Pet";

interface RoleBadgeProps {
  role: UserRole | string; // Allow string for flexibility but typed for suggestions
  className?: string;
  size?: "sm" | "md" | "lg";
}

const roleConfig: Record<string, { icon: any; colorVar: string; fgVar: string }> = {
  Adult: { icon: User, colorVar: "var(--role-adult)", fgVar: "var(--role-adult-foreground)" },
  Teen: { icon: Sparkles, colorVar: "var(--role-teen)", fgVar: "var(--role-teen-foreground)" },
  Grandparent: { icon: Glasses, colorVar: "var(--role-grandparent)", fgVar: "var(--role-grandparent-foreground)" },
  Child: { icon: Baby, colorVar: "var(--role-child)", fgVar: "var(--role-child-foreground)" },
  Pet: { icon: Dog, colorVar: "var(--role-pet)", fgVar: "var(--role-pet-foreground)" },
};

export function RoleBadge({ role, className, size = "md" }: RoleBadgeProps) {
  // Fallback for unknown roles
  const config = roleConfig[role] || roleConfig["Adult"];
  const Icon = config.icon;

  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs gap-1",
    md: "px-2.5 py-0.5 text-sm gap-1.5",
    lg: "px-3 py-1 text-base gap-2",
  };

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05 }}
      className={cn(
        "inline-flex items-center rounded-full border font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        "shadow-sm backdrop-blur-md",
        sizeClasses[size],
        className
      )}
      style={{
        backgroundColor: config.colorVar,
        color: config.fgVar,
        borderColor: "rgba(255,255,255,0.2)",
      }}
    >
      <Icon className="w-4 h-4" />
      {role}
    </motion.span>
  );
}
