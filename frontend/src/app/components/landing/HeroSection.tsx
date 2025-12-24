import React from "react";
import { motion } from "motion/react";
import { SoftButton } from "../ui/soft-button";
import { ArrowRight, Heart, Home, Users, Camera, Play, Sparkles } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import { Logo } from "../brand/Logo";
import { H1, Body, Small } from "../../design-system";

interface HeroSectionProps {
  onSignUp: () => void;
  onSignIn: () => void;
}

export function HeroSection({ onSignUp, onSignIn }: HeroSectionProps) {
  return (
    <section 
      className="relative min-h-[95vh] flex items-center justify-center overflow-hidden"
      style={{ 
        paddingTop: 'var(--legacy-spacing-3xl)',
        paddingBottom: 'var(--legacy-spacing-2xl)',
      }}
    >
      {/* Legacy Design System - Heritage Blue Background */}
      <div className="absolute inset-0" style={{ background: 'var(--legacy-heritage-50)' }} />
      
      {/* Subtle geometric pattern - Heritage Blue */}
      <div className="absolute inset-0 opacity-[0.03]">
        <svg width="100%" height="100%">
          <pattern id="hero-pattern" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
            <circle cx="30" cy="30" r="1.5" fill="var(--legacy-heritage-500)" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#hero-pattern)" />
        </svg>
      </div>

      {/* Soft floating orbs - Heritage Blue + Memory Lavender */}
      <motion.div
        animate={{ 
          y: [0, -30, 0],
          opacity: [0.1, 0.2, 0.1]
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        style={{ background: 'var(--legacy-heritage-500)' }}
        className="absolute top-1/4 left-[10%] w-64 h-64 rounded-full opacity-10 blur-3xl"
      />
      <motion.div
        animate={{ 
          y: [0, 40, 0],
          opacity: [0.1, 0.25, 0.1]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        style={{ background: 'var(--legacy-memory-500)' }}
        className="absolute bottom-1/4 right-[15%] w-96 h-96 rounded-full opacity-10 blur-3xl"
      />

      <div className="container px-4 mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-5xl mx-auto text-center space-y-12"
        >
          {/* Animated Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 20 }}
            className="flex justify-center mb-8"
          >
            <Logo variant="full" size="xl" animated />
          </motion.div>

          {/* Main Headline - Using Semantic H1 with Heritage Blue */}
          <div style={{ marginBottom: 'var(--legacy-spacing-xl)' }}>
            <H1 color="primary" animated delay={400}>
              <span>Where Generations</span>
              <br />
              <span style={{ 
                background: 'linear-gradient(135deg, var(--legacy-memory-500) 0%, var(--legacy-memory-400) 50%, var(--legacy-honey-400) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                Come Together
              </span>
            </H1>

            <Body 
              size="lg" 
              color="secondary" 
              style={{ 
                marginTop: 'var(--legacy-spacing-lg)',
                maxWidth: '48rem',
                marginLeft: 'auto',
                marginRight: 'auto',
              }}
            >
              A secure, beautiful space for your entire family to share memories,
              celebrate milestones, and build a legacy that lasts forever.
            </Body>
          </div>

          {/* Minimalist Feature Pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            {[
              { icon: Users, text: "All Generations", color: "primary" },
              { icon: Camera, text: "Unlimited Memories", color: "accent" },
              { icon: Home, text: "100% Private", color: "secondary" },
            ].map((item, index) => (
              <TooltipProvider key={index}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.9 + index * 0.1 }}
                      className="group px-5 py-3 rounded-2xl bg-white/60 backdrop-blur-sm border border-border/50 [box-shadow:var(--shadow-neu-light)] hover:[box-shadow:var(--shadow-neu-medium)] transition-all cursor-help"
                    >
                      <div className="flex items-center gap-2.5">
                        <item.icon className={`w-5 h-5 text-${item.color}`} strokeWidth={2} />
                        <span className="font-medium text-foreground">{item.text}</span>
                      </div>
                    </motion.div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Learn more about this feature</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ))}
          </motion.div>

          {/* Divider */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: 1.0, duration: 0.6 }}
            className="flex items-center justify-center pt-4"
          >
            <div 
              className="h-px bg-gradient-to-r from-transparent via-border to-transparent"
              style={{ width: '240px' }}
            />
          </motion.div>

          {/* CTA Buttons - Smaller size to match other buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <SoftButton
              variant="primary"
              size="lg"
              onClick={onSignUp}
              className="min-w-[200px] group"
            >
              Start Your Journey
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </SoftButton>

            <SoftButton
              variant="secondary"
              size="lg"
              onClick={onSignIn}
              className="min-w-[160px] group"
            >
              <Play className="w-5 h-5 group-hover:scale-110 transition-transform" />
              Watch Demo
            </SoftButton>
          </motion.div>

          {/* Trust Line */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3 }}
            className="text-sm text-muted-foreground flex items-center justify-center gap-2 pt-6"
          >
            <Sparkles className="w-4 h-4 text-accent" />
            <span>Join 50,000+ families • Free to start • No credit card required</span>
          </motion.p>
        </motion.div>

        {/* Floating decorative elements */}
        <motion.div
          animate={{ 
            y: [0, -15, 0],
            rotate: [0, 5, 0]
          }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[20%] left-[8%] hidden xl:block"
        >
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 [box-shadow:var(--shadow-neu-light)] flex items-center justify-center backdrop-blur-sm">
            <Heart className="w-10 h-10 text-primary/40" fill="currentColor" strokeWidth={1.5} />
          </div>
        </motion.div>

        <motion.div
          animate={{ 
            y: [0, 20, 0],
            rotate: [0, -5, 0]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-[20%] right-[8%] hidden xl:block"
        >
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-secondary/20 to-primary/10 [box-shadow:var(--shadow-neu-light)] flex items-center justify-center backdrop-blur-sm">
            <Camera className="w-12 h-12 text-secondary/40" strokeWidth={1.5} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}