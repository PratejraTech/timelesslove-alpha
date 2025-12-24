# Stripe Integration Setup Guide

This guide will help you set up Stripe for Timeless Love's checkout and subscription system.

## 🎯 Overview

The Stripe integration includes:
- ✅ Frontend checkout with Stripe Elements
- ✅ Backend subscription management (Supabase Edge Functions)
- ✅ Webhook handling for subscription events
- ✅ Free alpha tier support
- ✅ Pricing modal after signup

## 📋 Prerequisites

1. A Stripe account (sign up at https://stripe.com)
2. Supabase project configured
3. Node.js and pnpm installed

## 🔧 Environment Variables Setup

### Frontend (.env)

Create a `.env` file in the root directory:

```env
# Stripe Publishable Key (starts with pk_test_ or pk_live_)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
```

### Backend (Supabase Secrets)

Set these secrets in your Supabase dashboard:

1. Go to: **Project Settings** → **Edge Functions** → **Secrets**

2. Add the following secrets:

```bash
# Stripe Secret Key (starts with sk_test_ or sk_live_)
STRIPE_SECRET_KEY=sk_test_your_secret_key_here

# Stripe Webhook Secret (starts with whsec_)
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

## 🔑 Getting Your Stripe Keys

### 1. Get Publishable and Secret Keys

1. Log in to your [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Developers** → **API keys**
3. Copy your **Publishable key** (pk_test_...)
4. Click **Reveal test key** and copy your **Secret key** (sk_test_...)

### 2. Create Webhook Endpoint

1. In Stripe Dashboard, go to **Developers** → **Webhooks**
2. Click **Add endpoint**
3. Enter your webhook URL:
   ```
   https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-6d1a5f12/stripe-webhook
   ```
4. Select events to listen for:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Click **Add endpoint**
6. Copy the **Signing secret** (whsec_...)

## 💰 Create Products and Prices

### Option 1: Using Stripe Dashboard (Recommended for Testing)

1. Go to **Products** → **Add product**
2. Create these products:

#### Child Tier (Free)
- **Name**: Child Plan
- **Price**: $0.00 USD
- **Billing period**: Monthly
- **Price ID**: Copy this (e.g., price_1ABC123...)

#### Teenager Tier (Alpha Free)
- **Name**: Teenager Plan
- **Price**: $0.00 USD (or $5.00 for future)
- **Billing period**: Monthly
- **Price ID**: Copy this

#### Basic Adult Tier (Alpha Free)
- **Name**: Basic Adult Plan
- **Price**: $0.00 USD (or $10.00 for future)
- **Billing period**: Monthly
- **Price ID**: Copy this

### Option 2: Using Stripe CLI

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Create products
stripe products create --name="Child Plan"
stripe prices create --product=prod_XXX --unit-amount=0 --currency=usd --recurring[interval]=month

stripe products create --name="Teenager Plan"
stripe prices create --product=prod_YYY --unit-amount=500 --currency=usd --recurring[interval]=month

stripe products create --name="Basic Adult Plan"
stripe prices create --product=prod_ZZZ --unit-amount=1000 --currency=usd --recurring[interval]=month
```

## 🔄 Update Price IDs in Code

Once you have your Price IDs, update `/supabase/functions/server/stripe.tsx`:

```typescript
export const PRICE_IDS = {
  child: 'price_YOUR_CHILD_PRICE_ID',
  teenager: 'price_YOUR_TEEN_PRICE_ID',
  'basic-adult': 'price_YOUR_ADULT_PRICE_ID',
};
```

## 🧪 Testing

### Test Cards

Use these test card numbers in development:

| Card Number | Description |
|-------------|-------------|
| 4242 4242 4242 4242 | Successful payment |
| 4000 0000 0000 0002 | Card declined |
| 4000 0025 0000 3155 | Requires authentication |

- **Expiry**: Any future date (e.g., 12/34)
- **CVC**: Any 3 digits (e.g., 123)
- **ZIP**: Any 5 digits (e.g., 12345)

### Test Webhooks Locally

```bash
# Forward webhooks to local server
stripe listen --forward-to https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-6d1a5f12/stripe-webhook

# Trigger test events
stripe trigger customer.subscription.created
```

## 📊 API Endpoints

Your backend now has these Stripe endpoints:

### Create Subscription
```bash
POST /make-server-6d1a5f12/create-subscription
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "priceId": "price_xxx",
  "paymentMethodId": "pm_xxx" // Optional for free plans
}
```

### Get Subscription
```bash
GET /make-server-6d1a5f12/subscription
Authorization: Bearer {access_token}
```

### Cancel Subscription
```bash
POST /make-server-6d1a5f12/cancel-subscription
Authorization: Bearer {access_token}
```

### Webhook Handler
```bash
POST /make-server-6d1a5f12/stripe-webhook
stripe-signature: {signature_from_stripe}
```

## 🚀 Deployment Checklist

Before going to production:

- [ ] Switch to live Stripe keys (pk_live_, sk_live_)
- [ ] Update webhook endpoint to production URL
- [ ] Set production environment variables
- [ ] Update Price IDs to production prices
- [ ] Enable Stripe radar for fraud protection
- [ ] Configure tax collection if needed
- [ ] Set up billing portal for customers
- [ ] Test entire flow in production

## 🎨 User Flow

1. **Signup**: User creates account with SignupForm
2. **Pricing Modal**: Automatically shown after signup
3. **Select Plan**: User chooses Child, Teenager, or Basic Adult
4. **Checkout**: CheckoutView shows plan details
   - Free plans: Instant activation (no card required)
   - Paid plans: Stripe Elements payment form
5. **Success**: Subscription created, user redirected to app

## 🔒 Security Notes

- ✅ Never expose `STRIPE_SECRET_KEY` in frontend code
- ✅ Always verify webhook signatures
- ✅ Use Supabase auth to protect API endpoints
- ✅ Store sensitive data server-side only
- ✅ Follow PCI compliance guidelines

## 🐛 Troubleshooting

### "No such price" error
- Verify Price IDs in `stripe.tsx` match your Stripe dashboard
- Ensure you're using test keys with test prices (or live with live)

### Webhook signature verification failed
- Check `STRIPE_WEBHOOK_SECRET` matches your endpoint
- Ensure webhook URL is correct in Stripe dashboard

### Payment method attachment failed
- Confirm payment method was created successfully
- Check customer exists before attaching

### Subscription not created
- Check server logs in Supabase Edge Functions
- Verify Supabase service role key has correct permissions

## 📚 Additional Resources

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe Elements](https://stripe.com/docs/stripe-js)
- [Subscription Billing Guide](https://stripe.com/docs/billing/subscriptions/overview)
- [Webhook Best Practices](https://stripe.com/docs/webhooks/best-practices)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)

## 🎉 Support

If you encounter issues:
1. Check the browser console for frontend errors
2. Check Supabase Edge Function logs for backend errors
3. Review Stripe Dashboard logs for webhook events
4. Verify all environment variables are set correctly

---

**Ready to test?** 
1. Set your environment variables
2. Create your Stripe products
3. Run the app and try signing up!
