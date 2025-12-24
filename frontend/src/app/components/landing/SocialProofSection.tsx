import React from "react";
import { motion } from "motion/react";
import { StatCard } from "../ui/stat-card";
import { TestimonialCard } from "../ui/testimonial-card";
import { Users, Heart, Image, Shield } from "lucide-react";

const stats = [
  {
    value: "50K+",
    label: "Families Connected",
    icon: Users,
    trend: { value: "23% this month", direction: "up" as const },
  },
  {
    value: "2M+",
    label: "Memories Shared",
    icon: Heart,
    trend: { value: "Growing daily", direction: "up" as const },
  },
  {
    value: "10M+",
    label: "Photos Preserved",
    icon: Image,
    trend: { value: "Safely stored", direction: "up" as const },
  },
  {
    value: "100%",
    label: "Private & Secure",
    icon: Shield,
  },
];

const testimonials = [
  {
    quote: "This app has brought our family closer than ever. My kids can now see photos and hear stories from their great-grandparents who live across the country. It's absolutely magical.",
    author: "Sarah Martinez",
    role: "Mother of 3, California",
    rating: 5,
  },
  {
    quote: "As a grandmother, I was hesitant about technology. But Timeless Love is so easy to use! I love recording voice messages for my grandkids and seeing their photos every day.",
    author: "Eleanor Chen",
    role: "Grandmother, New York",
    rating: 5,
  },
  {
    quote: "Finally, a place where our entire family can share memories without worrying about privacy or ads. The role-based features mean everyone from my 6-year-old to my 85-year-old father can participate.",
    author: "Michael Thompson",
    role: "Father & Son, Texas",
    rating: 5,
  },
];

export function SocialProofSection() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />

      <div className="container px-4 mx-auto relative z-10">
        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-24"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <StatCard {...stat} />
            </motion.div>
          ))}
        </motion.div>

        {/* Testimonials Header */}
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20 text-sm font-medium text-secondary mb-6"
          >
            <Heart className="w-4 h-4" fill="currentColor" />
            Loved by Families Worldwide
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-2xl md:text-3xl font-bold text-foreground mb-4"
          >
            Real Stories from Real Families
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-sm md:text-base text-muted-foreground leading-relaxed"
          >
            See how Timeless Love is helping families create lasting connections
          </motion.p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={index} {...testimonial} />
          ))}
        </div>

        {/* Trust Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground"
        >
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-secondary" />
            <span>GDPR Compliant</span>
          </div>
          <div className="w-px h-6 bg-border" />
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-secondary" />
            <span>COPPA Certified</span>
          </div>
          <div className="w-px h-6 bg-border" />
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-secondary" />
            <span>SOC 2 Type II</span>
          </div>
          <div className="w-px h-6 bg-border" />
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-secondary" />
            <span>End-to-End Encrypted</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}