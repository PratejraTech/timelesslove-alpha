import React from "react";
import { motion } from "motion/react";
import { SoftCard } from "../ui/soft-card";
import { 
  Users, 
  Lock, 
  ImageIcon, 
  MessageSquare, 
  Calendar,
  Bell,
  ArrowRight,
  CheckCircle2
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import { SoftButton } from "../ui/soft-button";

const features = [
  {
    icon: Users,
    title: "Role-Tailored Experiences",
    description:
      "Every family member gets a personalized interface designed for their age and needs.",
    color: "text-role-adult",
    bgColor: "bg-role-adult/10",
    details: [
      "Simplified views for children",
      "Large text for grandparents",
      "Full controls for adults",
      "Teen-friendly privacy settings"
    ]
  },
  {
    icon: Lock,
    title: "Privacy First",
    description:
      "Bank-level encryption keeps your family moments safe. No ads, no data selling.",
    color: "text-secondary",
    bgColor: "bg-secondary/10",
    details: [
      "End-to-end encryption",
      "GDPR & COPPA compliant",
      "Granular privacy controls",
      "Family-only access"
    ]
  },
  {
    icon: ImageIcon,
    title: "Rich Memory Vault",
    description:
      "Photos, videos, voice notes, and stories—all organized in a beautiful timeline.",
    color: "text-accent",
    bgColor: "bg-accent/10",
    details: [
      "Unlimited photo storage",
      "HD video support",
      "Auto-organized timeline",
      "Smart search & tags"
    ]
  },
  {
    icon: MessageSquare,
    title: "Collaborative Storytelling",
    description:
      "Comment, react, and add context to memories together as a family.",
    color: "text-primary",
    bgColor: "bg-primary/10",
    details: [
      "Multi-generational commenting",
      "Emoji reactions",
      "Voice notes",
      "Collaborative albums"
    ]
  },
  {
    icon: Calendar,
    title: "Special Moments",
    description:
      "Celebrate birthdays, anniversaries, and milestones with automatic reminders.",
    color: "text-chart-4",
    bgColor: "bg-chart-4/10",
    details: [
      "Birthday reminders",
      "Anniversary alerts",
      "Milestone tracking",
      "Memory throwbacks"
    ]
  },
  {
    icon: Bell,
    title: "Stay Connected",
    description:
      "Real-time notifications keep you updated on new memories and family activity.",
    color: "text-chart-5",
    bgColor: "bg-chart-5/10",
    details: [
      "Smart notifications",
      "Activity feed",
      "Family updates",
      "Comment alerts"
    ]
  },
];

export function FeaturesSection() {
  return (
    <section className="py-24 relative z-10">
      <div className="container px-4 mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm font-medium text-primary"
          >
            <CheckCircle2 className="w-4 h-4" />
            Everything Your Family Needs
          </motion.div>

          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-foreground"
          >
            Built for Every Generation
          </motion.h2>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed"
          >
            A thoughtfully designed platform that brings families together with features
            that work for everyone, from toddlers to great-grandparents.
          </motion.p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08, duration: 0.5 }}
            >
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <SoftCard 
                      variant="elevated"
                      padding="lg"
                      hoverable
                      className="h-full flex flex-col gap-5 group cursor-help"
                    >
                      {/* Icon */}
                      <div className="flex items-start justify-between">
                        <motion.div
                          whileHover={{ rotate: [0, -10, 10, -10, 0] }}
                          transition={{ duration: 0.5 }}
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center ${feature.bgColor} ${feature.color} [box-shadow:var(--shadow-neu-light)]`}
                        >
                          <feature.icon className="w-7 h-7" strokeWidth={2} />
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          whileHover={{ opacity: 1, x: 0 }}
                        >
                          <ArrowRight className="w-5 h-5 text-primary" />
                        </motion.div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 space-y-3">
                        <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                          {feature.title}
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">
                          {feature.description}
                        </p>
                      </div>

                      {/* Mini Feature List - Staggered animation */}
                      <div className="pt-3 border-t border-border/30 space-y-2">
                        {feature.details.slice(0, 2).map((detail, idx) => (
                          <motion.div 
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            whileHover={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="flex items-center gap-2 text-sm text-muted-foreground"
                          >
                            <div className={`w-1.5 h-1.5 rounded-full ${feature.bgColor} ${feature.color}`} />
                            <span>{detail}</span>
                          </motion.div>
                        ))}
                      </div>
                    </SoftCard>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <div className="space-y-2">
                      <p className="font-semibold text-sm">{feature.title} includes:</p>
                      <ul className="space-y-1">
                        {feature.details.map((detail, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-xs">
                            <CheckCircle2 className="w-3 h-3 text-primary" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </motion.div>
          ))}
        </div>

        {/* CTA Section with Soft UI */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <SoftCard 
            variant="elevated"
            padding="lg"
            className="inline-flex flex-col sm:flex-row items-center gap-6 bg-gradient-to-r from-primary/5 via-accent/5 to-secondary/5"
          >
            <div className="text-left space-y-2">
              <h3 className="text-xl font-bold text-foreground">
                Ready to bring your family together?
              </h3>
              <p className="text-muted-foreground">
                Join thousands of families already using Timeless Love
              </p>
            </div>
            <SoftButton 
              variant="primary"
              size="lg"
              className="whitespace-nowrap"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </SoftButton>
          </SoftCard>
        </motion.div>
      </div>
    </section>
  );
}