import React from "react";
import { motion } from "motion/react";
import { cn } from "./utils";
import { LucideIcon } from "lucide-react";
import { SoftCard } from "./soft-card";

interface FeaturePanelProps {
  icon: LucideIcon;
  title: string;
  description: string;
  imageUrl?: string;
  reverse?: boolean;
  features?: string[];
  className?: string;
}

export function FeaturePanel({
  icon: Icon,
  title,
  description,
  imageUrl,
  reverse = false,
  features = [],
  className,
}: FeaturePanelProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: reverse ? 20 : -20 },
    show: {
      opacity: 1,
      x: 0,
      transition: { type: "spring", stiffness: 300, damping: 25 },
    },
  };

  return (
    <div
      className={cn(
        "grid md:grid-cols-2 gap-12 items-center",
        reverse && "md:grid-flow-dense",
        className
      )}
    >
      {/* Content Side */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className={cn(reverse && "md:col-start-2")}
      >
        {/* Icon */}
        <motion.div
          variants={itemVariants}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 mb-6 [box-shadow:var(--shadow-neu-light)]"
        >
          <Icon className="w-8 h-8 text-primary" strokeWidth={2} />
        </motion.div>

        {/* Title */}
        <motion.h3
          variants={itemVariants}
          className="text-xl md:text-2xl font-bold text-foreground mb-4"
        >
          {title}
        </motion.h3>

        {/* Description */}
        <motion.p
          variants={itemVariants}
          className="text-sm md:text-base text-muted-foreground mb-6 leading-relaxed"
        >
          {description}
        </motion.p>

        {/* Features List */}
        {features.length > 0 && (
          <motion.ul variants={itemVariants} className="space-y-3">
            {features.map((feature, index) => (
              <motion.li
                key={index}
                variants={itemVariants}
                className="flex items-start gap-3"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                <span className="text-foreground">{feature}</span>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </motion.div>

      {/* Visual Side */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className={cn(reverse && "md:col-start-1 md:row-start-1")}
      >
        <SoftCard variant="elevated" padding="none" className="overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-full object-cover aspect-[4/3]"
            />
          ) : (
            <div className="w-full aspect-[4/3] bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5 flex items-center justify-center">
              <Icon className="w-32 h-32 text-primary/20" strokeWidth={1} />
            </div>
          )}
        </SoftCard>
      </motion.div>
    </div>
  );
}