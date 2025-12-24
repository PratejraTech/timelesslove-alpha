import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { CheckoutForm } from './CheckoutForm';
import { X, Shield, Lock, CreditCard } from 'lucide-react';
import { SoftButton } from '../ui/soft-button';
import { createSubscription, getPriceId } from '../../../lib/stripe-client';
import { toast } from 'sonner';

// Initialize Stripe - replace with your publishable key
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder');

interface CheckoutViewProps {
  selectedPlan: 'child' | 'teenager' | 'basic-adult';
  onClose: () => void;
  onSuccess?: () => void;
}

const planDetails = {
  'child': {
    name: 'Child',
    price: 0,
    description: 'For the little ones',
    priceId: 'price_child_free'
  },
  'teenager': {
    name: 'Teenager',
    price: 0,
    originalPrice: 5,
    description: 'For the growing storytellers',
    priceId: 'price_teen_alpha'
  },
  'basic-adult': {
    name: 'Basic Adult',
    price: 0,
    originalPrice: 10,
    description: 'For parents and guardians',
    priceId: 'price_adult_alpha'
  }
};

export function CheckoutView({ selectedPlan, onClose, onSuccess }: CheckoutViewProps) {
  const plan = planDetails[selectedPlan];
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCheckoutSuccess = async () => {
    setIsProcessing(true);
    
    try {
      // Get the price ID for the selected plan
      const priceId = getPriceId(selectedPlan);
      
      // Create subscription via backend
      const result = await createSubscription({ priceId });
      
      if (result.success) {
        toast.success(`${plan.name} plan activated successfully!`);
        onSuccess?.();
      } else {
        toast.error(result.error || 'Failed to activate plan');
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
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
        className="relative w-full max-w-2xl bg-white dark:bg-card rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-muted/50 hover:bg-muted transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid md:grid-cols-2 divide-x divide-border">
          {/* Plan Summary */}
          <div className="p-8 bg-gradient-to-br from-primary/5 to-secondary/5">
            <div className="mb-6">
              <div className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
                Alpha Access
              </div>
              <h2 className="text-2xl font-bold mb-2">{plan.name}</h2>
              <p className="text-muted-foreground">{plan.description}</p>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">${plan.price}</span>
                {plan.originalPrice && (
                  <span className="text-lg text-muted-foreground line-through">
                    ${plan.originalPrice}/mo
                  </span>
                )}
              </div>
              <p className="text-sm text-primary mt-2">
                {plan.price === 0 ? '100% Free during Alpha' : 'Special alpha pricing'}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Shield className="w-5 h-5 text-primary" />
                <span>Secure checkout with Stripe</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Lock className="w-5 h-5 text-primary" />
                <span>Your data is encrypted</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <CreditCard className="w-5 h-5 text-primary" />
                <span>No payment required during alpha</span>
              </div>
            </div>
          </div>

          {/* Checkout Form */}
          <div className="p-8">
            <h3 className="text-xl font-semibold mb-6">Complete Your Registration</h3>
            
            {plan.price === 0 ? (
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  Great news! This plan is completely free during our alpha phase.
                </p>
                
                <SoftButton
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={handleCheckoutSuccess}
                  disabled={isProcessing}
                  loading={isProcessing}
                  loadingText="Activating..."
                >
                  Activate {plan.name} Plan
                </SoftButton>

                <p className="text-xs text-center text-muted-foreground">
                  By activating, you agree to our Terms of Service and Privacy Policy
                </p>
              </div>
            ) : (
              <Elements stripe={stripePromise}>
                <CheckoutForm
                  plan={plan}
                  onSuccess={handleCheckoutSuccess}
                  onCancel={onClose}
                />
              </Elements>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}