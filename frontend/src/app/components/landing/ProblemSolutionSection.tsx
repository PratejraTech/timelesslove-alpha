import React from "react";
import { motion } from "motion/react";
import { SoftCard } from "../ui/soft-card";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

const problems = [
  "Scattered photos across multiple devices and platforms",
  "Lost connections between grandparents and grandchildren",
  "Important family stories forgotten and never recorded",
  "Privacy concerns with public social media",
  "No single place for the whole family to connect",
];

const solutions = [
  "One secure home for all your family memories",
  "Purpose-built for multi-generational sharing",
  "Easy voice recording and story preservation",
  "Bank-level encryption, no ads, family-only",
  "Everyone from ages 0 to 120+ can participate",
];

export function ProblemSolutionSection() {
  return (
    <section className="py-24 relative">
      <div className="container px-4 mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-destructive/10 border border-destructive/20 text-sm font-medium text-destructive mb-6"
          >
            <AlertCircle className="w-4 h-4" />
            The Problem With Today's Solutions
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-2xl md:text-3xl font-bold text-foreground mb-4"
          >
            Family Memories Deserve Better
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-sm md:text-base text-muted-foreground leading-relaxed"
          >
            Generic social media wasn't built for families. Your precious memories
            deserve a space designed specifically for preserving your legacy.
          </motion.p>
        </div>

        {/* Problem vs Solution Grid */}
        <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Problems */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
          >
            <SoftCard variant="flat" padding="lg" className="h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                  <X className="w-6 h-6 text-destructive" strokeWidth={2} />
                </div>
                <h3 className="text-lg md:text-xl font-bold text-foreground">Common Frustrations</h3>
              </div>

              <ul className="space-y-4">
                {problems.map((problem, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3 text-sm text-muted-foreground"
                  >
                    <X className="w-5 h-5 text-destructive shrink-0 mt-0.5" strokeWidth={2} />
                    <span>{problem}</span>
                  </motion.li>
                ))}
              </ul>
            </SoftCard>
          </motion.div>

          {/* Solutions */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
          >
            <SoftCard 
              variant="elevated" 
              padding="lg" 
              className="h-full bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5 border-primary/20"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center [box-shadow:var(--shadow-neu-light)]">
                  <CheckCircle2 className="w-6 h-6 text-secondary" strokeWidth={2} />
                </div>
                <h3 className="text-lg md:text-xl font-bold text-foreground">The Timeless Way</h3>
              </div>

              <ul className="space-y-4">
                {solutions.map((solution, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    className="flex items-start gap-3 text-sm text-foreground"
                  >
                    <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" strokeWidth={2} />
                    <span>{solution}</span>
                  </motion.li>
                ))}
              </ul>
            </SoftCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}