# 🚀 Quick Start - Stripe Integration

## ✅ What's Done

All 3 tasks completed:
1. ✅ **LoginForm** - Updated with Logo and matching design
2. ✅ **Stripe Backend** - Full integration with 4 API endpoints
3. ✅ **Pricing Modal** - Automatically shown after signup

## ⚡ Get Started (15 minutes)

### Step 1: Environment Variables (2 min)

```bash
# Copy example file
cp .env.example .env
```

Edit `.env` and add your Stripe publishable key:
```
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_KEY_HERE
```

Get it from: https://dashboard.stripe.com/apikeys

### Step 2: Supabase Secrets (3 min)

Go to Supabase Dashboard → Settings → Edge Functions → Secrets

Add:
- `STRIPE_SECRET_KEY` = sk_test_YOUR_KEY
- `STRIPE_WEBHOOK_SECRET` = whsec_YOUR_KEY

### Step 3: Create Stripe Products (10 min)

In Stripe Dashboard → Products → Add product:

1. **Child Plan** - $0/month
2. **Teenager Plan** - $0/month  
3. **Basic Adult Plan** - $0/month

Copy the Price IDs (price_xxx)

### Step 4: Update Price IDs

Edit `/supabase/functions/server/stripe.tsx`:

```typescript
export const PRICE_IDS = {
  child: 'price_YOUR_CHILD_ID',
  teenager: 'price_YOUR_TEEN_ID',
  'basic-adult': 'price_YOUR_ADULT_ID',
};
```

Also update `/src/lib/stripe-client.ts` with the same IDs.

### Step 5: Test! 🎉

```bash
npm run dev
```

**Test Flow:**
1. Click "Sign Up"
2. Complete form
3. Pricing modal appears automatically ✨
4. Select a plan
5. Activate (instant for free plans)
6. Success!

## 📚 Full Documentation

- **STRIPE_SETUP.md** - Detailed setup guide
- **IMPLEMENTATION_SUMMARY.md** - Complete technical docs

## 🧪 Test Cards

Use for testing paid plans:
- **4242 4242 4242 4242** - Success
- Expiry: Any future date (12/34)
- CVC: Any 3 digits (123)

## 📁 New Files Created

```
/src/app/components/checkout/
  ├── CheckoutView.tsx       # Main checkout modal
  ├── CheckoutForm.tsx       # Stripe payment form
  └── PricingModal.tsx       # Pricing tier selection

/supabase/functions/server/
  └── stripe.tsx             # Backend integration

/src/lib/
  └── stripe-client.ts       # API client utilities
```

## 🔗 Key Integration Points

### Signup Flow
```
SignupForm → handleSignupSuccess → PricingModal → CheckoutView → Success
```

### API Endpoints
- POST `/create-subscription` - Create subscription
- GET `/subscription` - Get current subscription  
- POST `/cancel-subscription` - Cancel subscription
- POST `/stripe-webhook` - Handle Stripe events

## ⚠️ Important

- Free plans work immediately (no Stripe API calls)
- Paid plans require valid Stripe keys
- Webhook is optional for testing
- All code follows QLDS design system

## 🆘 Common Issues

**"No such price"** → Update Price IDs in stripe.tsx  
**"Invalid key"** → Check .env file has correct keys  
**"No session"** → User must be signed in  

## ✨ Features

- ✅ Automatic pricing modal after signup
- ✅ Stripe Elements integration
- ✅ Free tier instant activation
- ✅ Backend subscription management
- ✅ Webhook event handling
- ✅ Matching auth modal designs
- ✅ Toast notifications
- ✅ Error handling
- ✅ Loading states

---

**Ready in 15 minutes! 🚀**
