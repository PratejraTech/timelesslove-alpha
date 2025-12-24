import React from "react";
import { motion } from "motion/react";
import { cn } from "./utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  value: string;
  label: string;
  icon?: LucideIcon;
  trend?: {
    value: string;
    direction: "up" | "down";
  };
  className?: string;
}

export function StatCard({ value, label, icon: Icon, trend, className }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className={cn(
        "relative overflow-hidden rounded-2xl p-6",
        "bg-gradient-to-br from-white to-[#faf8f5]",
        "[box-shadow:var(--shadow-neu-medium)]",
        "border border-white/60",
        "group hover:[box-shadow:var(--shadow-neu-strong)]",
        "transition-shadow duration-300",
        className
      )}
    >
      {/* Icon background */}
      {Icon && (
        <div className="absolute top-4 right-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <Icon className="w-24 h-24 text-primary" strokeWidth={1} />
        </div>
      )}

      {/* Content */}
      <div className="relative z-10">
        {Icon && (
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Icon className="w-6 h-6 text-primary" strokeWidth={2} />
          </div>
        )}

        <motion.div
          className="text-2xl md:text-3xl font-bold text-foreground mb-2"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          {value}
        </motion.div>

        <div className="text-sm text-muted-foreground mb-2">{label}</div>

        {trend && (
          <div className={cn(
            "inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
            trend.direction === "up" ? "bg-secondary/10 text-secondary" : "bg-destructive/10 text-destructive"
          )}>
            {trend.direction === "up" ? "↑" : "↓"} {trend.value}
          </div>
        )}
      </div>
    </motion.div>
  );
}