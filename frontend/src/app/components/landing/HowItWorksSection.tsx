import React from "react";
import { motion } from "motion/react";
import { SoftCard } from "../ui/soft-card";
import { UserPlus, Upload, Users, Heart, ArrowRight } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create Your Family Circle",
    description: "Set up your private family space in minutes. Invite parents, grandparents, siblings, and kids with personalized invitations.",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    number: "02",
    icon: Upload,
    title: "Share Your First Memory",
    description: "Upload photos, videos, or record a story. Add context, tag family members, and watch your timeline come to life.",
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  {
    number: "03",
    icon: Users,
    title: "Connect Generations",
    description: "Everyone can comment, react, and add their perspective. Watch as grandparents and grandkids share moments together.",
    color: "text-secondary",
    bgColor: "bg-secondary/10",
  },
  {
    number: "04",
    icon: Heart,
    title: "Build Your Legacy",
    description: "Over time, your family story grows into a beautiful digital heritage that will be treasured for generations to come.",
    color: "text-chart-4",
    bgColor: "bg-chart-4/10",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-24 relative bg-gradient-to-br from-muted/30 to-transparent">
      <div className="container px-4 mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm font-medium text-primary mb-6"
          >
            Simple & Intuitive
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-2xl md:text-3xl font-bold text-foreground mb-4"
          >
            How It Works
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-sm md:text-base text-muted-foreground leading-relaxed"
          >
            Get your family connected and sharing memories in four simple steps
          </motion.p>
        </div>

        {/* Steps Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ 
                delay: index * 0.15,
                type: "spring",
                stiffness: 260,
                damping: 20
              }}
              className="relative"
            >
              {/* Arrow connector (desktop only) */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-24 -right-3 z-0">
                  <ArrowRight className="w-6 h-6 text-primary/20" />
                </div>
              )}

              <SoftCard variant="elevated" padding="lg" hoverable className="h-full relative z-10">
                {/* Step Number */}
                <div className={cn(
                  "absolute top-4 right-4 text-6xl font-bold opacity-5",
                  step.color
                )}>
                  {step.number}
                </div>

                {/* Icon */}
                <div className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center mb-6",
                  step.bgColor,
                  "[box-shadow:var(--shadow-neu-light)]",
                  "relative z-10"
                )}>
                  <step.icon className={cn("w-7 h-7", step.color)} strokeWidth={2} />
                </div>

                {/* Content */}
                <h3 className="text-lg font-bold text-foreground mb-3">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              </SoftCard>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="text-center mt-16"
        >
          <p className="text-muted-foreground mb-4">
            Ready to start your family's journey?
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-accent text-white rounded-2xl font-semibold [box-shadow:var(--shadow-elevation-2)] hover:[box-shadow:var(--shadow-elevation-3)] transition-shadow"
          >
            Start Free Today
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}

function cn(...classes: (string | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}