// Stripe integration for Timeless Love
// Handles subscription creation, payment processing, and webhook events

import Stripe from 'npm:stripe@14.10.0';
import { createClient } from 'npm:@supabase/supabase-js@2.89.0';

// Initialize Stripe with secret key
const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2024-11-20.acacia',
});

// Initialize Supabase client with service role
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') || '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
);

// Price IDs for different tiers
export const PRICE_IDS = {
  child: 'price_child_free',
  teenager: 'price_teen_alpha',
  'basic-adult': 'price_adult_alpha',
};

/**
 * Create or retrieve a Stripe customer for a user
 */
export async function getOrCreateStripeCustomer(userId: string, email: string): Promise<string> {
  try {
    // Check if customer already exists in our database
    const { data: existingCustomer } = await supabase
      .from('kv_store_6d1a5f12')
      .select('value')
      .eq('key', `stripe_customer:${userId}`)
      .single();

    if (existingCustomer?.value) {
      return existingCustomer.value as string;
    }

    // Create new Stripe customer
    const customer = await stripe.customers.create({
      email,
      metadata: {
        supabase_user_id: userId,
      },
    });

    // Store customer ID in database
    await supabase
      .from('kv_store_6d1a5f12')
      .insert({
        key: `stripe_customer:${userId}`,
        value: customer.id,
      });

    console.log(`Created Stripe customer ${customer.id} for user ${userId}`);
    return customer.id;
  } catch (error) {
    console.error('Error creating Stripe customer:', error);
    throw new Error(`Failed to create Stripe customer: ${error.message}`);
  }
}

/**
 * Create a subscription for a user
 */
export async function createSubscription(params: {
  userId: string;
  email: string;
  priceId: string;
  paymentMethodId?: string;
}): Promise<{ subscriptionId: string; clientSecret?: string; status: string }> {
  const { userId, email, priceId, paymentMethodId } = params;

  try {
    // Get or create customer
    const customerId = await getOrCreateStripeCustomer(userId, email);

    // For free plans, just create a record without actual Stripe subscription
    if (priceId === PRICE_IDS.child || priceId.includes('free') || priceId.includes('alpha')) {
      const freeSubId = `free_${userId}_${Date.now()}`;
      
      await supabase
        .from('kv_store_6d1a5f12')
        .insert({
          key: `subscription:${userId}`,
          value: JSON.stringify({
            id: freeSubId,
            status: 'active',
            plan: priceId,
            createdAt: new Date().toISOString(),
            isFree: true,
          }),
        });

      console.log(`Created free subscription ${freeSubId} for user ${userId}`);
      return {
        subscriptionId: freeSubId,
        status: 'active',
      };
    }

    // Attach payment method if provided
    if (paymentMethodId) {
      await stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });

      // Set as default payment method
      await stripe.customers.update(customerId, {
        invoice_settings: {
          default_payment_method: paymentMethodId,
        },
      });
    }

    // Create subscription
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        supabase_user_id: userId,
      },
    });

    // Store subscription in database
    await supabase
      .from('kv_store_6d1a5f12')
      .insert({
        key: `subscription:${userId}`,
        value: JSON.stringify({
          id: subscription.id,
          status: subscription.status,
          plan: priceId,
          createdAt: new Date().toISOString(),
          customerId,
        }),
      });

    // Get client secret from payment intent
    const latestInvoice = subscription.latest_invoice as Stripe.Invoice;
    const paymentIntent = latestInvoice?.payment_intent as Stripe.PaymentIntent;

    console.log(`Created subscription ${subscription.id} for user ${userId}`);

    return {
      subscriptionId: subscription.id,
      clientSecret: paymentIntent?.client_secret,
      status: subscription.status,
    };
  } catch (error) {
    console.error('Error creating subscription:', error);
    throw new Error(`Failed to create subscription: ${error.message}`);
  }
}

/**
 * Get subscription for a user
 */
export async function getUserSubscription(userId: string): Promise<any> {
  try {
    const { data } = await supabase
      .from('kv_store_6d1a5f12')
      .select('value')
      .eq('key', `subscription:${userId}`)
      .single();

    if (!data?.value) {
      return null;
    }

    return JSON.parse(data.value as string);
  } catch (error) {
    console.error('Error getting user subscription:', error);
    return null;
  }
}

/**
 * Cancel subscription
 */
export async function cancelSubscription(userId: string): Promise<void> {
  try {
    const subscription = await getUserSubscription(userId);
    
    if (!subscription) {
      throw new Error('No subscription found for user');
    }

    // Don't cancel free subscriptions via Stripe
    if (subscription.isFree) {
      await supabase
        .from('kv_store_6d1a5f12')
        .delete()
        .eq('key', `subscription:${userId}`);
      
      console.log(`Cancelled free subscription for user ${userId}`);
      return;
    }

    // Cancel Stripe subscription
    await stripe.subscriptions.cancel(subscription.id);

    // Update database
    await supabase
      .from('kv_store_6d1a5f12')
      .update({
        value: JSON.stringify({
          ...subscription,
          status: 'canceled',
          canceledAt: new Date().toISOString(),
        }),
      })
      .eq('key', `subscription:${userId}`);

    console.log(`Cancelled subscription ${subscription.id} for user ${userId}`);
  } catch (error) {
    console.error('Error canceling subscription:', error);
    throw new Error(`Failed to cancel subscription: ${error.message}`);
  }
}

/**
 * Handle Stripe webhook events
 */
export async function handleWebhook(payload: string, signature: string): Promise<void> {
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  
  if (!webhookSecret) {
    throw new Error('Webhook secret not configured');
  }

  try {
    const event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);

    console.log(`Processing webhook event: ${event.type}`);

    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata.supabase_user_id;

        if (userId) {
          await supabase
            .from('kv_store_6d1a5f12')
            .upsert({
              key: `subscription:${userId}`,
              value: JSON.stringify({
                id: subscription.id,
                status: subscription.status,
                plan: subscription.items.data[0].price.id,
                updatedAt: new Date().toISOString(),
              }),
            });
          console.log(`Updated subscription for user ${userId}: ${subscription.status}`);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata.supabase_user_id;

        if (userId) {
          await supabase
            .from('kv_store_6d1a5f12')
            .delete()
            .eq('key', `subscription:${userId}`);
          console.log(`Deleted subscription for user ${userId}`);
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log(`Payment succeeded for invoice ${invoice.id}`);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log(`Payment failed for invoice ${invoice.id}`);
        // TODO: Send notification to user
        break;
      }

      default:
        console.log(`Unhandled webhook event type: ${event.type}`);
    }
  } catch (error) {
    console.error('Webhook processing error:', error);
    throw new Error(`Webhook processing failed: ${error.message}`);
  }
}
