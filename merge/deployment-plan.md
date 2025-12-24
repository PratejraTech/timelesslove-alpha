# Cloudflare Pages Deployment Plan

**Purpose**: Step-by-step deployment strategy for Timeless Love frontend to Cloudflare Pages.

**Last Updated**: 2025-12-24
**Status**: Planning

---

## Architecture Overview

```
Frontend (Cloudflare Pages)
    ↓ HTTPS
Backend (Railway/Render/Cloudflare Workers)
    ↓ HTTPS
Supabase (Database + Storage + Auth)
```

**Frontend**: Static React app on Cloudflare Pages
**Backend**: FastAPI app on separate service
**Database**: Supabase PostgreSQL
**Storage**: Supabase Storage
**CDN**: Cloudflare global network

---

## Prerequisites

### 1. Cloudflare Account
- [x] Sign up at https://dash.cloudflare.com/
- [ ] Verify email
- [ ] Enable 2FA (recommended)

### 2. GitHub Repository
- [x] Code in GitHub repository
- [ ] Feature branch merged to main
- [ ] CI/CD tests passing

### 3. Backend Deployment
**CRITICAL**: Backend must be deployed BEFORE frontend

**Recommended Backend Platforms**:
1. **Railway** (easiest): https://railway.app/
2. **Render**: https://render.com/
3. **Cloudflare Workers** (Python support in beta)

**Backend URL**: Will be used as `VITE_API_BASE_URL` in frontend

---

## Phase 1: Backend Deployment

### Option A: Railway Deployment

**Step 1**: Create Railway account
- Visit https://railway.app/
- Sign in with GitHub

**Step 2**: Deploy FastAPI backend
```bash
# From backend directory
railway init
railway up
```

**Step 3**: Configure environment variables in Railway dashboard
```
SUPABASE_URL=https://fjevxcnpgydosicdyugt.supabase.co
SUPABASE_ANON_KEY=<from Supabase dashboard>
SUPABASE_SERVICE_ROLE_KEY=<from Supabase dashboard>
SUPABASE_DB_URL=<Supabase transaction pooler URL>
JWT_SECRET_KEY=<generate with: openssl rand -hex 32>
CORS_ORIGINS=https://timelesslove.pages.dev,https://app.timelesslove.com
STRIPE_SECRET_KEY=<from Stripe dashboard>
STRIPE_WEBHOOK_SECRET=<from Stripe dashboard>
```

**Step 4**: Get backend URL
- Copy generated URL (e.g., `https://backend-production-xyz.up.railway.app`)
- Will use as `VITE_API_BASE_URL`

**Step 5**: Run database migrations
```bash
railway run alembic upgrade head
```

---

### Option B: Render Deployment

**Step 1**: Create Render account
- Visit https://render.com/
- Sign in with GitHub

**Step 2**: Create new Web Service
- Select backend repository
- Runtime: Python 3
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

**Step 3**: Configure environment variables (same as Railway above)

**Step 4**: Get backend URL
- Copy Render URL (e.g., `https://timelesslove-api.onrender.com`)

---

## Phase 2: Frontend Build Configuration

### Update Environment Variables

**File**: `/frontend/.env.production`
```bash
# Supabase
VITE_SUPABASE_URL=https://fjevxcnpgydosicdyugt.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key from Supabase dashboard>

# Backend API
VITE_API_BASE_URL=https://your-backend-url.com
VITE_API_VERSION=v1

# Optional: Analytics, Error Tracking
VITE_SENTRY_DSN=<if using Sentry>
VITE_POSTHOG_KEY=<if using PostHog>
```

**CRITICAL**: Never commit `.env.production` to git!

### Verify Build Configuration

**File**: `/frontend/vite.config.ts`
```typescript
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true, // For production debugging
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
        },
      },
    },
  },
});
```

### Test Production Build Locally

```bash
cd frontend
bun run build
bun run preview

# Visit http://localhost:4173
# Test all critical flows
```

---

## Phase 3: Cloudflare Pages Setup

### Step 1: Connect Repository

1. Go to https://dash.cloudflare.com/
2. Select account
3. Navigate to **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**
4. Authorize GitHub access
5. Select `timelesslove-alpha` repository
6. Select `main` branch

### Step 2: Configure Build Settings

**Framework preset**: Vite
**Build command**: `cd frontend && bun run build`
**Build output directory**: `frontend/dist`
**Root directory**: `/`
**Node version**: 18 or later

### Step 3: Environment Variables

Add in Cloudflare Pages dashboard:

```
VITE_SUPABASE_URL=https://fjevxcnpgydosicdyugt.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
VITE_API_BASE_URL=<your-backend-url>
VITE_API_VERSION=v1
```

### Step 4: Deploy

- Click **Save and Deploy**
- Wait for build to complete (~2-5 minutes)
- Get deployment URL: `https://timelesslove.pages.dev`

### Step 5: Verify Deployment

Test checklist:
- [ ] Landing page loads
- [ ] Can sign up new user
- [ ] Can log in
- [ ] Can upload memory
- [ ] Can view feed
- [ ] Can add comment
- [ ] Can add reaction
- [ ] Images load from Supabase Storage
- [ ] API calls reach backend
- [ ] No CORS errors in console

---

## Phase 4: Custom Domain (Optional)

### Add Custom Domain

1. In Cloudflare Pages dashboard, go to **Custom domains**
2. Click **Set up a custom domain**
3. Enter domain: `app.timelesslove.com`
4. Cloudflare will provide DNS records

### Configure DNS

If domain is on Cloudflare:
- DNS records automatically configured
- SSL certificate auto-provisioned

If domain is elsewhere:
- Add CNAME record: `app.timelesslove.com` → `timelesslove.pages.dev`
- Wait for DNS propagation (~24 hours)

### Update Backend CORS

**File**: `/backend/app/main.py`
```python
cors_origins = settings.cors_origins.split(',')
cors_origins.append('https://app.timelesslove.com')  # Add custom domain
```

Redeploy backend with updated CORS.

---

## Phase 5: Post-Deployment Configuration

### Update Supabase URLs

**Supabase Dashboard** → **Authentication** → **URL Configuration**:

**Site URL**: `https://app.timelesslove.com` (or `https://timelesslove.pages.dev`)

**Redirect URLs** (add both):
- `https://timelesslove.pages.dev/**`
- `https://app.timelesslove.com/**`

### Configure Stripe Webhooks

**Stripe Dashboard** → **Developers** → **Webhooks**:

**Webhook URL**: `https://your-backend-url.com/api/v1/subscriptions/webhook`

**Events to listen for**:
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

Copy webhook signing secret → Add to backend env vars as `STRIPE_WEBHOOK_SECRET`

---

## Phase 6: Monitoring & Analytics

### Error Tracking: Sentry

**Setup**:
```bash
cd frontend
bun add @sentry/react @sentry/vite-plugin
```

**File**: `/frontend/src/main.tsx`
```typescript
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: 'production',
  tracesSampleRate: 0.1,
});
```

### Analytics: PostHog (Privacy-friendly)

**Setup**:
```bash
cd frontend
bun add posthog-js
```

**File**: `/frontend/src/lib/analytics.ts`
```typescript
import posthog from 'posthog-js';

if (import.meta.env.PROD) {
  posthog.init(import.meta.env.VITE_POSTHOG_KEY, {
    api_host: 'https://app.posthog.com',
  });
}
```

### Performance Monitoring

**Cloudflare Web Analytics**:
- Free, privacy-friendly
- Enable in Cloudflare Pages dashboard
- No code changes needed

---

## Phase 7: CI/CD Pipeline

### GitHub Actions Workflow

**File**: `/frontend/.github/workflows/deploy.yml`
```yaml
name: Deploy to Cloudflare Pages

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Bun
        uses: oven-sh/setup-bun@v1

      - name: Install dependencies
        run: cd frontend && bun install

      - name: Run tests
        run: cd frontend && bun test:run

      - name: Build
        run: cd frontend && bun run build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
          VITE_API_BASE_URL: ${{ secrets.VITE_API_BASE_URL }}

      - name: Deploy to Cloudflare Pages
        uses: cloudflare/pages-action@v1
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          projectName: timelesslove
          directory: frontend/dist
          gitHubToken: ${{ secrets.GITHUB_TOKEN }}
```

### Required GitHub Secrets

Add in repository settings → Secrets:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_BASE_URL`

---

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing locally
- [ ] Backend deployed and healthy
- [ ] Backend URL confirmed
- [ ] Environment variables configured
- [ ] Production build tested locally
- [ ] Database migrations applied
- [ ] CORS configured for production domain

### Deployment
- [ ] Cloudflare Pages project created
- [ ] Repository connected
- [ ] Build settings configured
- [ ] Environment variables set
- [ ] Initial deployment successful
- [ ] Deployment URL accessible

### Post-Deployment
- [ ] All critical flows tested on production
- [ ] Custom domain configured (if applicable)
- [ ] DNS propagation complete
- [ ] SSL certificate active (auto via Cloudflare)
- [ ] Supabase redirect URLs updated
- [ ] Stripe webhooks configured
- [ ] Error tracking enabled (Sentry)
- [ ] Analytics configured (PostHog/Cloudflare)
- [ ] CI/CD pipeline setup (GitHub Actions)

### Monitoring
- [ ] Error tracking dashboard reviewed daily
- [ ] Performance metrics monitored
- [ ] Backend logs reviewed for errors
- [ ] User feedback collected

---

## Rollback Procedure

### Cloudflare Pages Rollback

1. Go to Cloudflare Pages dashboard
2. Select project
3. Go to **Deployments**
4. Find last known good deployment
5. Click **...** → **Rollback to this deployment**
6. Confirm rollback

**Time to rollback**: ~30 seconds

### Backend Rollback

**Railway**: Revert to previous deployment in dashboard
**Render**: Similar rollback via dashboard

---

## Performance Targets

### Lighthouse Scores (Production)
- **Performance**: 90+
- **Accessibility**: 95+
- **Best Practices**: 95+
- **SEO**: 90+

### Core Web Vitals
- **LCP (Largest Contentful Paint)**: < 2.5s
- **FID (First Input Delay)**: < 100ms
- **CLS (Cumulative Layout Shift)**: < 0.1

### API Response Times
- **Simple queries**: < 200ms
- **Feed with scoring**: < 500ms
- **Memory upload**: < 1s

---

## Cost Estimates

### Cloudflare Pages
- **Free tier**: 500 builds/month, unlimited bandwidth
- **Pro ($20/month)**: 5,000 builds/month, advanced features

### Backend Hosting
- **Railway Free**: $5 credit/month, then $0.000463/GB-hour
- **Render Free**: Limited hours, sleeps after inactivity
- **Render Starter**: $7/month

### Supabase
- **Free tier**: 500MB database, 1GB storage, 2GB bandwidth
- **Pro ($25/month)**: 8GB database, 100GB storage, 250GB bandwidth

**Total Estimated Cost**: $0-30/month depending on usage

---

## Security Considerations

### SSL/TLS
- ✅ Automatic via Cloudflare
- ✅ Free SSL certificates
- ✅ Always HTTPS enforced

### Environment Variables
- ✅ Encrypted at rest in Cloudflare
- ✅ Never exposed to client (VITE_ prefix only in build)
- ✅ Secrets rotated regularly

### CORS
- ✅ Backend allows only production domains
- ✅ No wildcard origins in production

### CSP Headers
Add to Cloudflare Pages:
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://fjevxcnpgydosicdyugt.supabase.co; connect-src 'self' https://fjevxcnpgydosicdyugt.supabase.co https://your-backend-url.com;
```

---

## Troubleshooting

### Build Fails
**Error**: `Command failed with exit code 1`
**Solution**: Check build logs, ensure dependencies install correctly

### CORS Errors
**Error**: `Access to XMLHttpRequest blocked by CORS policy`
**Solution**: Verify backend CORS includes frontend domain

### Environment Variables Not Working
**Error**: `undefined` for `import.meta.env.VITE_*`
**Solution**: Ensure variables start with `VITE_` and are set in Cloudflare dashboard

### Images Not Loading
**Error**: 404 for Supabase Storage URLs
**Solution**: Check storage bucket is public or signed URLs are generated

---

_This deployment plan will be executed in Phase 6 of the integration._
