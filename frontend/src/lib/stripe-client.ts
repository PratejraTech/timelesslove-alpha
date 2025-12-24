/**
 * Stripe API client for Timeless Love
 * Handles all Stripe-related API calls to the backend
 */

import { projectId, publicAnonKey } from '../../utils/supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-6d1a5f12`;

/**
 * Get authorization header with current user's access token
 */
function getAuthHeader(): Record<string, string> {
  // Get access token from Supabase auth
  const session = localStorage.getItem('sb-' + projectId + '-auth-token');
  
  if (!session) {
    throw new Error('No active session found');
  }

  try {
    const parsed = JSON.parse(session);
    const accessToken = parsed.access_token;
    
    return {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    };
  } catch (error) {
    throw new Error('Failed to parse session token');
  }
}

/**
 * Create a subscription for the current user
 */
export async function createSubscription(params: {
  priceId: string;
  paymentMethodId?: string;
}): Promise<{
  success: boolean;
  subscriptionId: string;
  clientSecret?: string;
  status: string;
  error?: string;
}> {
  try {
    const response = await fetch(`${API_BASE}/create-subscription`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify(params),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        subscriptionId: '',
        status: 'failed',
        error: data.message || data.error || 'Subscription creation failed',
      };
    }

    return data;
  } catch (error: any) {
    console.error('Error creating subscription:', error);
    return {
      success: false,
      subscriptionId: '',
      status: 'failed',
      error: error.message || 'Network error',
    };
  }
}

/**
 * Get the current user's subscription
 */
export async function getUserSubscription(): Promise<{
  success: boolean;
  subscription: any;
  error?: string;
}> {
  try {
    const response = await fetch(`${API_BASE}/subscription`, {
      method: 'GET',
      headers: getAuthHeader(),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        subscription: null,
        error: data.message || data.error || 'Failed to fetch subscription',
      };
    }

    return data;
  } catch (error: any) {
    console.error('Error fetching subscription:', error);
    return {
      success: false,
      subscription: null,
      error: error.message || 'Network error',
    };
  }
}

/**
 * Cancel the current user's subscription
 */
export async function cancelSubscription(): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const response = await fetch(`${API_BASE}/cancel-subscription`, {
      method: 'POST',
      headers: getAuthHeader(),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.message || data.error || 'Failed to cancel subscription',
      };
    }

    return data;
  } catch (error: any) {
    console.error('Error canceling subscription:', error);
    return {
      success: false,
      error: error.message || 'Network error',
    };
  }
}

/**
 * Plan price IDs mapping
 * Update these with your actual Stripe price IDs
 */
export const PLAN_PRICE_IDS = {
  child: 'price_child_free',
  teenager: 'price_teen_alpha',
  'basic-adult': 'price_adult_alpha',
} as const;

/**
 * Get price ID for a plan
 */
export function getPriceId(plan: 'child' | 'teenager' | 'basic-adult'): string {
  return PLAN_PRICE_IDS[plan];
}

/**
 * Check if a plan is free
 */
export function isFreePlan(plan: string): boolean {
  return plan.includes('free') || plan.includes('alpha') || plan === PLAN_PRICE_IDS.child;
}