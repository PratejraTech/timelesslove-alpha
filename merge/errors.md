# Error Documentation - Frontend/Backend Integration

**Date**: 2025-12-23
**Status**: Critical Fixes Implemented - Ready for Testing
**Last Updated**: 2025-12-23

---

## ✅ Resolution Summary

All **5 CRITICAL** errors have been successfully resolved and merged to `develop` branch.

### Fixed Issues:
- ✅ **E001**: Authentication JWT Token Mismatch - Backend now accepts Supabase JWTs
- ✅ **E002**: Storage Upload URL Schema - Frontend sends correct memory_id parameter
- ✅ **E003**: Feed Response Structure - Frontend properly parses nested response
- ✅ **E004**: Token Refresh Missing - Auto-refresh implemented in API client
- ✅ **E005**: Memory Date Format - Date normalization ensures ISO format

### Next Steps:
1. **Add SUPABASE_JWT_SECRET to backend .env** - Required for Supabase JWT validation
2. **Test authentication flow** - Verify Supabase login works with backend
3. **Test file uploads** - Ensure memory_id parameter flows correctly
4. **Test feed pagination** - Verify UI handles nested response structure
5. **Test token expiry** - Confirm automatic refresh after 15 minutes
6. **Test memory creation** - Verify date formatting works with various inputs

---

## Critical Errors (Blocking Production)

### E001: Authentication JWT Token Mismatch

**Severity**: CRITICAL
**Status**: ✅ RESOLVED
**Resolution Date**: 2025-12-23
**Branch**: fix/e001-auth-jwt-mismatch
**Commit**: 8fdc593
**Impact**: Complete authentication failure

**Description**:
The frontend uses Supabase Authentication SDK which issues Supabase-signed JWT tokens. The backend expects custom JWT tokens signed with a different secret key and containing different claims structure.

**Error Manifestation**:
```
401 Unauthorized: Invalid or expired token
```

**Location**:
- Frontend: `/frontend/src/lib/api-client.ts:21` - Gets Supabase session token
- Frontend: `/frontend/src/services/auth.ts:19-26` - Uses Supabase auth
- Backend: `/backend/app/dependencies.py` - Validates custom JWT
- Backend: `/backend/app/utils/jwt.py` - Decodes with JWT_SECRET_KEY

**Root Cause**:
```typescript
// Frontend sends Supabase JWT
const { data } = await supabase.auth.getSession();
const token = data.session?.access_token;  // Supabase JWT

// But backend expects custom JWT with different signature
```

**Expected vs Actual**:
```python
# Backend expects:
{
  "sub": "user-id",
  "role": "adult",
  "family_unit_id": "family-id",
  "type": "access",
  "exp": 1703280000,
  "iat": 1703276400
}

# Supabase provides:
{
  "aud": "authenticated",
  "exp": 1703280000,
  "sub": "user-uuid",
  "email": "user@example.com",
  "user_metadata": {
    "role": "adult"
  },
  "role": "authenticated"
  # Missing family_unit_id!
}
```

**Proposed Fix**:
1. Configure backend to validate Supabase JWTs using `SUPABASE_JWT_SECRET`
2. Map Supabase claims to backend TokenClaims structure
3. Fetch `family_unit_id` from database on first token validation
4. Cache user context to avoid repeated DB lookups

**Code Changes Required**:
```python
# Backend: app/utils/jwt.py
def decode_access_token(token: str) -> TokenClaims:
    settings = get_settings()

    # Decode Supabase JWT
    payload = jwt.decode(
        token,
        settings.supabase_jwt_secret,  # Use Supabase secret
        algorithms=["HS256"],
        audience="authenticated"
    )

    # Fetch user profile to get family_unit_id
    user_profile = get_user_profile_by_id(payload["sub"])

    return TokenClaims(
        sub=payload["sub"],
        role=payload["user_metadata"].get("role", "adult"),
        family_unit_id=str(user_profile.family_unit_id),
        type="access",
        exp=payload["exp"],
        iat=payload["iat"]
    )
```

**Testing**:
```bash
# Test Supabase JWT validation
curl -X GET http://localhost:8000/api/v1/feed \
  -H "Authorization: Bearer <supabase_jwt>"

# Expected: 200 OK (after fix)
# Actual: 401 Unauthorized (before fix)
```

---

### E002: Storage Upload URL Schema Violation

**Severity**: CRITICAL
**Status**: ✅ RESOLVED
**Resolution Date**: 2025-12-23
**Branch**: fix/e002-storage-upload-schema
**Commit**: f4cf7d8
**Impact**: File uploads fail completely

**Description**:
Frontend sends incorrect request body to `/api/v1/storage/upload-url`. Backend expects `memory_id` (UUID), but frontend sends `storage_path` (string).

**Error Manifestation**:
```json
{
  "detail": [
    {
      "loc": ["body", "memory_id"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```
Status: 422 Unprocessable Entity

**Location**:
- Frontend: `/frontend/src/services/storage.ts:13-20`
- Backend: `/backend/app/schemas/memory.py:129-134`
- Backend: `/backend/app/api/v1/storage.py:20-66`

**Actual Frontend Request**:
```typescript
const response = await apiClient.post('/storage/upload-url', {
  storage_path: storagePath,  // WRONG
  file_name: fileName,
  mime_type: mimeType,
  file_size: fileSize,  // WRONG - not expected
});
```

**Expected Backend Schema**:
```python
class UploadUrlRequest(BaseModel):
    memory_id: UUID  # REQUIRED
    file_name: str
    mime_type: str
```

**Proposed Fix**:
```typescript
// Frontend: Update storage.ts
async getUploadUrl(memoryId: string, fileName: string, mimeType: string) {
  const response = await apiClient.post('/storage/upload-url', {
    memory_id: memoryId,  // Send UUID
    file_name: fileName,
    mime_type: mimeType,
    // Remove file_size - backend doesn't use it
  });
  return response.data;
}
```

**Impact on Upload Flow**:
```typescript
// Current broken flow:
1. Frontend generates storage path (WRONG)
2. Frontend calls getUploadUrl with path
3. Backend rejects with 422
4. Upload fails

// Fixed flow:
1. Frontend generates temporary memory UUID
2. Frontend calls getUploadUrl with UUID
3. Backend generates storage path
4. Frontend uploads to returned path
5. Frontend creates memory with media references
```

**Testing**:
```typescript
// Test upload URL generation
const memoryId = crypto.randomUUID();
const result = await storageService.getUploadUrl(
  memoryId,
  'test.jpg',
  'image/jpeg'
);

console.log(result);
// Expected: { upload_url: "...", storage_path: "family-id/memory-id/test.jpg", expires_in: 300 }
```

---

### E003: Feed Response Structure Mismatch

**Severity**: CRITICAL
**Status**: ✅ RESOLVED
**Resolution Date**: 2025-12-23
**Branch**: fix/e003-feed-response-structure
**Commit**: 932ddbe
**Impact**: Feed display broken, pagination non-functional

**Description**:
Backend returns nested `FeedResponse` with pagination metadata. Frontend expects flat array or doesn't parse the structure correctly.

**Error Manifestation**:
```javascript
TypeError: Cannot read property 'map' of undefined
// or
TypeError: feed.items is not iterable
```

**Location**:
- Frontend: `/frontend/src/services/feed.ts:15-18`
- Frontend: UI components expecting feed data
- Backend: `/backend/app/schemas/feed.py:147-154`

**Backend Response**:
```json
{
  "items": [...],
  "pagination": {
    "page": 1,
    "page_size": 20,
    "total_pages": 5
  },
  "total_count": 100,
  "has_more": true
}
```

**Frontend Current Handling**:
```typescript
async getFeed(filters: FeedFilters = {}) {
  const response = await apiClient.get('/feed', { params: filters });
  return response.data;  // Returns whole object, but components expect array
}
```

**Proposed Fix**:
```typescript
export interface FeedResponse {
  items: MemoryFeedItem[];
  pagination: {
    page: number;
    page_size: number;
    total_pages: number;
  };
  total_count?: number;
  has_more: boolean;
}

async getFeed(filters: FeedFilters = {}): Promise<FeedResponse> {
  const response = await apiClient.get('/feed', { params: filters });

  // Validate response structure
  if (!response.data.items || !Array.isArray(response.data.items)) {
    throw new Error('Invalid feed response structure');
  }

  return {
    items: response.data.items,
    pagination: response.data.pagination,
    total_count: response.data.total_count,
    has_more: response.data.has_more
  };
}
```

**UI Component Fix**:
```typescript
// In FeedView component
const { items, pagination, hasMore } = await feedService.getFeed({ page: 1 });

items.map(item => <FeedCard key={item.id} item={item} />)
```

**Testing**:
```bash
# Test feed response structure
curl http://localhost:8000/api/v1/feed?page=1&page_size=20 \
  -H "Authorization: Bearer <token>"

# Verify response has:
# - items (array)
# - pagination (object)
# - has_more (boolean)
```

---

### E004: Missing Token Refresh Implementation

**Severity**: CRITICAL
**Status**: ✅ RESOLVED
**Resolution Date**: 2025-12-23
**Branch**: fix/e004-token-refresh
**Commit**: adbe318
**Impact**: Users logged out every 15 minutes

**Description**:
Backend issues access tokens with 15-minute expiry but frontend has no refresh logic. After 15 minutes, all API calls return 401.

**Error Manifestation**:
```json
{
  "detail": "Invalid or expired token: Token has expired"
}
```
Status: 401 Unauthorized

**Location**:
- Frontend: `/frontend/src/lib/api-client.ts` - No refresh interceptor
- Backend: `/backend/app/api/v1/auth.py` - Refresh endpoint exists but unused

**Current State**:
```typescript
// Frontend only logs errors, doesn't refresh
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Response Error:', error);
    return Promise.reject(error);  // No refresh attempt
  }
);
```

**Proposed Fix**:
```typescript
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue request while refresh in progress
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        }).catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await supabase.auth.refreshSession();

        if (data.session) {
          processQueue(null, data.session.access_token);
          originalRequest.headers.Authorization = `Bearer ${data.session.access_token}`;
          return apiClient(originalRequest);
        } else {
          throw new Error('No session after refresh');
        }
      } catch (refreshError) {
        processQueue(refreshError, null);
        await supabase.auth.signOut();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
```

**Testing**:
```typescript
// Test token expiry and refresh
// 1. Login
const { data } = await supabase.auth.signInWithPassword({
  email: 'test@example.com',
  password: 'Test1234'
});

// 2. Wait 16 minutes (or manually expire token)

// 3. Make API call
const feed = await feedService.getFeed();
// Should automatically refresh and succeed
```

---

### E005: Memory Date Type Incompatibility

**Severity**: CRITICAL
**Status**: ✅ RESOLVED
**Resolution Date**: 2025-12-23
**Branch**: fix/e005-memory-date-format
**Commit**: e80197d
**Impact**: Memory creation fails with date validation errors

**Description**:
Frontend may send Date objects instead of ISO date strings. Backend expects Python `date` type which parses from ISO string.

**Error Manifestation**:
```json
{
  "detail": [
    {
      "loc": ["body", "memory_date"],
      "msg": "invalid date format",
      "type": "value_error.date"
    }
  ]
}
```
Status: 422 Unprocessable Entity

**Location**:
- Frontend: `/frontend/src/services/memories.ts:19-22`
- Backend: `/backend/app/schemas/memory.py:38`

**Problematic Code**:
```typescript
// If Date object is sent:
const memoryData = {
  title: 'Test',
  memory_date: new Date('2024-07-15')  // Date object, not string
};

await memoryService.createMemory(memoryData);
// JSON.stringify converts to: "2024-07-15T00:00:00.000Z"
// Backend expects: "2024-07-15"
```

**Proposed Fix**:
```typescript
async createMemory(data: CreateMemoryRequest) {
  // Ensure memory_date is ISO date string
  const payload = {
    ...data,
    memory_date: data.memory_date instanceof Date
      ? data.memory_date.toISOString().split('T')[0]
      : data.memory_date
  };

  const response = await apiClient.post('/memories', payload);
  return response.data;
}
```

**Testing**:
```typescript
// Test various date formats
const testCases = [
  new Date('2024-07-15'),
  '2024-07-15',
  '2024-07-15T10:30:00Z',
  null,
  undefined
];

for (const memoryDate of testCases) {
  try {
    await memoryService.createMemory({
      title: 'Test',
      memory_date: memoryDate,
      status: 'draft',
      media: []
    });
    console.log(`✓ ${memoryDate} succeeded`);
  } catch (error) {
    console.error(`✗ ${memoryDate} failed:`, error);
  }
}
```

---

## High Priority Errors

### E006: CORS Preflight Failure (Production)

**Severity**: HIGH
**Status**: POTENTIAL (not yet deployed)
**Impact**: All API calls blocked in production

**Description**:
Production Cloudflare Pages URL not configured in backend CORS origins.

**Expected Error**:
```
Access to XMLHttpRequest at 'https://api.timelesslove.com/api/v1/feed'
from origin 'https://timelesslove.pages.dev' has been blocked by CORS policy:
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

**Location**:
- Backend: `/backend/.env.example:29`

**Current Configuration**:
```bash
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

**Required Configuration**:
```bash
CORS_ORIGINS=http://localhost:5173,http://localhost:3000,https://timelesslove.pages.dev,https://app.timelesslove.com
```

**Testing**:
```bash
# Test CORS preflight
curl -X OPTIONS http://localhost:8000/api/v1/feed \
  -H "Origin: https://timelesslove.pages.dev" \
  -H "Access-Control-Request-Method: GET" \
  -v

# Should see:
# Access-Control-Allow-Origin: https://timelesslove.pages.dev
```

---

### E007: Missing Environment Variables

**Severity**: HIGH
**Status**: CONFIGURATION GAP
**Impact**: Frontend uses incorrect defaults

**Description**:
Frontend has no `.env.example` file documenting required environment variables.

**Missing Documentation**:
- `VITE_API_BASE_URL` - Backend API URL
- `VITE_API_VERSION` - API version
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anon key

**Current Default (Problematic)**:
```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.timelesslove.com';
// Uses production URL if not set - dangerous for development
```

**Proposed Fix**:
Create `/frontend/.env.example`:
```bash
# Backend API Configuration
VITE_API_BASE_URL=http://localhost:8000
VITE_API_VERSION=v1

# Supabase Configuration
VITE_SUPABASE_URL=https://fjevxcnpgydosicdyugt.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here

# Optional: Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_DEBUG_MODE=true
```

---

### E008: Password Validation Missing

**Severity**: HIGH
**Status**: UNRESOLVED
**Impact**: Poor UX with late validation

**Description**:
Frontend doesn't validate password strength before submitting to backend.

**Error Manifestation**:
```json
{
  "detail": [
    {
      "loc": ["body", "password"],
      "msg": "Password must contain at least one uppercase letter",
      "type": "value_error"
    }
  ]
}
```
Status: 422 Unprocessable Entity

**Backend Requirements** (`/backend/app/schemas/auth.py:17-29`):
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one digit

**Frontend Gap**:
No validation in signup forms or validation utility.

**Proposed Fix**:
```typescript
// /frontend/src/lib/validation.ts
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validatePassword(password: string): ValidationResult {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one digit');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
```

---

### E009: File Size Not Validated

**Severity**: HIGH
**Status**: UNRESOLVED
**Impact**: Wasted bandwidth, poor UX

**Description**:
Frontend doesn't validate file sizes before upload, backend rejects oversized files.

**Backend Limits**:
- Per file: 50 MB (default)
- Per memory: 200 MB (default)

**Error Manifestation**:
```json
{
  "detail": "File size exceeds maximum of 50MB"
}
```
Status: 400 Bad Request (after upload completes)

**Proposed Fix**:
```typescript
// /frontend/src/lib/validation.ts
const MAX_FILE_SIZE_MB = 50;
const MAX_MEMORY_SIZE_MB = 200;

export function validateFileSize(file: File): ValidationResult {
  const sizeMB = file.size / (1024 * 1024);

  if (sizeMB > MAX_FILE_SIZE_MB) {
    return {
      valid: false,
      errors: [`File "${file.name}" exceeds maximum size of ${MAX_FILE_SIZE_MB}MB`]
    };
  }

  return { valid: true, errors: [] };
}

export function validateTotalSize(files: File[]): ValidationResult {
  const totalMB = files.reduce((sum, f) => sum + f.size, 0) / (1024 * 1024);

  if (totalMB > MAX_MEMORY_SIZE_MB) {
    return {
      valid: false,
      errors: [`Total file size (${totalMB.toFixed(1)}MB) exceeds maximum of ${MAX_MEMORY_SIZE_MB}MB`]
    };
  }

  return { valid: true, errors: [] };
}
```

---

### E010: Emoji Validation Missing

**Severity**: HIGH
**Status**: UNRESOLVED
**Impact**: Users can attempt invalid reactions

**Description**:
Backend restricts to 8 specific emojis, frontend allows any emoji.

**Backend Allowed** (`/backend/app/schemas/feed.py:12-21`):
- 👍 (thumbs_up)
- ❤️ (heart)
- 😂 (laughing)
- 😮 (surprised)
- 😢 (sad)
- 🎉 (celebration)
- 🔥 (fire)
- 💯 (hundred)

**Error Manifestation**:
```json
{
  "detail": [
    {
      "loc": ["body", "emoji"],
      "msg": "Emoji must be one of: 👍, ❤️, 😂, 😮, 😢, 🎉, 🔥, 💯",
      "type": "value_error"
    }
  ]
}
```
Status: 422 Unprocessable Entity

**Proposed Fix**:
```typescript
// /frontend/src/lib/constants.ts
export const VALID_EMOJIS = [
  '👍', '❤️', '😂', '😮', '😢', '🎉', '🔥', '💯'
] as const;

export type ValidEmoji = typeof VALID_EMOJIS[number];

export function isValidEmoji(emoji: string): emoji is ValidEmoji {
  return VALID_EMOJIS.includes(emoji as ValidEmoji);
}

// Use in ReactionButton component
function ReactionButton({ memoryId, emoji }: Props) {
  if (!isValidEmoji(emoji)) {
    console.error('Invalid emoji:', emoji);
    return null;
  }

  const handleClick = async () => {
    await feedService.createReaction(memoryId, emoji);
  };

  return <button onClick={handleClick}>{emoji}</button>;
}
```

---

## Medium Priority Errors

### E011: Pagination Not Implemented

**Severity**: MEDIUM
**Status**: FEATURE GAP
**Impact**: Can't implement infinite scroll or load more

**Description**:
Backend returns pagination metadata, frontend doesn't use it.

**Backend Response**:
```json
{
  "items": [...],
  "pagination": {
    "page": 1,
    "page_size": 20,
    "total_pages": 5
  },
  "has_more": true
}
```

**Frontend Gap**:
```typescript
// Current: Only returns data, doesn't expose pagination
async getFeed(filters: FeedFilters = {}) {
  const response = await apiClient.get('/feed', { params: filters });
  return response.data;
}
```

**Proposed Fix**:
```typescript
export interface PaginatedFeed {
  items: MemoryFeedItem[];
  currentPage: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
  loadMore: () => Promise<MemoryFeedItem[]>;
}

class FeedService {
  private currentFilters: FeedFilters = {};

  async getFeed(filters: FeedFilters = {}): Promise<PaginatedFeed> {
    this.currentFilters = filters;
    const response = await apiClient.get('/feed', {
      params: { ...filters, page: 1 }
    });

    return {
      items: response.data.items,
      currentPage: response.data.pagination.page,
      pageSize: response.data.pagination.page_size,
      totalPages: response.data.pagination.total_pages,
      hasMore: response.data.has_more,
      loadMore: () => this.loadMoreFeed(response.data.pagination.page + 1)
    };
  }

  private async loadMoreFeed(nextPage: number): Promise<MemoryFeedItem[]> {
    const response = await apiClient.get('/feed', {
      params: { ...this.currentFilters, page: nextPage }
    });
    return response.data.items;
  }
}
```

---

### E012: Type Definitions Incomplete

**Severity**: MEDIUM
**Status**: MAINTENANCE ISSUE
**Impact**: Type safety gaps, potential runtime errors

**Description**:
Frontend lacks comprehensive TypeScript types matching backend Pydantic schemas.

**Current State**:
- Types scattered across service files
- Inconsistent naming
- Missing optional/required markers
- No centralized type definitions

**Proposed Fix**:
Create `/frontend/src/types/api.ts` with complete types generated from backend OpenAPI schema or manually mirrored from Pydantic schemas.

---

### E013: Error Messages Not User-Friendly

**Severity**: MEDIUM
**Status**: UX ISSUE
**Impact**: Users see technical errors

**Description**:
Backend errors are logged but not transformed to user-friendly messages.

**Current State**:
```typescript
error.userMessage = errorMessage;  // Just copies backend message
```

**Proposed Fix**:
Create error message mapping:
```typescript
const ERROR_MESSAGES: Record<string, string> = {
  'Invalid or expired token': 'Your session has expired. Please log in again.',
  'Memory not found': 'This memory no longer exists or has been removed.',
  'File size exceeds maximum': 'The file you selected is too large. Maximum size is 50MB.',
  'Reaction already exists': 'You\'ve already reacted with this emoji.',
  // ... more mappings
};

export function getUserFriendlyMessage(backendError: string): string {
  return ERROR_MESSAGES[backendError] || 'An unexpected error occurred. Please try again.';
}
```

---

## Low Priority Errors

### E014: Missing Request ID Correlation

**Severity**: LOW
**Status**: OBSERVABILITY GAP
**Impact**: Harder to debug issues

**Description**:
Backend generates request IDs for logging, frontend doesn't send or track them.

**Proposed Fix**:
```typescript
apiClient.interceptors.request.use(async (config) => {
  config.headers['X-Request-ID'] = crypto.randomUUID();
  return config;
});
```

---

### E015: API Version Hardcoded

**Severity**: LOW
**Status**: MAINTENANCE ISSUE
**Impact**: Harder to update API version

**Description**:
API version 'v1' hardcoded in multiple places instead of centralized.

**Proposed Fix**:
Use environment variable consistently and create single source of truth.

---

## Error Resolution Checklist

### Pre-Deployment (CRITICAL)
- [ ] E001: Resolve authentication JWT mismatch
- [ ] E002: Fix storage upload URL schema
- [ ] E003: Update feed response parsing
- [ ] E004: Implement token refresh
- [ ] E005: Fix memory date serialization

### Pre-Production (HIGH)
- [ ] E006: Configure CORS for production
- [ ] E007: Create .env.example for frontend
- [ ] E008: Add password validation
- [ ] E009: Add file size validation
- [ ] E010: Add emoji validation

### Pre-Beta (MEDIUM)
- [ ] E011: Implement pagination
- [ ] E012: Create complete type definitions
- [ ] E013: Add user-friendly error messages

### Nice-to-Have (LOW)
- [ ] E014: Add request ID tracking
- [ ] E015: Centralize API version

---

## Testing Strategy

### Unit Tests
```typescript
// Test validation functions
describe('Password Validation', () => {
  it('should reject password without uppercase', () => {
    const result = validatePassword('test1234');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Password must contain at least one uppercase letter');
  });
});
```

### Integration Tests
```typescript
// Test API error handling
describe('API Error Handling', () => {
  it('should refresh token on 401', async () => {
    // Mock expired token
    // Make API call
    // Verify refresh was attempted
    // Verify original request was retried
  });
});
```

### End-to-End Tests
```typescript
// Test complete flows
describe('Memory Creation Flow', () => {
  it('should create memory with media', async () => {
    // Login
    // Upload file
    // Create memory
    // Verify memory appears in feed
  });
});
```

---

**Last Updated**: 2025-12-23
**Next Review**: After critical errors resolved
