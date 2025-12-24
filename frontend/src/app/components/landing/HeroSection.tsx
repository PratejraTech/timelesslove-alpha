import React from "react";
import { motion } from "motion/react";
import { GlassButton } from "../ui/glass-button";
import { ArrowRight, Heart, Shield, Sparkles } from "lucide-react";

interface HeroSectionProps {
  onSignUp: () => void;
  onSignIn: () => void;
}

export function HeroSection({ onSignUp, onSignIn }: HeroSectionProps) {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-20 pb-16">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[100px]" />
        <div className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] rounded-full bg-purple-500/10 blur-[100px]" />
        <div className="absolute -bottom-[10%] left-[20%] w-[30%] h-[30%] rounded-full bg-pink-500/10 blur-[100px]" />
      </div>

      <div className="container px-4 mx-auto relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl mx-auto space-y-8"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/30 backdrop-blur-md border border-white/20 shadow-sm mx-auto"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Preserve your legacy forever
            </span>
          </motion.div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Where Family Stories
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
              Live Forever
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Timeless Love is a secure, multi-generational space to share memories,
            connect across distances, and build your family's digital heritage.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <GlassButton
              size="lg"
              variant="primary"
              onClick={onSignUp}
              className="min-w-[200px] h-14 text-lg shadow-xl shadow-indigo-500/20"
            >
              Start Your Journey
              <ArrowRight className="ml-2 w-5 h-5" />
            </GlassButton>
            <GlassButton
              size="lg"
              variant="glass"
              onClick={onSignIn}
              className="min-w-[160px] h-14 text-lg"
            >
              Sign In
            </GlassButton>
          </div>
        </motion.div>

        {/* Floating Abstract Elements */}
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-[10%] hidden lg:block opacity-60"
        >
          <Heart className="w-12 h-12 text-pink-400" fill="currentColor" />
        </motion.div>
        <motion.div
          animate={{ y: [0, 20, 0] }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
          className="absolute bottom-1/3 right-[10%] hidden lg:block opacity-60"
        >
          <Shield className="w-12 h-12 text-indigo-400" fill="currentColor" />
        </motion.div>
      </div>
    </section>
  );
}
