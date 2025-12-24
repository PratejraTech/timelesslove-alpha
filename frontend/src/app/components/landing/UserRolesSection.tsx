import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Clock, Mic, Sparkles, ArrowRight, Check, Heart, Lock, Database, Accessibility } from 'lucide-react';
import { Dialog, GlassDialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/glass-dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { cn } from '../../../lib/utils';

type FeatureType = 'privacy' | 'timeline' | 'voice' | 'smart';

interface FeatureDetails {
  id: FeatureType;
  title: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
  longDescription: string;
  features: string[];
  benefit: string;
}

const features: FeatureDetails[] = [
  {
    id: 'privacy',
    title: 'Private Sanctuary',
    icon: Shield,
    color: 'text-secondary',
    bgColor: 'bg-secondary/10',
    borderColor: 'border-secondary/20',
    description: 'A secure, ad-free space dedicated strictly to your family unit.',
    longDescription: 'Your family data is sacred. We provide a completely private environment encrypted and protected from the outside world. No ads, no data tracking, and no algorithm feeding you content—just your family moments.',
    features: [
      'End-to-end encryption',
      'Invite-only family access',
      'Zero advertising policy',
      'Granular privacy controls'
    ],
    benefit: 'Total control over your family\'s digital footprint.'
  },
  {
    id: 'timeline',
    title: 'Living Timeline',
    icon: Clock,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    borderColor: 'border-primary/20',
    description: 'Collaboratively build a visual history with photos and milestones.',
    longDescription: 'Watch your family history unfold on an interactive timeline. Combine photos, videos, and text from multiple family members into a single, cohesive narrative that spans generations.',
    features: [
      'Collaborative photo albums',
      'Milestone tracking',
      'Interactive map view',
      'Chronological storytelling'
    ],
    benefit: 'A shared history that grows richer with every contribution.'
  },
  {
    id: 'voice',
    title: 'Voice & Story',
    icon: Mic,
    color: 'text-accent',
    bgColor: 'bg-accent/10',
    borderColor: 'border-accent/20',
    description: 'Capture authentic voices with audio recordings and transcriptions.',
    longDescription: 'Nothing preserves a memory like the sound of a loved one\'s voice. Record stories directly in the app, and let our accessibility features ensure everyone—from toddlers to grandparents—can listen and enjoy.',
    features: [
      'One-tap voice recording',
      'Auto-transcription',
      'Voice comments',
      'Accessible playback controls'
    ],
    benefit: 'Preserve the nuance and emotion that text alone cannot capture.'
  },
  {
    id: 'smart',
    title: 'Smart Legacy',
    icon: Sparkles,
    color: 'text-chart-2',
    bgColor: 'bg-chart-2/10',
    borderColor: 'border-chart-2/20',
    description: 'AI-powered organization ensuring your history lasts forever.',
    longDescription: 'Leverage the power of our offline-ready Master Analytics Database. We use on-device intelligence to tag faces, organize events, and suggest connections, ensuring your archive is always organized and never lost.',
    features: [
      'Facial recognition tagging',
      'Smart search & discovery',
      'Offline-ready archives',
      'Automated family tree'
    ],
    benefit: 'Future-proof your memories with intelligent organization.'
  }
];

export function UserRolesSection() {
  const [selectedFeature, setSelectedFeature] = useState<FeatureDetails | null>(null);

  return (
    <section className="py-20 relative z-10">
      <div className="container px-4 mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16 space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-sm font-medium text-accent-foreground"
          >
            <Sparkles className="w-4 h-4" />
            Powerful Features
          </motion.div>

          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold text-foreground"
          >
            Built for Every Family
          </motion.h2>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed"
          >
            Thoughtfully designed features to bring your family closer together,
            securely and beautifully, across all generations.
          </motion.p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {features.map((feature, index) => (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setSelectedFeature(feature)}
                      className={cn(
                        "group relative w-full p-7 rounded-2xl border-2 text-left transition-all duration-300 hover:shadow-2xl hover:-translate-y-2",
                        "bg-card backdrop-blur-sm",
                        feature.borderColor,
                        "hover:border-primary/40"
                      )}
                    >
                      {/* Icon with pulse effect */}
                      <div className={cn(
                        "relative w-14 h-14 rounded-2xl flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110",
                        feature.bgColor,
                        feature.color
                      )}>
                        <feature.icon className="w-7 h-7 relative z-10" strokeWidth={2} />
                        <div className={cn(
                          "absolute inset-0 rounded-2xl animate-pulse opacity-0 group-hover:opacity-30 transition-opacity",
                          feature.bgColor
                        )} />
                      </div>
                      
                      <h3 className={cn(
                        "text-xl font-bold mb-3 transition-colors",
                        "text-foreground group-hover:text-primary"
                      )}>
                        {feature.title}
                      </h3>
                      
                      <p className="text-sm text-muted-foreground mb-5 leading-relaxed line-clamp-3">
                        {feature.description}
                      </p>

                      {/* Explore CTA */}
                      <div className={cn(
                        "flex items-center gap-2 font-medium transition-all duration-300",
                        feature.color,
                        "opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
                      )}>
                        <span className="text-sm">Learn More</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>

                      {/* Hover Glow Effect */}
                      <div className={cn(
                        "absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none",
                        feature.bgColor
                      )} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="font-semibold mb-1">{feature.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Click to explore this feature in detail
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Feature Detail Dialog */}
      <Dialog open={!!selectedFeature} onOpenChange={(open) => !open && setSelectedFeature(null)}>
        <GlassDialogContent className="max-w-2xl bg-card/98 backdrop-blur-xl border-primary/20 shadow-2xl">
          {selectedFeature && (
            <div className="relative">
              <DialogHeader className="mb-6">
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-lg",
                  selectedFeature.bgColor,
                  selectedFeature.color
                )}>
                  <selectedFeature.icon className="w-8 h-8" strokeWidth={2} />
                </div>
                <DialogTitle className="text-2xl font-bold flex flex-wrap items-center gap-3">
                  {selectedFeature.title}
                  <span className={cn(
                    "text-xs px-3 py-1.5 rounded-full border font-medium",
                    selectedFeature.bgColor,
                    selectedFeature.color,
                    selectedFeature.borderColor
                  )}>
                    Premium Feature
                  </span>
                </DialogTitle>
                <DialogDescription className="text-base text-muted-foreground mt-3 leading-relaxed">
                  {selectedFeature.longDescription}
                </DialogDescription>
              </DialogHeader>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Capabilities List */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-foreground flex items-center gap-2">
                    <Database className="w-4 h-4 text-primary" /> 
                    Capabilities
                  </h4>
                  <ul className="space-y-3">
                    {selectedFeature.features.map((item, i) => (
                      <motion.li 
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-start gap-3 text-sm text-muted-foreground"
                      >
                        <Check className="w-5 h-5 text-secondary mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
                
                {/* Benefit Card */}
                <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10">
                  <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Heart className="w-5 h-5 text-primary" fill="currentColor" /> 
                    The Benefit
                  </h4>
                  <p className="text-sm text-muted-foreground italic leading-relaxed">
                    "{selectedFeature.benefit}"
                  </p>
                  
                  {/* Additional visual element */}
                  <div className="mt-4 pt-4 border-t border-primary/10">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Lock className="w-3 h-3" />
                      <span>Encrypted & Secure</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="mt-8 pt-6 border-t border-border flex justify-end gap-3">
                <button
                  onClick={() => setSelectedFeature(null)}
                  className="px-5 py-2.5 rounded-xl font-medium text-muted-foreground hover:bg-muted transition-colors"
                >
                  Close
                </button>
                <button
                  className="px-5 py-2.5 rounded-xl font-medium bg-primary text-white hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 flex items-center gap-2"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </GlassDialogContent>
      </Dialog>
    </section>
  );
}