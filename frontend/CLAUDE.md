# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ⚠️ CRITICAL: DO NOT MAKE CHANGES TO THE FRONTEND

**This frontend is in a sensitive integration phase. Do NOT modify frontend code unless explicitly requested by the user.**

- Read and analyze code freely
- Answer questions about the codebase
- Suggest improvements when asked
- **DO NOT** edit files, refactor code, or make "improvements" proactively
- **DO NOT** run backend tests (frontend tests only)

When in doubt, ASK before making any changes.

---

## Project Overview

This is the frontend for **Timeless Love**, a multi-generational family social platform. Built with React 18, TypeScript, Vite, and Tailwind CSS 4, featuring a glassmorphism design system. The frontend integrates with both Supabase (direct) and a FastAPI backend (proxied) using a dual-path architecture.

## Development Commands

**Package Manager**: Always use `bun` (per user's global instructions).

### Running the Application

```bash
# Start development server
bun run dev

# Build for production (auto-generates backend types first)
bun run build

# Preview production build
bun run preview
```

### Type Generation

```bash
# Generate TypeScript types from backend OpenAPI spec
bun run generate:types

# Note: Types are auto-generated before each build via prebuild script
```

### Testing

```bash
# Run all tests
bun test

# Run tests in UI mode
bun run test:ui

# Run tests once (non-watch mode)
bun run test:run

# Run tests with coverage
bun run test:coverage
```

**Testing Constraint**: ⚠️ **ONLY FRONTEND TESTS** should be run or modified. Backend tests are managed separately.

### Bun-Specific Guidelines

This project uses **Bun** as the JavaScript runtime and package manager.

**Key Bun Commands**:
- Use `bun <file>` instead of `node <file>` or `ts-node <file>`
- Use `bun test` instead of `jest` or `vitest`
- Use `bun install` instead of `npm install`
- Use `bun run <script>` instead of `npm run <script>`
- Bun automatically loads `.env` files - no `dotenv` package needed

**Bun APIs** (if needed):
- `Bun.file` - Prefer over `node:fs` readFile/writeFile
- Built-in `WebSocket` - Don't use `ws` package
- `bun:test` - Native test runner (though we use Vitest for compatibility)

**Note**: While Bun has native testing and bundling, this project currently uses Vite for better React ecosystem compatibility. Consider migrating to pure Bun tooling in the future.

## Architecture

### Dual-Path Integration Strategy

This application uses two integration paths:

#### GREEN PATH (Direct Supabase)
**Status**: ✅ Primary path for ~90% of operations

**Used For**:
- Authentication (signup, login, logout, password reset) via Supabase GoTrue
- Simple CRUD on `user_profiles`, `family_units`, `memories`, `reactions`, `comments`
- Direct database queries with Row Level Security (RLS)

**Implementation**:
- `/src/lib/supabase.ts` - Supabase client configuration
- `/src/services/auth.ts` - Auth service using Supabase SDK
- Components may directly call `supabase.from('table_name')`

**Benefits**: Low latency, RLS security, simple implementation

#### ORANGE PATH (FastAPI Backend via Adapter Layer)
**Status**: ✅ **ADAPTER LAYER IMPLEMENTED** - Integration ready at `/adaptor/v1/*`

**⚠️ CRITICAL CHANGE**: All Orange Path API calls now go through the **Adapter Layer** at `/adaptor/v1/*` instead of `/api/v1/*`.

**Adapter Benefits**:
- Request/response transformation and validation
- Consistent error format across all endpoints
- Automatic data normalization
- Input/output sanitization
- Structured logging with request IDs

**Currently Used**:
- `POST /adaptor/v1/storage/upload-url` - Generate signed upload URLs (should be updated from `/api/v1/`)

**Available Adapter Endpoints** (not yet integrated in frontend):
- `POST /adaptor/v1/memories` - Memory creation with validation and analytics
- `GET /adaptor/v1/feed` - Paginated feed with engagement scoring
- `POST /adaptor/v1/feed/memories/:id/reactions` - Reactions with analytics
- `POST /adaptor/v1/feed/memories/:id/comments` - Comments with analytics
- `POST /adaptor/v1/invites` - Family invitations
- Additional memory and storage endpoints

**Implementation**:
- `/src/lib/api-client.ts` - Axios client with auth interceptor (UPDATE: should use `/adaptor/v1/` base URL)
- `/src/services/` - Service modules for backend integration
- Backend: `/backend/adapters/` - Complete adapter layer with transformers, validators, middleware

**Future Integration**: Complex operations (feed algorithms, analytics, media processing) will migrate to this path. Frontend services need to be wired into components.

### Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── App.tsx                    # Main app with routing
│   │   ├── AppContent.tsx             # Authenticated content wrapper
│   │   └── components/
│   │       ├── auth/                  # Auth forms (signup, login, password reset)
│   │       ├── dashboard/             # Dashboard views
│   │       ├── feed/                  # Feed and memory cards
│   │       ├── memories/              # Memory creation and display
│   │       ├── landing/               # Landing page components
│   │       ├── checkout/              # Stripe checkout integration
│   │       ├── brand/                 # Branding components
│   │       └── ui/                    # Design system components
│   ├── contexts/
│   │   └── AuthContext.tsx            # Auth context provider (wraps Zustand)
│   ├── store/
│   │   └── useAuthStore.ts            # Zustand auth state management
│   ├── services/
│   │   ├── auth.ts                    # Auth service (Green Path)
│   │   ├── memories.ts                # Memories service (Orange Path - not fully used)
│   │   ├── feed.ts                    # Feed service (Orange Path - not fully used)
│   │   └── storage.ts                 # Storage service (Orange Path - partial)
│   ├── lib/
│   │   ├── supabase.ts                # Supabase client
│   │   ├── api-client.ts              # Axios client for backend
│   │   ├── stripe-client.ts           # Stripe integration
│   │   ├── validation.ts              # Form validation utilities
│   │   ├── error-handler.ts           # Error handling utilities
│   │   └── utils.ts                   # General utilities
│   ├── types/
│   │   └── api.ts                     # Auto-generated backend types
│   ├── styles/
│   │   ├── theme.css                  # Design tokens
│   │   └── fonts.css                  # Font imports
│   ├── tests/
│   │   └── setup.ts                   # Vitest test setup
│   └── main.tsx                       # Application entry point
├── scripts/
│   └── generate-types.ts              # OpenAPI type generation script
├── supabase/                          # Supabase schema files (legacy)
├── docs/                              # Frontend-specific documentation
└── guidelines/                        # Development guidelines
```

### State Management

**Auth State**: Zustand store (`/src/store/useAuthStore.ts`)
- Manages user, session, and profile state
- Auto-initializes on app load
- Persists session via Supabase SDK

**Future State**: Consider React Query for data fetching/caching when expanding Orange Path usage.

### Design System

**Theme**: Soft Glassmorphism with role-based colors

**Key Components** (in `/src/app/components/ui/`):
- `glass-card.tsx` - Container with glass effect
- `glass-button.tsx` - Interactive buttons with spring animations
- `glass-input.tsx` - Input fields with glass transparency
- `glass-dialog.tsx` - Modals with glass overlay
- `role-badge.tsx` - Role badges with color coding

**Color Roles**:
- Adult: Slate Blue
- Teen: Purple/Indigo
- Grandparent: Emerald/Teal
- Child: Amber/Orange
- Pet: Pink/Rose

**Animation Library**: `motion` (Framer Motion successor)
- Hover: scale 1.02
- Tap: scale 0.98
- Spring physics: stiffness 400, damping 17

**Full Design System**: See `/src/DESIGN_SYSTEM.md`

### Authentication Flow

1. **Signup**: User fills form → Supabase Auth creates user → Profile created in `user_profiles` → Auto-login
2. **Login**: Credentials validated → Session created → Profile fetched → Redirect to dashboard
3. **Password Reset**: Email sent via Supabase → Magic link → Update password form
4. **Token Management**: Handled automatically by Supabase SDK (Green Path) or intercepted by Axios (Orange Path)

### API Integration

**Backend Base URL**: Configured via `VITE_API_BASE_URL` env var (defaults to `https://api.timelesslove.com`)

**⚠️ CRITICAL**: Frontend should call **adapter layer** endpoints at `/adaptor/v1/*` instead of direct backend `/api/v1/*`

### Adapter Layer Integration

**Location**: `/backend/adapters/` (fully implemented)

**Purpose**: Provides a clean, validated interface between React frontend and FastAPI backend with:
- Request/response transformation
- Data validation (Pydantic schemas)
- Error translation to consistent format
- Input/output sanitization
- Structured logging

**Endpoint Mapping**:

| Frontend Need | Adapter Endpoint | Original Backend |
|---------------|------------------|------------------|
| Memory creation | `POST /adaptor/v1/memories` | `/api/v1/memories` |
| Get feed | `GET /adaptor/v1/feed` | `/api/v1/feed` |
| Add reaction | `POST /adaptor/v1/feed/memories/:id/reactions` | `/api/v1/feed/memories/:id/reactions` |
| Add comment | `POST /adaptor/v1/feed/memories/:id/comments` | `/api/v1/feed/memories/:id/comments` |
| Upload URL | `POST /adaptor/v1/storage/upload-url` | `/api/v1/storage/upload-url` |
| Create invite | `POST /adaptor/v1/invites` | `/api/v1/invites` |

**Migration Required**: Update `/src/lib/api-client.ts` to use adapter base URL:
```typescript
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/adaptor/${API_VERSION}`,  // Changed from /api/
  headers: {
    'Content-Type': 'application/json',
  },
});
```

**Error Format**: All adapter errors return consistent structure:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "User-friendly error message",
    "status_code": 400,
    "details": { ... }
  }
}
```

**See Also**: `/backend/adapters/Adapter Integration.md` for complete documentation

### Type Generation

- Backend OpenAPI spec → `openapi-typescript` → `/src/types/api.ts`
- Auto-runs before each build (see `prebuild` script)
- Requires backend running at `VITE_API_BASE_URL`

### Auth Interceptor

**File**: `/src/lib/api-client.ts`
- Automatically injects Supabase access token into `Authorization` header
- Handles token refresh via Supabase SDK
- Logs detailed error information
- Token is passed through adapter to backend transparently

### Environment Configuration

**Required Variables** (`.env`):
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

**Optional Variables**:
```env
VITE_API_BASE_URL=http://localhost:8000  # Backend URL (default: https://api.timelesslove.com)
VITE_API_VERSION=v1                      # API version (default: v1)
VITE_SUPABASE_SERVICE_ROLE_KEY=...       # For admin operations (use cautiously)
```

**Stripe Integration**:
```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### Path Aliases

- `@/` → `/src/` (configured in `vite.config.ts` and `vitest.config.ts`)

Example: `import { supabase } from '@/lib/supabase'`

### Role-Based Access Control

**Roles**: `adult`, `teen`, `child`, `grandparent`, `pet`

**Permission Matrix** (enforced by backend + RLS):
- **Adults**: Full family management, can provision children, delete any content
- **Grandparents**: Invite members, create pets, delete own content
- **Teens**: Create content, delete own content, manage own profile
- **Children**: Create content (restricted), edit own content only
- **Pets**: Profile-only, no content creation

**Family Isolation**: All data scoped to `family_unit_id` via Supabase RLS policies.

## Development Guidelines

1. **Use Service Layer**: Prefer service functions over direct Supabase queries for complex operations
2. **Type Safety**: Always import types from `/src/types/api.ts` for backend contracts
3. **Design System**: Use glass UI components from `/src/app/components/ui/` for consistency
4. **Animation**: Use `motion` library for micro-interactions (see existing patterns)
5. **Error Handling**: Use `handleApiError()` from `/src/lib/error-handler.ts`
6. **Validation**: Use schema validators from `/src/lib/validation.ts`
7. **Auth State**: Access via `useAuth()` hook or `useAuthStore()` for Zustand store
8. **Testing**: Write tests in `/src/tests/` using Vitest + Testing Library

## Integration Status

**Current Phase**: Phase 2 Complete (Schema Unification)

**Known Issues**:
- Frontend bypasses Orange Path services and queries Supabase directly
- React Query not implemented (manual `useState`/`useEffect`)
- Stripe client uses `localStorage` instead of centralized auth provider
- Backend endpoints mostly unused by frontend

**Next Steps** (Phase 4):
- Implement React Query for data fetching
- Wire up Orange Path services in components
- Migrate complex operations (feed, analytics) to backend

**See Also**: `/merge/bridge.md` for detailed integration tracking

## Backend Integration

**Backend Location**: `../backend/` (FastAPI + Python 3.13)

**Backend Commands** (for reference):
```bash
# Start backend dev server (from ../backend/)
uvicorn app.main:app --reload

# Run backend tests (DO NOT RUN - backend tests are managed separately)
# pytest

# Apply backend migrations
python3 scripts/setup_supabase.py
```

**Backend Documentation**: See `../backend/CLAUDE.md` for backend-specific guidance

**API Documentation** (when backend is running):
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- OpenAPI JSON: http://localhost:8000/openapi.json

## Common Tasks

### Adding a New Component

1. Create component in `/src/app/components/<category>/`
2. Use glass UI components for consistency
3. Import types from `/src/types/api.ts` if integrating with backend
4. Add animations with `motion` library
5. Test with Vitest

### Integrating a Backend Endpoint

1. Ensure backend types are generated: `bun run generate:types`
2. Create/update service in `/src/services/`
3. Import types from `/src/types/api.ts`
4. Use `apiClient` from `/src/lib/api-client.ts`
5. Handle errors with `handleApiError()`
6. Update component to use service function

### Adding a New Page/Route

1. Create page component in `/src/app/components/`
2. Add route in `/src/app/App.tsx`
3. Protect with auth if needed (check `session` in `useAuth()`)
4. Use layout components for consistency

### Debugging Auth Issues

1. Check Supabase session: `useAuthStore.getState().session`
2. Verify token in API requests (Network tab → Headers)
3. Check RLS policies in Supabase dashboard
4. Review auth state in Zustand DevTools
5. Check browser console for Supabase SDK errors

## Production Readiness

**Build Process**:
1. `bun run generate:types` (auto via prebuild)
2. `vite build` → outputs to `/dist/`
3. Serve static files from `/dist/`

**Deployment Targets**:
- Vercel (recommended)
- Netlify
- Any static host (Cloudflare Pages, AWS S3 + CloudFront, etc.)

**Environment Variables**: Set in hosting platform's dashboard (same as `.env` file)

**CORS**: Backend must allow origin (configured in backend's `CORS_ORIGINS`)

## Documentation

**Frontend Docs** (in this directory):
- `README.md` - General project overview
- `DESIGN_SYSTEM.md` (in `/src/`) - UI component guide
- `DATA_MODEL.md` - Database schema reference
- `QUICK_START.md` - Getting started guide
- `SETUP_INSTRUCTIONS.md` - Detailed setup
- `DEPLOYMENT_CHECKLIST.md` - Pre-launch checklist

**Integration Docs** (in `/merge/`):
- `bridge.md` - Integration status and dual-path architecture

**Design Docs**:
- `COLOR_PALETTE_HERITAGE_BLUE.md` - Color system
- `DESIGN_SYSTEM_AUDIT.md` - Design audit
- `DESIGN_REFINEMENT_MODERN_PAPER.md` - Design refinement notes
- Multiple implementation summaries

**Note**: Many documentation files were generated during design phases. Refer to `DOCUMENTATION_INDEX.md` for full catalog.
