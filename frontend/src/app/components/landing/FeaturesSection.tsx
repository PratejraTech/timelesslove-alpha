import React from "react";
import { motion } from "motion/react";
import { GlassCard as Card } from "../ui/glass-card";
import { Users, Lock, Layers } from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Role-Based Design",
    description:
      "A unique experience for every family member. Simplified views for children, accessible interfaces for grandparents, and full controls for adults.",
    color: "text-indigo-500",
  },
  {
    icon: Lock,
    title: "Private & Secure",
    description:
      "Your family data is encrypted and protected. No ads, no tracking—just a safe space for your personal moments.",
    color: "text-emerald-500",
  },
  {
    icon: Layers,
    title: "Memory Vault",
    description:
      "Organize photos, videos, and stories in a structured timeline. Create a living history that grows with your family.",
    color: "text-amber-500",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-24 relative z-10">
      <div className="container px-4 mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white">
            Built for Every Generation
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            We've reimagined the social experience to be inclusive, private, and
            meaningful for your entire family tree.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
            >
              <Card variant="hoverable" className="h-full p-8 flex flex-col gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-white/50 dark:bg-black/20 ${feature.color}`}
                >
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
