import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Clock, Mic, Sparkles, ArrowRight, Check, Heart, Lock, Database, Accessibility } from 'lucide-react';
import { Dialog, GlassDialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/glass-dialog';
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
    color: 'text-indigo-600 dark:text-indigo-400',
    bgColor: 'bg-indigo-50 dark:bg-indigo-900/20',
    borderColor: 'border-indigo-200 dark:border-indigo-800',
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
    color: 'text-rose-600 dark:text-rose-400',
    bgColor: 'bg-rose-50 dark:bg-rose-900/20',
    borderColor: 'border-rose-200 dark:border-rose-800',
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
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-900/20',
    borderColor: 'border-amber-200 dark:border-amber-800',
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
    color: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-50 dark:bg-emerald-900/20',
    borderColor: 'border-emerald-200 dark:border-emerald-800',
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
    <section className="py-16 relative z-10">
      <div className="container px-4 mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Built for Every Family
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Powerful features designed to bring your family closer together, securely and beautifully.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {features.map((feature, index) => (
            <motion.button
              key={feature.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setSelectedFeature(feature)}
              className={cn(
                "group relative p-6 rounded-2xl border text-left transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
                "bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm",
                feature.borderColor
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors",
                feature.bgColor,
                feature.color
              )}>
                <feature.icon className="w-6 h-6" />
              </div>
              
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {feature.title}
              </h3>
              
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 line-clamp-3">
                {feature.description}
              </p>

              <div className="flex items-center text-sm font-medium text-indigo-600 dark:text-indigo-400 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                Explore <ArrowRight className="w-4 h-4 ml-1" />
              </div>

              {/* Hover Glow Effect */}
              <div className={cn(
                "absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none",
                feature.bgColor.replace('/20', '') 
              )} />
            </motion.button>
          ))}
        </div>
      </div>

      <Dialog open={!!selectedFeature} onOpenChange={(open) => !open && setSelectedFeature(null)}>
        <GlassDialogContent className="max-w-2xl bg-white/95 dark:bg-slate-900/95 border-none shadow-2xl">
          {selectedFeature && (
            <div className="relative">
              <DialogHeader className="mb-6">
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center mb-4",
                  selectedFeature.bgColor,
                  selectedFeature.color
                )}>
                  <selectedFeature.icon className="w-8 h-8" />
                </div>
                <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                  {selectedFeature.title}
                  <span className={cn(
                    "text-xs px-2 py-1 rounded-full border bg-opacity-50",
                    selectedFeature.bgColor,
                    selectedFeature.color,
                    selectedFeature.borderColor
                  )}>
                    Feature Highlight
                  </span>
                </DialogTitle>
                <DialogDescription className="text-base text-slate-600 dark:text-slate-300 mt-2">
                  {selectedFeature.longDescription}
                </DialogDescription>
              </DialogHeader>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <Database className="w-4 h-4 text-indigo-500" /> Capabilities
                  </h4>
                  <ul className="space-y-3">
                    {selectedFeature.features.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-100 dark:border-slate-700">
                  <h4 className="font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                    <Heart className="w-4 h-4 text-pink-500" /> The Benefit
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 italic">
                    "{selectedFeature.benefit}"
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex justify-end">
                <button
                  onClick={() => setSelectedFeature(null)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                >
                  Close Details
                </button>
              </div>
            </div>
          )}
        </GlassDialogContent>
      </Dialog>
    </section>
  );
}
