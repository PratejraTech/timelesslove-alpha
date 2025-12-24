import React, { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { motion } from 'motion/react';
import { SoftButton } from '../ui/soft-button';
import { CreditCard } from 'lucide-react';

interface CheckoutFormProps {
  plan: {
    name: string;
    price: number;
    priceId: string;
  };
  onSuccess: () => void;
  onCancel: () => void;
}

export function CheckoutForm({ plan, onSuccess, onCancel }: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);
    setError(null);

    const cardElement = elements.getElement(CardElement);

    if (!cardElement) {
      setError('Card element not found');
      setProcessing(false);
      return;
    }

    try {
      // Create payment method
      const { error: pmError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (pmError) {
        setError(pmError.message || 'Payment failed');
        setProcessing(false);
        return;
      }

      // TODO: Call your backend to create subscription
      // For now, we'll just simulate success
      console.log('Payment method created:', paymentMethod?.id);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
      setProcessing(false);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: 'var(--foreground)',
        '::placeholder': {
          color: 'var(--muted-foreground)',
        },
      },
      invalid: {
        color: '#dc2626',
      },
    },
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Card Information
          </div>
        </label>
        <div className="p-4 rounded-xl border-2 border-border bg-input-background focus-within:border-primary transition-colors">
          <CardElement options={cardElementOptions} />
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm"
        >
          {error}
        </motion.div>
      )}

      <div className="space-y-3">
        <SoftButton
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={!stripe || processing}
          loading={processing}
          loadingText="Processing..."
        >
          Subscribe to {plan.name} - ${plan.price}/mo
        </SoftButton>

        <SoftButton
          type="button"
          variant="ghost"
          size="md"
          className="w-full"
          onClick={onCancel}
          disabled={processing}
        >
          Cancel
        </SoftButton>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        Payments are securely processed by Stripe. Your card information is never stored on our servers.
      </p>
    </form>
  );
}
