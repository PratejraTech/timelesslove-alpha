# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the backend API for Timeless Love, a family social platform built with FastAPI and Supabase. The system supports multiple user roles (Adult, Teen, Child, Grandparent, Pet) with strict role-based access control and family unit management.

## Development Commands

Always use `bun` as the package manager (per user's global instructions), but note this is a Python project.

### Running the Application

```bash
# Start development server with auto-reload
uvicorn app.main:app --reload

# Production server
uvicorn app.main:app
```

### Testing

```bash
# Run all tests
pytest

# Run specific test file
pytest tests/test_auth.py

# Run with verbose output
pytest -v

# Run tests with coverage
pytest --cov=app tests/
```

### Database Setup

```bash
# Apply all migrations and setup Supabase
python3 scripts/setup_complete.sh

# Check Supabase readiness
./scripts/check_supabase_readiness.sh

# Apply migrations manually
./scripts/apply_migrations_and_bucket.sh

# Verify Supabase setup
python3 scripts/verify_supabase.py
```

### Configuration

```bash
# Generate/update Supabase configuration
python3 scripts/supabase_config.py

# Generate OpenAPI schema
python3 scripts/generate_openapi.py
```

## Architecture

### Core Principles (from AGENTS.md)

Backend agents must prioritize:
- **Data integrity over convenience** - Strict validation at every boundary
- **Security and role enforcement** - RBAC on every endpoint
- **Observable, traceable behavior** - Structured logging with context
- **Clear API contracts** - Versioned, documented, predictable responses
- **Future readiness** - Emit structured events for analytics/intelligence systems

### Project Structure

```
app/
├── api/v1/              # API route handlers (auth, invites, memories, storage, feed)
├── models/              # Database models and Pydantic schemas
├── schemas/             # Request/response validation schemas
├── services/            # Business logic layer
├── utils/               # Utilities (JWT, security, media processing)
├── db/                  # Database clients (Supabase)
├── middleware/          # Custom middleware (logging)
├── dependencies/        # FastAPI dependency injection
├── workers/             # Background task workers
├── config.py            # Configuration from environment variables
├── dependencies.py      # Core dependencies (auth, database)
└── main.py              # FastAPI application entry point
```

### Authentication & Authorization

**JWT Token System:**
- Access tokens: 15-minute expiry (for API requests)
- Refresh tokens: 7-day expiry (for token renewal)
- Custom JWT implementation using python-jose
- Token claims include: `sub` (user_id), `role`, `family_unit_id`, `type` (access/refresh)

**Dependencies:**
- `get_current_user()` - Returns `TokenClaims` from Bearer token
- `get_current_user_model()` - Returns `CurrentUser` model (UUID-based)
- `get_db()` - Supabase client (respects RLS)
- `get_service_db()` - Supabase service client (bypasses RLS)

**RBAC Utilities** (`app/services/rbac.py`):
- `@require_role(*roles)` - Enforce specific roles
- `@require_adult` - Adult-only endpoints
- `@require_family_member` - Validate same family unit
- Helper functions: `can_manage_family()`, `can_invite_members()`, `can_provision_children()`, `can_create_pets()`, `can_delete_content()`, `can_edit_content()`

### Service Layer Pattern

All business logic lives in `app/services/`. API endpoints are thin wrappers that:
1. Validate input (via Pydantic schemas)
2. Extract authenticated user (via dependencies)
3. Call service layer functions
4. Return standardized responses

**Key Services:**
- `auth_service.py` - Token generation/validation
- `user_service.py` - User profile CRUD
- `family_service.py` - Family unit management
- `invite_service.py` - Invitation system with expiring tokens
- `memory_service.py` - Memory/post creation and management
- `feed_service.py` - Feed generation and filtering
- `reaction_service.py` - Likes/reactions on memories
- `comment_service.py` - Comments on memories
- `storage_service.py` - Supabase storage integration
- `media_processor.py` - Image/video processing (thumbnails, metadata)
- `analytics_service.py` - Usage metrics and event tracking
- `rbac.py` - Role-based access control utilities

### Database Architecture

**Supabase Integration:**
- PostgreSQL database with Row Level Security (RLS)
- Migrations in `db/migrations/` (numbered SQL files)
- Two client types:
  - Regular client: Respects RLS for user-scoped queries
  - Service client: Bypasses RLS for admin operations

**Key Tables:**
- `user_profiles` - User identity, roles, family membership
- `family_units` - Family groupings
- `invitations` - Invitation tokens with expiry
- `memories` - Posts/memories with media
- `reactions` - Likes on memories
- `comments` - Comments on memories
- `analytics_events` - Event tracking for intelligence layer

### Role-Based Access Control

**Roles:** adult, teen, child, grandparent, pet

**Permission Matrix:**
- **Adults:** Full family management, can provision children, delete any content
- **Grandparents:** Invite members, create pets, delete own content
- **Teens:** Create content, delete own content, manage own profile
- **Children:** Create content (with restrictions), edit own content only
- **Pets:** Profile-only, no content creation/editing

**Family Unit Isolation:**
- All resources scoped to `family_unit_id`
- Every authenticated endpoint validates family membership
- RLS policies enforce database-level isolation

### API Versioning

All endpoints under `/api/v1/` prefix. Version configured in `app/config.py` via `API_VERSION` env var.

**Endpoint Groups:**
- `/api/v1/auth` - Registration, login, token refresh
- `/api/v1/invites` - Family invitations
- `/api/v1/memories` - Memory CRUD and interactions
- `/api/v1/storage` - File uploads and signed URLs
- `/api/v1/feed` - Personalized feed

### Configuration Management

Settings loaded via Pydantic from `.env` file (see `.env.example`):

**Required:**
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Public anon key
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key (for admin operations)
- `JWT_SECRET_KEY` - Minimum 32 bytes for token signing

**Optional:**
- `JWT_ALGORITHM` - Default: HS256
- `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` - Default: 15
- `JWT_REFRESH_TOKEN_EXPIRE_DAYS` - Default: 7
- `ENVIRONMENT` - development/staging/production
- `DEBUG` - true/false (controls OpenAPI docs visibility)
- `CORS_ORIGINS` - Comma-separated list of allowed origins

### Testing Strategy

**Test Files:**
- `test_auth.py` - Registration, login, token management
- `test_rbac.py` - Role-based access control enforcement
- `test_invites.py` - Invitation flow
- `test_memories.py` - Memory creation and interactions
- `test_feed.py` - Feed generation logic
- `test_storage.py` - File upload and storage
- `test_contracts.py` - API contract validation

**Fixtures** (in `conftest.py`):
- `client` - TestClient for API calls
- `mock_settings` - Test configuration
- `mock_supabase_client` - Mocked Supabase client
- `sample_access_token` - Valid JWT for testing
- `sample_refresh_token` - Valid refresh token

### Middleware

**StructuredLoggingMiddleware** (`app/middleware/logging.py`):
- Logs every request with context (request_id, user_id, method, path, duration)
- Enables tracing and debugging
- Required for observability

### Event Emission

Services emit structured events for analytics/intelligence:
- User lifecycle events (created, updated)
- Memory events (created, liked, commented)
- Family events (member joined, invited)

Events stored in `analytics_events` table for future ML/analytics processing.

## Development Guidelines

1. **Never bypass security checks** - All endpoints must validate authentication and family membership
2. **Use service layer** - Keep API endpoints thin, logic in services
3. **Validate at boundaries** - Use Pydantic schemas for all input/output
4. **Log with context** - Include request_id, user_id, relevant IDs
5. **Maintain API contracts** - Breaking changes require new API version
6. **Test RBAC rigorously** - Every role combination must be tested
7. **Emit events** - Important state changes should emit analytics events
8. **Document decisions** - Update AGENTS.md for behavioral changes

## Production Readiness

The codebase is designed to be production-ready with:
- Structured logging for observability
- Role-based access control enforcement
- Token rotation for security
- Media processing with size limits
- CORS configuration
- Health check endpoints (`/health`)
- API documentation (`/docs`, `/redoc` - only in debug mode)

## Frontend Integration

API serves a React Vite frontend with:
- CORS-ready endpoints (configure in `CORS_ORIGINS`)
- JSON responses with consistent error format
- Bearer token authentication (JWT in Authorization header)
- OpenAPI schema for client generation
