import React from "react";
import { GlassCard } from "../ui/glass-card";
import { Heart, Shield, Users } from "lucide-react";
import { motion } from "motion/react";

export function AboutPage() {
  return (
    <div className="pt-24 pb-16 px-6 max-w-6xl mx-auto">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-rose-600">
          Connecting Generations
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          We believe that every family story deserves to be preserved, shared, and cherished forever.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        <GlassCard className="p-8 text-center bg-white/40 dark:bg-black/40">
          <div className="bg-rose-100 dark:bg-rose-900/30 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="w-8 h-8 text-rose-600 dark:text-rose-400" />
          </div>
          <h3 className="text-xl font-bold mb-3">Our Mission</h3>
          <p className="text-muted-foreground">
            To build a safe, private digital home where families can bridge the gap between generations through photos and stories.
          </p>
        </GlassCard>

        <GlassCard className="p-8 text-center bg-white/40 dark:bg-black/40">
          <div className="bg-indigo-100 dark:bg-indigo-900/30 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <Shield className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h3 className="text-xl font-bold mb-3">Privacy First</h3>
          <p className="text-muted-foreground">
            Social media is public. Family is private. We've built Timeless Love to ensure your moments stay with the people who matter most.
          </p>
        </GlassCard>

        <GlassCard className="p-8 text-center bg-white/40 dark:bg-black/40">
          <div className="bg-amber-100 dark:bg-amber-900/30 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <Users className="w-8 h-8 text-amber-600 dark:text-amber-400" />
          </div>
          <h3 className="text-xl font-bold mb-3">For Everyone</h3>
          <p className="text-muted-foreground">
            From tech-savvy teens to great-grandparents, our interface adapts to every family member's needs and abilities.
          </p>
        </GlassCard>
      </div>

      <GlassCard className="p-8 md:p-12 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 border-indigo-100 dark:border-indigo-900">
        <div className="flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1">
            <h2 className="text-3xl font-bold mb-4">Why We Started</h2>
            <p className="text-lg text-muted-foreground mb-4">
              Timeless Love began with a simple question: "How can I easily share photos with my grandmother without exposing them to the entire internet?"
            </p>
            <p className="text-lg text-muted-foreground">
              What started as a simple photo album has grown into a comprehensive family platform. We are currently in our Alpha phase, inviting families to help us shape the future of digital heritage.
            </p>
          </div>
          <div className="flex-1 w-full max-w-sm">
             <div className="aspect-square rounded-2xl bg-indigo-200 dark:bg-indigo-800/20 rotate-3 overflow-hidden shadow-xl">
               {/* Placeholder for team or founder image */}
               <div className="w-full h-full flex items-center justify-center text-indigo-400">
                 <Users className="w-24 h-24 opacity-50" />
               </div>
             </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
