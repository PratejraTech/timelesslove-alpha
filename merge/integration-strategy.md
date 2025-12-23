# Integration Strategy - GREEN and ORANGE Routes

**Date**: 2025-12-23
**Version**: 1.0
**Status**: Proposed Architecture

---

## Executive Summary

This document defines the **DUAL-ROUTE INTEGRATION ARCHITECTURE** for Timeless Love, establishing clear boundaries between:

1. **GREEN ROUTE**: Frontend ↔ Supabase Direct (Simple operations)
2. **ORANGE ROUTE**: Frontend ↔ FastAPI ↔ Supabase (Complex operations)

### Key Decisions

- **Authentication**: GREEN ROUTE (Supabase Auth) with backend JWT validation
- **Data CRUD**: HYBRID (simple via GREEN, complex via ORANGE)
- **Media Storage**: ORANGE for URLs, GREEN for uploads
- **Real-time**: GREEN (Supabase Realtime, future feature)

---

## Route Definitions

### GREEN ROUTE: Direct Supabase Integration

**Purpose**: Low-latency operations with built-in SDK support

**Technology Stack**:
```
Frontend (React + Vite)
    ↓
@supabase/supabase-js SDK
    ↓
Supabase Services (Auth, Database, Storage, Realtime)
```

**When to Use**:
- User authentication (signup, login, logout, password reset)
- Session management (token refresh handled by SDK)
- Simple database reads (with RLS enforcement)
- Direct storage uploads (after getting signed URL)
- Real-time subscriptions (future)

**Advantages**:
- Minimal latency (direct connection)
- Automatic session management
- Built-in retry logic
- Real-time capabilities
- Reduced backend load

**Disadvantages**:
- Limited business logic
- RLS policies must be perfect
- No centralized analytics
- Harder to add custom validation

**Security**:
- Row Level Security (RLS) policies enforce access control
- Supabase JWTs validated at database level
- anon key only allows authenticated operations via RLS

---

### ORANGE ROUTE: FastAPI Backend Integration

**Purpose**: Complex operations requiring business logic, RBAC, and analytics

**Technology Stack**:
```
Frontend (React + Vite)
    ↓
Axios API Client
    ↓
FastAPI Backend (Python)
    ↓
Supabase Client (Service Role)
    ↓
Supabase Database/Storage
```

**When to Use**:
- Memory creation (with media processing)
- Feed generation (with engagement scoring)
- Reactions and comments (with duplicate prevention)
- Invitations (with token generation)
- Child account provisioning (with credential generation)
- Storage signed URL generation (with permission checks)
- Any operation requiring:
  - Complex business logic
  - Role-based access control (RBAC)
  - Background processing
  - Analytics event emission
  - Multi-table transactions

**Advantages**:
- Centralized business logic
- Advanced validation
- RBAC enforcement at API level
- Analytics and structured logging
- Background job processing
- API versioning
- OpenAPI documentation

**Disadvantages**:
- Higher latency (extra network hop)
- More complex error handling
- Requires backend maintenance
- Additional deployment complexity

**Security**:
- JWT validation with Supabase secret
- RBAC decorators on endpoints
- Family unit isolation checks
- Service role bypasses RLS (use carefully)

---

## Operation Routing Matrix

| Operation | Route | Rationale |
|-----------|-------|-----------|
| **Authentication** |
| Sign Up | GREEN | Native Supabase Auth, battle-tested |
| Sign In | GREEN | Native Supabase Auth with SDK session management |
| Sign Out | GREEN | SDK handles token cleanup |
| Password Reset | GREEN | Built-in Supabase email flow |
| Session Refresh | GREEN | Automatic via SDK |
| Token Validation | ORANGE | Backend needs to extract claims for RBAC |
| **User Management** |
| Create Profile | GREEN | Simple insert with RLS |
| Update Profile | GREEN | Simple update with RLS |
| Get Profile | GREEN | Simple select with RLS |
| Provision Child Account | ORANGE | Requires credential generation |
| Create Pet Profile | ORANGE | Adult-only, requires RBAC |
| **Family Management** |
| Create Family Unit | GREEN | Simple insert during registration |
| Get Family Members | GREEN | Simple select with RLS |
| Update Family Name | GREEN | Simple update with RLS |
| **Invitations** |
| Create Invitation | ORANGE | Requires token generation, RBAC |
| Validate Invitation | ORANGE | Token verification logic |
| Accept Invitation | ORANGE | Multi-step transaction |
| **Memories** |
| Create Memory | ORANGE | Media processing, analytics |
| Get Memory | ORANGE | Includes media, reactions, comments |
| Update Memory | ORANGE | RBAC ownership check |
| Delete Memory | ORANGE | Cascade deletion, storage cleanup |
| List Memories | ORANGE | Complex filtering, pagination |
| **Media** |
| Get Upload URL | ORANGE | Permission check, path generation |
| Upload File | GREEN | Direct to Supabase Storage |
| Get Access URL | ORANGE | Permission check, signed URL |
| **Feed** |
| Get Feed | ORANGE | Engagement scoring, complex query |
| **Reactions** |
| Create Reaction | ORANGE | Duplicate prevention, analytics |
| Delete Reaction | ORANGE | Ownership check |
| Get Reactions | ORANGE | Aggregation by emoji |
| **Comments** |
| Create Comment | ORANGE | Nesting validation, analytics |
| Update Comment | ORANGE | Ownership check |
| Delete Comment | ORANGE | Soft delete, cascade to replies |
| Get Comments | ORANGE | Nested structure, pagination |
| **Analytics** |
| Track Event | ORANGE | All events go through backend |

---

## Detailed Flow Diagrams

### GREEN ROUTE: User Registration

```
┌─────────────┐
│   Frontend  │
└──────┬──────┘
       │ 1. supabase.auth.signUp({ email, password })
       ↓
┌─────────────────┐
│  Supabase Auth  │
└──────┬──────────┘
       │ 2. Creates auth.users record
       │ 3. Returns session with JWT
       ↓
┌─────────────────┐
│   Frontend      │
│ (Session stored │
│  in SDK)        │
└──────┬──────────┘
       │ 4. supabase.from('user_profiles').upsert({ ... })
       ↓
┌─────────────────┐
│ Supabase DB     │
│ (RLS enforced)  │
└──────┬──────────┘
       │ 5. Profile created
       ↓
┌─────────────────┐
│   Frontend      │
│ (User logged in)│
└─────────────────┘
```

**Code**:
```typescript
// Frontend: /frontend/src/services/auth.ts
async register({ email, password, display_name, family_name }: RegisterData) {
  // Step 1-3: Create auth user
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name }
    }
  });

  if (authError) throw authError;

  // Step 4: Create family unit (if first user)
  let familyId = null;
  if (family_name) {
    const { data: familyData, error: familyError } = await supabase
      .from('family_units')
      .insert({ created_by: authData.user.id, name: family_name })
      .select()
      .single();

    if (familyError) throw familyError;
    familyId = familyData.id;
  }

  // Step 5: Create profile
  const { error: profileError } = await supabase.from('user_profiles').upsert({
    id: authData.user.id,
    family_unit_id: familyId,
    role: 'adult',
    display_name,
    is_family_creator: !!family_name
  });

  if (profileError) throw profileError;

  return authData;
}
```

---

### ORANGE ROUTE: Memory Creation with Media

```
┌─────────────┐
│   Frontend  │
└──────┬──────┘
       │ 1. Generate temp memory UUID
       │ 2. POST /api/v1/storage/upload-url
       ↓
┌─────────────────┐
│  FastAPI Backend│
└──────┬──────────┘
       │ 3. Validate JWT (extract user, family_unit_id)
       │ 4. Check permissions
       │ 5. Generate storage path: {family_id}/{memory_id}/{filename}
       │ 6. Create signed upload URL from Supabase
       ↓
┌─────────────┐
│   Frontend  │
└──────┬──────┘
       │ 7. PUT file to signed URL (direct to Supabase Storage)
       ↓
┌─────────────────┐
│ Supabase Storage│
└──────┬──────────┘
       │ 8. File stored
       ↓
┌─────────────┐
│   Frontend  │
└──────┬──────┘
       │ 9. POST /api/v1/memories { media: [{ storage_path, ... }] }
       ↓
┌─────────────────┐
│  FastAPI Backend│
└──────┬──────────┘
       │ 10. Validate media references
       │ 11. Verify files exist in storage
       │ 12. Create memory record in database
       │ 13. Create media records
       │ 14. Queue background processing (thumbnails, metadata)
       │ 15. Emit analytics event
       ↓
┌─────────────┐
│   Frontend  │
│ (Memory      │
│  created)    │
└─────────────┘
```

**Code**:
```typescript
// Frontend: Complete upload flow
async function uploadMemoryWithMedia(
  memoryData: CreateMemoryRequest,
  files: File[]
): Promise<MemoryResponse> {
  const memoryId = crypto.randomUUID();

  // Step 1-6: Get upload URLs
  const uploadUrls = await Promise.all(
    files.map(file =>
      storageService.getUploadUrl(memoryId, file.name, file.type)
    )
  );

  // Step 7: Upload files directly to Supabase Storage
  await Promise.all(
    uploadUrls.map(async ({ upload_url }, index) => {
      const response = await fetch(upload_url, {
        method: 'PUT',
        body: files[index],
        headers: { 'Content-Type': files[index].type }
      });

      if (!response.ok) {
        throw new Error(`Upload failed for ${files[index].name}`);
      }
    })
  );

  // Step 9: Create memory with media references
  const mediaRefs = uploadUrls.map(({ storage_path }, index) => ({
    storage_path,
    file_name: files[index].name,
    mime_type: files[index].type,
    file_size: files[index].size
  }));

  const memory = await memoryService.createMemory({
    ...memoryData,
    media: mediaRefs
  });

  return memory;
}
```

---

### HYBRID FLOW: Feed Generation

```
┌─────────────┐
│   Frontend  │
└──────┬──────┘
       │ 1. GET /api/v1/feed?page=1&status=published
       ↓
┌─────────────────┐
│  FastAPI Backend│
└──────┬──────────┘
       │ 2. Validate JWT → Get user context
       │ 3. Extract family_unit_id from token claims
       │ 4. Query Supabase (complex engagement scoring)
       │ 5. Calculate feed scores (time decay + reactions + comments)
       │ 6. Fetch associated data (media, reactions, top comments)
       │ 7. Aggregate reaction counts by emoji
       │ 8. Paginate results
       │ 9. Emit analytics event (feed_view)
       ↓
┌─────────────┐
│   Frontend  │
└──────┬──────┘
       │ 10. For each media, GET /api/v1/storage/media/{id}/url
       ↓
┌─────────────────┐
│  FastAPI Backend│
└──────┬──────────┘
       │ 11. Validate access (same family)
       │ 12. Generate signed access URL from Supabase
       ↓
┌─────────────┐
│   Frontend  │
└──────┬──────┘
       │ 13. Fetch media from signed URL (direct from Supabase Storage)
       ↓
┌─────────────────┐
│ Supabase Storage│
└──────┬──────────┘
       │ 14. Media served
       ↓
┌─────────────┐
│   Frontend  │
│ (Feed        │
│  rendered)   │
└─────────────┘
```

**Backend Logic**:
```python
# Backend: /backend/app/api/v1/feed.py
@router.get("", response_model=FeedResponse)
async def get_feed(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: str = Query("published"),
    current_user: CurrentUser = Depends(get_current_user_model)
):
    # Complex feed scoring query
    feed_service = FeedService()
    result = await feed_service.get_feed(
        family_unit_id=current_user.family_unit_id,
        user_id=current_user.user_id,
        filters=FeedFilterParams(status=status),
        pagination=FeedPaginationParams(page=page, page_size=page_size)
    )

    # Emit analytics
    await analytics_service.track_event(
        user_id=current_user.user_id,
        event_type="feed_view",
        metadata={"page": page, "items_count": len(result["items"])}
    )

    return FeedResponse(**result)
```

---

## Authentication Strategy (HYBRID)

### Problem Statement

- **Frontend** uses Supabase Auth SDK (GREEN ROUTE)
- **Backend** expects custom JWT with specific claims (ORANGE ROUTE)
- Tokens are incompatible, causing 401 errors

### Solution: Backend Validates Supabase JWTs

**Configuration**:
```python
# Backend: app/config.py
class Settings(BaseSettings):
    # Supabase JWT secret (from Supabase dashboard)
    supabase_jwt_secret: str = Field(..., env="SUPABASE_JWT_SECRET")

    # Use Supabase Auth instead of custom JWT
    use_supabase_auth: bool = Field(True, env="USE_SUPABASE_AUTH")

    # Custom JWT settings (legacy, optional)
    jwt_secret_key: str = Field(..., env="JWT_SECRET_KEY")
    jwt_algorithm: str = Field("HS256", env="JWT_ALGORITHM")
```

**JWT Validation**:
```python
# Backend: app/utils/jwt.py
import jwt
from app.config import get_settings
from app.services.user_service import get_user_profile_by_id

class TokenClaims(BaseModel):
    sub: str  # User ID
    role: str  # User role
    family_unit_id: str  # Family unit
    type: str  # "access" or "refresh"
    exp: int  # Expiration
    iat: int  # Issued at

def decode_access_token(token: str) -> TokenClaims:
    settings = get_settings()

    if settings.use_supabase_auth:
        # Validate Supabase JWT
        payload = jwt.decode(
            token,
            settings.supabase_jwt_secret,
            algorithms=["HS256"],
            audience="authenticated",
            options={"verify_aud": True}
        )

        # Fetch user profile to get family_unit_id and role
        user_profile = get_user_profile_by_id(payload["sub"])

        if not user_profile:
            raise HTTPException(
                status_code=401,
                detail="User profile not found"
            )

        # Map Supabase claims to TokenClaims
        return TokenClaims(
            sub=payload["sub"],
            role=user_profile.role,  # From database
            family_unit_id=str(user_profile.family_unit_id),  # From database
            type="access",
            exp=payload["exp"],
            iat=payload.get("iat", int(time.time()))
        )
    else:
        # Legacy: Validate custom JWT
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm]
        )
        return TokenClaims(**payload)
```

**Caching for Performance**:
```python
# Cache user context to avoid DB lookup on every request
from functools import lru_cache
import time

# TTL cache (5 minutes)
user_context_cache = {}

def get_cached_user_context(user_id: str) -> dict:
    cache_key = user_id
    cached = user_context_cache.get(cache_key)

    if cached and cached["expires_at"] > time.time():
        return cached["data"]

    # Fetch from database
    user_profile = get_user_profile_by_id(user_id)

    # Cache for 5 minutes
    user_context_cache[cache_key] = {
        "data": {
            "role": user_profile.role,
            "family_unit_id": str(user_profile.family_unit_id)
        },
        "expires_at": time.time() + 300
    }

    return user_context_cache[cache_key]["data"]
```

**Environment Setup**:
```bash
# Backend .env
USE_SUPABASE_AUTH=true
SUPABASE_JWT_SECRET=your_supabase_jwt_secret_here

# Get JWT secret from:
# Supabase Dashboard > Project Settings > API > JWT Secret
```

**Frontend (No Changes Required)**:
```typescript
// Frontend continues using Supabase Auth
const { data } = await supabase.auth.signInWithPassword({ email, password });
// SDK manages session automatically

// API client gets token from Supabase session
const { data: sessionData } = await supabase.auth.getSession();
const token = sessionData.session?.access_token;
// This Supabase JWT now works with backend
```

---

## Data Flow Patterns

### Pattern 1: Simple CRUD (GREEN)

**Example**: Update user profile

```typescript
// Frontend: Direct to Supabase
const { error } = await supabase
  .from('user_profiles')
  .update({ display_name: 'New Name' })
  .eq('id', userId);
```

**RLS Policy**:
```sql
-- Users can only update their own profile
CREATE POLICY "Users can update own profile"
ON user_profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id);
```

---

### Pattern 2: Complex Operation (ORANGE)

**Example**: Create memory with analytics

```typescript
// Frontend: Call backend API
const memory = await memoryService.createMemory({
  title: 'Family Vacation',
  description: 'Beach trip',
  status: 'published',
  media: [{ storage_path: '...', file_name: '...', ... }]
});
```

**Backend**:
```python
@router.post("", response_model=MemoryResponse)
async def create_memory_endpoint(
    request: CreateMemoryRequest,
    current_user: TokenClaims = Depends(get_current_user)
):
    # 1. Validate business logic
    validate_memory_data(request)

    # 2. Create memory
    memory = await create_memory(
        user_id=UUID(current_user.sub),
        family_unit_id=UUID(current_user.family_unit_id),
        **request.dict()
    )

    # 3. Create media records
    for media_ref in request.media:
        await create_media(memory_id=memory.id, **media_ref.dict())

    # 4. Emit analytics
    await analytics_service.track_event(
        user_id=current_user.sub,
        event_type="memory_created",
        metadata={"memory_id": str(memory.id)}
    )

    # 5. Queue background processing
    await media_processor.process_media_async(memory.id)

    return memory
```

---

### Pattern 3: Hybrid (GREEN + ORANGE)

**Example**: Memory creation with file upload

```typescript
// Step 1: Get signed upload URL (ORANGE)
const { upload_url, storage_path } = await storageService.getUploadUrl(
  memoryId,
  file.name,
  file.type
);

// Step 2: Upload file directly to Supabase Storage (GREEN)
await fetch(upload_url, {
  method: 'PUT',
  body: file,
  headers: { 'Content-Type': file.type }
});

// Step 3: Create memory with media reference (ORANGE)
const memory = await memoryService.createMemory({
  title: 'Test',
  media: [{ storage_path, file_name: file.name, ... }]
});
```

---

## Error Handling Strategy

### GREEN ROUTE Errors

**Supabase SDK Error Format**:
```typescript
{
  message: "Invalid credentials",
  status: 400,
  code: "invalid_credentials"
}
```

**Handling**:
```typescript
try {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    switch (error.code) {
      case 'invalid_credentials':
        showError('Invalid email or password');
        break;
      case 'email_not_confirmed':
        showError('Please verify your email first');
        break;
      default:
        showError(error.message);
    }
    throw error;
  }

  return data;
} catch (error) {
  console.error('Auth error:', error);
  throw error;
}
```

---

### ORANGE ROUTE Errors

**Backend Error Format**:
```json
{
  "detail": "Human-readable message"
}
```

Or for validation:
```json
{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

**Handling**:
```typescript
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const detail = error.response?.data?.detail;

    if (status === 401) {
      // Token expired, attempt refresh
      await refreshToken();
      return apiClient.request(error.config);
    }

    if (status === 403) {
      showError('You do not have permission for this action');
    }

    if (status === 422 && Array.isArray(detail)) {
      // Validation errors
      const messages = detail.map(e =>
        `${e.loc.join('.')}: ${e.msg}`
      ).join(', ');
      showError(messages);
    }

    if (typeof detail === 'string') {
      showError(detail);
    }

    return Promise.reject(error);
  }
);
```

---

## Performance Optimization

### GREEN ROUTE Optimizations

1. **Connection Pooling**: Supabase SDK handles automatically
2. **Caching**: Use local state management (React Query, SWR)
3. **Batch Operations**: Use Supabase batch insert/update
4. **Real-time**: Subscribe to changes for live updates (future)

**Example**:
```typescript
// Use React Query for caching
const { data: profile, isLoading } = useQuery(
  ['profile', userId],
  async () => {
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();
    return data;
  },
  {
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000 // 10 minutes
  }
);
```

---

### ORANGE ROUTE Optimizations

1. **Response Caching**: Cache GET requests client-side
2. **Request Debouncing**: Debounce search/filter requests
3. **Pagination**: Load data in chunks
4. **Background Processing**: Offload heavy tasks to workers
5. **Database Indexing**: Ensure queries use indexes

**Example**:
```typescript
// Debounce search
const debouncedSearch = useMemo(
  () => debounce(async (query: string) => {
    const results = await feedService.getFeed({ search_query: query });
    setSearchResults(results);
  }, 300),
  []
);
```

---

## Security Considerations

### GREEN ROUTE Security

**RLS Policies Are Critical**:
```sql
-- Example: Users can only see their family's memories
CREATE POLICY "Users see family memories"
ON memories FOR SELECT
TO authenticated
USING (
  family_unit_id IN (
    SELECT family_unit_id
    FROM user_profiles
    WHERE id = auth.uid()
  )
);

-- Adults can delete memories
CREATE POLICY "Adults can delete memories"
ON memories FOR DELETE
TO authenticated
USING (
  family_unit_id IN (
    SELECT family_unit_id
    FROM user_profiles
    WHERE id = auth.uid()
    AND role = 'adult'
  )
);
```

**Anon Key Limitations**:
- Only allows operations permitted by RLS
- Cannot bypass RLS policies
- Safe to expose in frontend code

---

### ORANGE ROUTE Security

**RBAC Enforcement**:
```python
# Backend: RBAC decorators
from app.dependencies.rbac import require_adult

@router.post("/provision/child")
async def provision_child(
    request: ChildProvisionRequest,
    current_user: TokenClaims = Depends(require_adult)  # RBAC check
):
    # Only adults reach this point
    child = await provision_child_account(
        family_unit_id=UUID(current_user.family_unit_id),
        display_name=request.display_name
    )
    return child
```

**Family Isolation**:
```python
# Every endpoint validates family membership
async def get_memory_by_id(memory_id: UUID, current_user: TokenClaims):
    memory = await db.get_memory(memory_id)

    if not memory:
        raise HTTPException(404, "Memory not found")

    if memory.family_unit_id != UUID(current_user.family_unit_id):
        raise HTTPException(403, "Access denied")

    return memory
```

---

## Testing Strategy

### GREEN ROUTE Tests

```typescript
// Test direct Supabase operations
describe('Profile Update (GREEN)', () => {
  it('should update own profile', async () => {
    const { error } = await supabase
      .from('user_profiles')
      .update({ display_name: 'New Name' })
      .eq('id', userId);

    expect(error).toBeNull();
  });

  it('should not update other user profile', async () => {
    const { error } = await supabase
      .from('user_profiles')
      .update({ display_name: 'Hacker' })
      .eq('id', otherUserId);

    expect(error).toBeDefined();
    expect(error.code).toBe('PGRST301'); // RLS violation
  });
});
```

---

### ORANGE ROUTE Tests

```python
# Test backend API
@pytest.mark.asyncio
async def test_create_memory_with_rbac(client: AsyncClient, adult_token):
    response = await client.post(
        "/api/v1/memories",
        json={
            "title": "Test Memory",
            "status": "published",
            "media": []
        },
        headers={"Authorization": f"Bearer {adult_token}"}
    )

    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Test Memory"

@pytest.mark.asyncio
async def test_child_cannot_delete_memory(client: AsyncClient, child_token):
    response = await client.delete(
        "/api/v1/memories/some-memory-id",
        headers={"Authorization": f"Bearer {child_token}"}
    )

    assert response.status_code == 403
    assert "permission" in response.json()["detail"].lower()
```

---

## Migration Path

### Phase 1: Fix Authentication (Week 1)

1. Configure backend to validate Supabase JWTs
2. Update JWT decode logic
3. Add user context caching
4. Test all authenticated endpoints
5. Document new authentication flow

### Phase 2: Align Contracts (Week 2)

1. Fix storage upload URL schema
2. Update feed response parsing
3. Implement token refresh
4. Fix date serialization
5. Add frontend validation

### Phase 3: Complete Features (Week 3)

1. Implement invitation flow
2. Add child provisioning UI
3. Complete pagination
4. Add analytics tracking
5. Implement error handling

### Phase 4: Testing & Deployment (Week 4)

1. Integration testing
2. End-to-end testing
3. Performance testing
4. Security audit
5. Production deployment

---

## Monitoring & Observability

### GREEN ROUTE Monitoring

```typescript
// Track Supabase SDK errors
supabase.auth.onAuthStateChange((event, session) => {
  console.log('Auth state changed:', event, session);

  if (event === 'SIGNED_OUT') {
    analytics.track('user_logged_out');
  }

  if (event === 'TOKEN_REFRESHED') {
    analytics.track('token_refreshed');
  }
});
```

### ORANGE ROUTE Monitoring

```python
# Backend: Structured logging
from app.middleware.logging import logger

@router.post("/memories")
async def create_memory(request: CreateMemoryRequest, current_user: TokenClaims):
    logger.info(
        "memory_created",
        user_id=current_user.sub,
        family_unit_id=current_user.family_unit_id,
        media_count=len(request.media)
    )

    # ... endpoint logic ...

    logger.info(
        "memory_created_success",
        memory_id=str(memory.id),
        duration_ms=request_duration
    )
```

---

## Conclusion

This dual-route architecture provides:

- **Performance**: GREEN route for fast operations
- **Security**: RLS + RBAC for defense in depth
- **Flexibility**: ORANGE route for complex logic
- **Scalability**: Horizontal scaling of backend
- **Observability**: Centralized logging and analytics

**Success Metrics**:
- P95 latency < 200ms (GREEN route)
- P95 latency < 500ms (ORANGE route)
- 99.9% uptime
- Zero authentication bypass incidents
- Complete audit trail for all mutations

---

**Next Steps**:
1. Review and approve this architecture
2. Begin Phase 1 implementation
3. Create detailed implementation tickets
4. Set up monitoring dashboards
5. Plan production deployment
