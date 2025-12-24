# Integration Implementation Notes

**Purpose**: Document key implementation decisions, trade-offs, and technical insights during integration.

---

## Architecture Decisions

### 1. Service Layer as Adapters
**Decision**: Use existing `/backend/app/services/` as the adapter layer instead of creating new `/adapters/` folder.

**Rationale**:
- Backend already implements comprehensive service-oriented architecture
- Services provide clean abstraction over database and business logic
- No need for additional abstraction layer
- Follows FastAPI best practices

**Trade-offs**:
- ✅ Simpler structure, less boilerplate
- ✅ Services already production-ready
- ⚠️ Name "adapters" might be misleading to new developers

---

### 2. Green vs Orange Path Split
**Decision**: Use Green Path (direct Supabase) for simple operations, Orange Path (FastAPI) for complex logic.

**Green Path Operations**:
- Authentication via Supabase GoTrue
- Simple profile queries
- Real-time subscriptions (future)

**Orange Path Operations**:
- Memory creation with validation and analytics
- Feed retrieval with engagement scoring
- Reactions/comments with analytics tracking
- Media processing
- Invitations with email notifications
- Subscription management

**Rationale**:
- Balance latency vs business logic needs
- Leverage Supabase strengths (auth, RLS, real-time)
- Backend handles complex algorithms and side effects
- Clear decision boundary: "Is there business logic beyond CRUD?"

**Trade-offs**:
- ✅ Optimal performance for simple queries
- ✅ Centralized business logic in backend
- ⚠️ Requires careful routing decision for each feature
- ⚠️ Two authentication flows to maintain

---

### 3. React Query for State Management
**Decision**: Replace manual useState/useEffect with React Query hooks.

**Rationale**:
- Automatic caching reduces redundant requests
- Background refetching keeps data fresh
- Built-in loading/error states
- Optimistic updates with rollback
- Normalized cache management
- Pagination support out of the box

**Implementation Pattern**:
```typescript
// Custom hook per resource
export function useMemories(filters) {
  return useQuery({
    queryKey: ['memories', filters],
    queryFn: () => memoryService.getMemories(filters),
  });
}

// Mutations with cache invalidation
export function useCreateMemory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: memoryService.createMemory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories'] });
    },
  });
}
```

**Trade-offs**:
- ✅ Significantly less boilerplate
- ✅ Better UX with loading/error handling
- ✅ Automatic cache management
- ⚠️ Learning curve for React Query patterns
- ⚠️ Need to configure query keys consistently

---

### 4. OpenAPI Type Generation
**Decision**: Auto-generate TypeScript types from backend's OpenAPI spec.

**Rationale**:
- Single source of truth (backend Pydantic models)
- Catches breaking changes at build time
- Eliminates manual type maintenance
- Ensures perfect contract alignment

**Workflow**:
1. Backend exposes OpenAPI spec at `/openapi.json`
2. Frontend runs `openapi-typescript` in pre-build hook
3. Generated types imported in service layer
4. CI fails if types don't match

**Trade-offs**:
- ✅ Perfect type safety
- ✅ Catches breaking changes early
- ✅ No manual synchronization needed
- ⚠️ Requires backend to be running for type generation
- ⚠️ Generated types might need custom transformations

---

### 5. Stripe Migration to Backend
**Decision**: Migrate Stripe subscription logic from Supabase Edge Functions to FastAPI backend.

**Rationale**:
- Consistency: All business logic in one place
- Better error handling and logging
- Centralized webhook management
- Easier testing and debugging

**Migration Path**:
1. Create `/backend/app/services/subscription_service.py`
2. Implement Stripe SDK integration
3. Add `/api/v1/subscriptions/*` endpoints
4. Update frontend to call backend instead of Edge Functions
5. Migrate webhook handling to backend

**Trade-offs**:
- ✅ Centralized business logic
- ✅ Better observability
- ✅ Consistent error handling
- ⚠️ Requires backend deployment before frontend
- ⚠️ Need to migrate existing subscriptions

---

## Backend Adapter Architecture (Service Layer)

### Layer 1: Database Adapters
**Location**: `/backend/app/db/`

**Components**:
- `supabase.py` - Dual Supabase clients (user RLS + service bypass)
- `graph_db.py` - LangGraph PostgreSQL checkpointer for agent state

**Key Patterns**:
- Dependency injection via FastAPI
- Connection pooling for LangGraph (min=2, max=10)
- Transaction pooler for high concurrency

### Layer 2: Dependency Injection
**Location**: `/backend/app/dependencies/`

**Components**:
- `supabase_auth.py` - JWT verification, token decoding
- `rbac.py` - Role-based access control decorators
- `dependencies.py` - FastAPI dependency providers

**RBAC Pattern**:
```python
@require_role('adult', 'grandparent')
async def endpoint(current_user: SupabaseUser = Depends(verify_supabase_token)):
    ...
```

### Layer 3: Service Layer
**Location**: `/backend/app/services/`

**Services**:
1. **auth_service.py** - Custom JWT tokens, refresh logic, revocation tracking
2. **storage_service.py** - Signed URL generation for Supabase Storage
3. **memory_service.py** - Memory CRUD with media management
4. **feed_service.py** - Engagement scoring algorithm (TIME_WEIGHT=0.6, ENGAGEMENT_WEIGHT=0.4)
5. **media_processor.py** - Async thumbnail generation, metadata extraction
6. **analytics_service.py** - Event emission, metric collection
7. **comment_service.py** - Threaded comment trees
8. **reaction_service.py** - Emoji reactions (8 valid types)
9. **invite_service.py** - Token-based invitations
10. **family_service.py** - Family unit management

**Service Pattern**:
- All database operations go through services
- Services handle validation, business logic, analytics
- Async/await for I/O operations
- Clear separation of concerns

### Layer 4: API Routes
**Location**: `/backend/app/api/v1/`

**Routes**:
- `auth.py` - Registration, login, token refresh
- `storage.py` - Upload/access URL generation
- `memories.py` - Memory CRUD endpoints
- `feed.py` - Feed retrieval with filters
- `invites.py` - Invitation management

**API Patterns**:
- RESTful design
- Pydantic request/response models
- OpenAPI spec auto-generated
- Dependency injection for auth/db
- Structured error responses

---

## Frontend Integration Patterns

### Current (Before Integration)

**Data Fetching**:
```typescript
// Manual state management
const [memories, setMemories] = useState([]);
const [loading, setLoading] = useState(false);

useEffect(() => {
  async function fetchMemories() {
    setLoading(true);
    const { data } = await supabase.from('memories').select('*');
    setMemories(data);
    setLoading(false);
  }
  fetchMemories();
}, []);
```

**Issues**:
- No caching
- No error handling
- No background refetch
- Manual loading states
- Race conditions
- Stale data

### Target (After Integration)

**Data Fetching with React Query**:
```typescript
// Declarative data fetching
function useMemories(filters) {
  return useQuery({
    queryKey: ['memories', filters],
    queryFn: () => memoryService.getMemories(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  });
}

// In component
const { data: memories, isLoading, error } = useMemories(filters);
```

**Benefits**:
- Automatic caching
- Built-in error handling
- Background refetch
- Pagination support
- Optimistic updates
- Devtools for debugging

---

## Token Management

### Current Approach
**Issues**:
- Stripe client uses localStorage directly
- Inconsistent token access patterns
- No centralized token provider

### Target Approach
**File**: `/frontend/src/lib/token-provider.ts`

```typescript
export async function getAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
```

**Benefits**:
- Single source of truth
- Automatic refresh via Supabase SDK
- Consistent across all services
- Testable in isolation

---

## Testing Strategy

### Backend Contract Tests
**File**: `/backend/tests/test_contracts.py`

**Pattern**:
```python
def test_create_memory_contract():
    # Ensure request matches CreateMemoryRequest schema
    # Ensure response matches MemoryResponse schema
    # Validate all required fields present
    # Check field types
```

**Coverage**:
- All Orange Path endpoints
- Request schema validation
- Response schema validation
- RBAC enforcement
- RLS family unit isolation

### Frontend Integration Tests
**Pattern**:
```typescript
describe('Memory Upload Integration', () => {
  it('should create memory via backend API', async () => {
    // Render component
    // Fill form
    // Submit
    // Assert service called with correct params
    // Assert optimistic update applied
    // Assert backend response handled
  });
});
```

**Coverage**:
- Memory upload flow
- Feed display and filtering
- Reaction toggle
- Comment creation and threading

### E2E Tests
**Tool**: Playwright

**Critical Flows**:
1. Upload memory → Appears in feed
2. React to memory → Counter updates
3. Comment on memory → Thread displays
4. Invite member → Accept invitation

---

## Performance Considerations

### React Query Caching Strategy
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});
```

### Backend Response Times
**Targets**:
- Simple queries: < 100ms
- Feed with scoring: < 300ms
- Media upload URL generation: < 200ms
- Memory creation with analytics: < 500ms

### Optimization Techniques
- React Query automatic request deduplication
- Backend service layer caching (future)
- Supabase connection pooling
- Async media processing (background tasks)

---

## Security Considerations

### JWT Verification
- Backend verifies Supabase JWTs using project JWT_SECRET
- Token expiration enforced (15 min access, 7 day refresh)
- Refresh token rotation on use

### RLS Enforcement
- Green Path: RLS enforced by Supabase
- Orange Path: Backend validates family_unit_id match
- Service client bypasses RLS (admin operations only)

### RBAC
- Role checks on every endpoint via decorators
- Permission functions for granular control
- Family unit isolation validated

---

## Future Enhancements

1. **Real-time Subscriptions**: Stay on Green Path (Supabase Realtime) for live updates
2. **Analytics Dashboards**: Add read endpoints for analytics queries
3. **Email Integration**: Choose email provider (SendGrid, Mailgun, Resend)
4. **Advanced Caching**: Implement service layer caching with Redis
5. **WebSocket Support**: Consider for complex real-time features

---

_This document will be updated as implementation progresses._
