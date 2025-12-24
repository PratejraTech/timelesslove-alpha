import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check } from 'lucide-react';
import { SoftButton } from '../ui/soft-button';
import { CheckoutView } from './CheckoutView';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function PricingModal({ isOpen, onClose, onSuccess }: PricingModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<'child' | 'teenager' | 'basic-adult' | null>(null);

  const tiers = [
    {
      id: 'child' as const,
      name: 'Child',
      price: '$0',
      originalPrice: '$0',
      description: 'For the little ones.',
      features: [
        'Safe, curated viewing',
        'Simplified interface',
        'No ads or tracking',
        'Family-only access'
      ],
      cta: 'Get Started',
      highlight: false
    },
    {
      id: 'teenager' as const,
      name: 'Teenager',
      price: 'Free',
      originalPrice: '$5/mo',
      description: 'For the growing storytellers.',
      features: [
        'Upload photos & videos',
        'Comment & react',
        'Custom profile themes',
        'Private journals'
      ],
      cta: 'Start Free',
      highlight: false
    },
    {
      id: 'basic-adult' as const,
      name: 'Basic Adult',
      price: 'Free',
      originalPrice: '$10/mo',
      description: 'For parents and guardians.',
      features: [
        'Manage family unit',
        'Invite up to 10 members',
        'Unlimited storage (Alpha)',
        'Advanced privacy controls',
        'Export family archive'
      ],
      cta: 'Join Alpha',
      highlight: true
    }
  ];

  const handleSelectPlan = (planId: 'child' | 'teenager' | 'basic-adult') => {
    setSelectedPlan(planId);
  };

  const handleCheckoutSuccess = () => {
    setSelectedPlan(null);
    onSuccess?.();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15, 23, 42, 0.7)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-6xl bg-white dark:bg-card rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-muted/50 hover:bg-muted transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-8">
              {/* Header */}
              <div className="text-center mb-12">
                <div className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-4">
                  Alpha Access
                </div>
                <h1 className="text-4xl md:text-5xl font-bold mb-6">
                  Simple, Transparent Pricing
                </h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                  During our Alpha phase, all features are completely free. Secure your family's legacy today.
                </p>
              </div>

              {/* Pricing Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {tiers.map((tier) => (
                  <motion.div
                    key={tier.id}
                    whileHover={{ scale: 1.02 }}
                    className={`relative p-8 flex flex-col rounded-2xl border-2 transition-all ${
                      tier.highlight 
                        ? 'border-primary shadow-xl bg-primary/5' 
                        : 'border-border bg-white/40 dark:bg-black/40 hover:border-primary/50'
                    }`}
                  >
                    {tier.highlight && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                        Most Popular
                      </div>
                    )}

                    <div className="mb-8">
                      <h3 className="text-lg font-semibold text-muted-foreground mb-2">{tier.name}</h3>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-bold">{tier.price}</span>
                        {tier.originalPrice !== '$0' && (
                          <span className="text-lg text-muted-foreground line-through">
                            {tier.originalPrice}
                          </span>
                        )}
                      </div>
                      <p className="mt-4 text-sm text-muted-foreground">{tier.description}</p>
                    </div>

                    <ul className="space-y-4 mb-8 flex-1">
                      {tier.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-3 text-sm">
                          <Check className="w-5 h-5 text-primary shrink-0" strokeWidth={3} />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="space-y-3">
                      <SoftButton 
                        variant={tier.highlight ? 'primary' : 'secondary'}
                        size="lg"
                        className="w-full"
                        onClick={() => handleSelectPlan(tier.id)}
                      >
                        {tier.cta}
                      </SoftButton>
                      {tier.id === 'basic-adult' && (
                        <p className="text-xs text-center text-muted-foreground">
                          Payments powered by Stripe
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Checkout Modal */}
      <AnimatePresence>
        {selectedPlan && (
          <CheckoutView
            selectedPlan={selectedPlan}
            onClose={() => setSelectedPlan(null)}
            onSuccess={handleCheckoutSuccess}
          />
        )}
      </AnimatePresence>
    </AnimatePresence>
  );
}
