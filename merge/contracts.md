# API Contract Documentation

**Purpose**: Document all API endpoints with request/response schemas, ensuring frontend-backend alignment.

---

## Contract Format

For each endpoint, document:
- **Endpoint**: Path and HTTP method
- **Purpose**: What this endpoint does
- **Authentication**: Required auth level
- **Authorization**: RBAC requirements
- **Request Schema**: TypeScript interface
- **Response Schema**: TypeScript interface
- **Backend Model**: Pydantic model reference
- **Service**: Backend service method
- **Database Tables**: Tables accessed
- **RLS/RBAC**: Security enforcement
- **Example**: Request/response samples

---

## Authentication Endpoints

### POST /auth/signup
**Status**: ❌ Not using backend (Green Path via Supabase GoTrue)

**Purpose**: User registration with automatic family unit creation
**Authentication**: None (public endpoint)
**Authorization**: None

**Current Implementation**: Direct Supabase Auth SDK call

---

## Storage Endpoints

### POST /api/v1/storage/upload-url
**Status**: ✅ Implemented and in use

**Purpose**: Generate signed upload URL for client-to-storage uploads

**Authentication**: Required (Bearer token)
**Authorization**: User must be in family unit

**Request Schema** (`UploadUrlRequest`):
```typescript
interface UploadUrlRequest {
  file_name: string;
  mime_type: string;
  memory_id: string; // UUID
}
```

**Response Schema** (`UploadUrlResponse`):
```typescript
interface UploadUrlResponse {
  upload_url: string;
  storage_path: string;
  expires_in: number; // seconds
}
```

**Backend Model**: `app/schemas/storage.py::UploadUrlRequest`
**Service**: `storage_service.generate_upload_url()`
**Database Tables**: None (Supabase Storage only)
**RLS/RBAC**: Validates family_unit_id from JWT

**Example Request**:
```json
POST /api/v1/storage/upload-url
Authorization: Bearer <token>

{
  "file_name": "photo.jpg",
  "mime_type": "image/jpeg",
  "memory_id": "123e4567-e89b-12d3-a456-426614174000"
}
```

**Example Response**:
```json
{
  "upload_url": "https://fjevxcnpgydosicdyugt.supabase.co/storage/v1/...",
  "storage_path": "family_id/memory_id/photo.jpg",
  "expires_in": 300
}
```

---

## Memory Endpoints

### POST /api/v1/memories
**Status**: ⚠️ Defined but not used (components bypass to Supabase)

**Purpose**: Create new memory with media references and analytics tracking

**Authentication**: Required (Bearer token)
**Authorization**: User must be in family unit

**Request Schema** (`CreateMemoryRequest`):
```typescript
interface CreateMemoryRequest {
  title?: string;
  description?: string;
  memory_date?: string; // ISO 8601 format
  location?: string;
  tags?: string[];
  status: 'draft' | 'published' | 'archived';
  media: MediaReference[];
}

interface MediaReference {
  storage_path: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  width?: number;
  height?: number;
}
```

**Response Schema** (`MemoryResponse`):
```typescript
interface MemoryResponse {
  id: string; // UUID
  user_id: string;
  family_unit_id: string;
  title?: string;
  description?: string;
  memory_date?: string;
  location?: string;
  tags: string[];
  status: 'draft' | 'published' | 'archived';
  media: MediaResponse[];
  created_at: string;
  updated_at: string;
}

interface MediaResponse {
  id: string;
  memory_id: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  width?: number;
  height?: number;
  thumbnail_path?: string;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
}
```

**Backend Model**: `app/schemas/memory.py::CreateMemoryRequest`
**Service**: `memory_service.create_memory()`
**Database Tables**: `memories`, `memory_media`
**RLS/RBAC**: Family unit isolation enforced

**Example Request**:
```json
POST /api/v1/memories
Authorization: Bearer <token>

{
  "title": "Family Vacation 2024",
  "description": "Amazing trip to the mountains",
  "memory_date": "2024-12-20",
  "location": "Rocky Mountains, CO",
  "tags": ["vacation", "mountains", "family"],
  "status": "published",
  "media": [
    {
      "storage_path": "family_id/memory_id/photo1.jpg",
      "file_name": "photo1.jpg",
      "mime_type": "image/jpeg",
      "file_size": 2048576,
      "width": 1920,
      "height": 1080
    }
  ]
}
```

**Example Response**:
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "user_id": "user-uuid",
  "family_unit_id": "family-uuid",
  "title": "Family Vacation 2024",
  "description": "Amazing trip to the mountains",
  "memory_date": "2024-12-20",
  "location": "Rocky Mountains, CO",
  "tags": ["vacation", "mountains", "family"],
  "status": "published",
  "media": [
    {
      "id": "media-uuid",
      "memory_id": "123e4567-e89b-12d3-a456-426614174000",
      "storage_path": "family_id/memory_id/photo1.jpg",
      "file_name": "photo1.jpg",
      "mime_type": "image/jpeg",
      "file_size": 2048576,
      "width": 1920,
      "height": 1080,
      "thumbnail_path": "family_id/memory_id/photo1_thumb.jpg",
      "processing_status": "pending"
    }
  ],
  "created_at": "2024-12-24T10:30:00Z",
  "updated_at": "2024-12-24T10:30:00Z"
}
```

---

### GET /api/v1/memories/{memory_id}
**Status**: ⚠️ Defined but not used

**Purpose**: Get single memory with media

**Authentication**: Required
**Authorization**: User must be in same family unit

**Request**: No body (memory_id in path)

**Response Schema**: Same as `MemoryResponse` above

---

### PATCH /api/v1/memories/{memory_id}
**Status**: ⚠️ Defined but not used

**Purpose**: Update memory metadata

**Request Schema** (`UpdateMemoryRequest`):
```typescript
interface UpdateMemoryRequest {
  title?: string;
  description?: string;
  memory_date?: string;
  location?: string;
  tags?: string[];
  status?: 'draft' | 'published' | 'archived';
}
```

**Response Schema**: Same as `MemoryResponse`

---

### DELETE /api/v1/memories/{memory_id}
**Status**: ⚠️ Defined but not used

**Purpose**: Delete memory and associated media

**Response**: 204 No Content

---

## Feed Endpoints

### GET /api/v1/feed
**Status**: ⚠️ Defined but not used

**Purpose**: Get paginated family feed with engagement scoring

**Authentication**: Required
**Authorization**: User must be authenticated

**Query Parameters** (`FeedFilterParams`):
```typescript
interface FeedFilterParams {
  page?: number; // Default: 1
  page_size?: number; // Default: 20, Max: 100
  status?: 'draft' | 'published' | 'archived';
  user_id?: string; // Filter by author
  tags?: string; // Comma-separated
  search_query?: string; // Full-text search
  order_by?: 'feed_score' | 'created_at' | 'memory_date'; // Default: feed_score
  order_direction?: 'asc' | 'desc'; // Default: desc
}
```

**Response Schema** (`FeedResponse`):
```typescript
interface FeedResponse {
  items: MemoryWithEngagement[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

interface MemoryWithEngagement extends MemoryResponse {
  feed_score: number; // Engagement-weighted score
  reactions_count: number;
  comments_count: number;
  author: {
    id: string;
    display_name: string;
    avatar_url?: string;
    role: UserRole;
  };
}
```

**Backend Model**: `app/schemas/feed.py::FeedFilterParams`
**Service**: `feed_service.get_feed()`
**Database Tables**: `memories`, `memory_media`, `memory_reactions`, `memory_comments`, `user_profiles`
**RLS/RBAC**: Family unit isolation

**Engagement Scoring Algorithm**:
```
feed_score = (time_score * 0.6) + (engagement_score * 0.4)

time_score = 1.0 - (age_in_days / 365)
engagement_score = (reactions_count * 1.0 + comments_count * 2.0) / 100
```

---

### POST /api/v1/feed/memories/{memory_id}/reactions
**Status**: ⚠️ Defined but not used

**Purpose**: Create reaction (like) on memory with analytics tracking

**Authentication**: Required
**Authorization**: User must be in same family unit as memory

**Request Schema** (`CreateReactionRequest`):
```typescript
interface CreateReactionRequest {
  emoji: '👍' | '❤️' | '😂' | '😮' | '😢' | '🎉' | '🔥' | '💯';
}
```

**Response Schema** (`ReactionResponse`):
```typescript
interface ReactionResponse {
  id: string;
  memory_id: string;
  user_id: string;
  emoji: string;
  created_at: string;
}
```

**Backend Model**: `app/schemas/feed.py::CreateReactionRequest`
**Service**: `reaction_service.create_reaction()`
**Database Tables**: `memory_reactions`, `analytics_events`

---

### DELETE /api/v1/feed/memories/{memory_id}/reactions/{reaction_id}
**Status**: ⚠️ Defined but not used

**Purpose**: Remove reaction from memory

**Response**: 204 No Content

---

### POST /api/v1/feed/memories/{memory_id}/comments
**Status**: ⚠️ Defined but not used

**Purpose**: Create comment on memory (threaded)

**Request Schema** (`CreateCommentRequest`):
```typescript
interface CreateCommentRequest {
  content: string; // Max 2000 characters
  parent_comment_id?: string; // For threaded replies
}
```

**Response Schema** (`CommentResponse`):
```typescript
interface CommentResponse {
  id: string;
  memory_id: string;
  user_id: string;
  content: string;
  parent_comment_id?: string;
  author: {
    display_name: string;
    avatar_url?: string;
    role: UserRole;
  };
  replies: CommentResponse[]; // Nested replies
  created_at: string;
  updated_at: string;
}
```

**Backend Model**: `app/schemas/feed.py::CreateCommentRequest`
**Service**: `comment_service.create_comment()`
**Database Tables**: `memory_comments`, `user_profiles`, `analytics_events`

---

## Invitation Endpoints

### POST /api/v1/invites
**Status**: ⚠️ Defined but not used

**Purpose**: Send family invitation via email

**Authentication**: Required
**Authorization**: Role must be 'adult' or 'grandparent'

**Request Schema** (`CreateInviteRequest`):
```typescript
interface CreateInviteRequest {
  email: string;
  role: 'adult' | 'teen' | 'child' | 'grandparent';
  message?: string; // Personal message in email
}
```

**Response Schema** (`InviteResponse`):
```typescript
interface InviteResponse {
  id: string;
  family_unit_id: string;
  invited_by: string;
  email: string;
  role: UserRole;
  token: string;
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  expires_at: string; // 7 days from creation
  created_at: string;
}
```

**Backend Model**: `app/schemas/invite.py::CreateInviteRequest`
**Service**: `invite_service.create_invite()`
**Database Tables**: `invites`, `analytics_events`

---

## Subscription Endpoints (To Be Implemented)

### POST /api/v1/subscriptions/create
**Status**: 🔄 To be migrated from Supabase Edge Functions

**Purpose**: Create Stripe subscription for user

**Request Schema**:
```typescript
interface CreateSubscriptionRequest {
  plan_id: string; // Stripe Price ID
  payment_method_id: string; // Stripe Payment Method
}
```

**Response Schema**:
```typescript
interface SubscriptionResponse {
  subscription_id: string;
  status: 'active' | 'trialing' | 'canceled' | 'past_due';
  current_period_end: string;
  cancel_at_period_end: boolean;
}
```

---

### GET /api/v1/subscriptions/status
**Status**: 🔄 To be implemented

**Purpose**: Get current user's subscription status

**Response Schema**: Same as `SubscriptionResponse`

---

### POST /api/v1/subscriptions/cancel
**Status**: 🔄 To be implemented

**Purpose**: Cancel subscription at period end

**Response**: 204 No Content

---

### POST /api/v1/subscriptions/webhook
**Status**: 🔄 To be implemented

**Purpose**: Handle Stripe webhook events

**Authentication**: Stripe signature verification

---

## Contract Validation Strategy

### Backend Validation
- Pydantic models validate all incoming requests
- Response models ensure consistent output
- Contract tests (`/backend/tests/test_contracts.py`)

### Frontend Validation
- TypeScript types generated from OpenAPI spec
- Service layer enforces types at compile time
- Integration tests validate request/response shapes

### Continuous Validation
- Pre-commit hooks run contract tests
- CI/CD fails on contract violations
- OpenAPI spec diffing on PR

---

_This document will be updated as new endpoints are implemented or modified._
