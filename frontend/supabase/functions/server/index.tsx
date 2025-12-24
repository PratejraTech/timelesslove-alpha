import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { HTTPException } from "npm:hono/http-exception";
import { createClient } from 'npm:@supabase/supabase-js@2.89.0';
import * as kv from "./kv_store.tsx";
import * as stripe from "./stripe.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Global Error Handler
app.onError((err, c) => {
  console.error('Server Error:', err);

  if (err instanceof HTTPException) {
    return c.json({
      error: err.message,
      detail: err.message, // For frontend compatibility
      status: err.status
    }, err.status);
  }

  return c.json({
    error: 'Internal Server Error',
    detail: 'An unexpected error occurred on the server.',
    status: 500
  }, 500);
});

// Not Found Handler
app.notFound((c) => {
  return c.json({
    error: 'Not Found',
    detail: `Route not found: ${c.req.path}`,
    status: 404
  }, 404);
});

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') || '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
);

// Health check endpoint
app.get("/make-server-6d1a5f12/health", (c) => {
  return c.json({ status: "ok" });
});

// ==================== STRIPE ROUTES ====================

/**
 * Create subscription for a user
 * POST /make-server-6d1a5f12/create-subscription
 */
app.post("/make-server-6d1a5f12/create-subscription", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      throw new HTTPException(401, { message: 'Authorization required' });
    }

    // Verify user
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (authError || !user) {
      throw new HTTPException(401, { message: 'Invalid authorization token' });
    }

    const body = await c.req.json();
    const { priceId, paymentMethodId } = body;

    if (!priceId) {
      throw new HTTPException(400, { message: 'priceId is required' });
    }

    console.log(`Creating subscription for user ${user.id} with price ${priceId}`);

    const result = await stripe.createSubscription({
      userId: user.id,
      email: user.email || '',
      priceId,
      paymentMethodId,
    });

    return c.json({
      success: true,
      subscriptionId: result.subscriptionId,
      clientSecret: result.clientSecret,
      status: result.status,
    });
  } catch (error) {
    console.error('Error creating subscription:', error);
    
    if (error instanceof HTTPException) {
      throw error;
    }
    
    throw new HTTPException(500, { 
      message: `Subscription creation failed: ${error.message}` 
    });
  }
});

/**
 * Get user's current subscription
 * GET /make-server-6d1a5f12/subscription
 */
app.get("/make-server-6d1a5f12/subscription", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      throw new HTTPException(401, { message: 'Authorization required' });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (authError || !user) {
      throw new HTTPException(401, { message: 'Invalid authorization token' });
    }

    const subscription = await stripe.getUserSubscription(user.id);

    return c.json({
      success: true,
      subscription,
    });
  } catch (error) {
    console.error('Error fetching subscription:', error);
    
    if (error instanceof HTTPException) {
      throw error;
    }
    
    throw new HTTPException(500, { 
      message: `Failed to fetch subscription: ${error.message}` 
    });
  }
});

/**
 * Cancel user's subscription
 * POST /make-server-6d1a5f12/cancel-subscription
 */
app.post("/make-server-6d1a5f12/cancel-subscription", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      throw new HTTPException(401, { message: 'Authorization required' });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (authError || !user) {
      throw new HTTPException(401, { message: 'Invalid authorization token' });
    }

    console.log(`Cancelling subscription for user ${user.id}`);

    await stripe.cancelSubscription(user.id);

    return c.json({
      success: true,
      message: 'Subscription cancelled successfully',
    });
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    
    if (error instanceof HTTPException) {
      throw error;
    }
    
    throw new HTTPException(500, { 
      message: `Failed to cancel subscription: ${error.message}` 
    });
  }
});

/**
 * Stripe webhook endpoint
 * POST /make-server-6d1a5f12/stripe-webhook
 */
app.post("/make-server-6d1a5f12/stripe-webhook", async (c) => {
  try {
    const signature = c.req.header('stripe-signature');
    
    if (!signature) {
      throw new HTTPException(400, { message: 'Missing stripe-signature header' });
    }

    const payload = await c.req.text();

    await stripe.handleWebhook(payload, signature);

    return c.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    
    if (error instanceof HTTPException) {
      throw error;
    }
    
    throw new HTTPException(400, { 
      message: `Webhook processing failed: ${error.message}` 
    });
  }
});

Deno.serve(app.fetch);