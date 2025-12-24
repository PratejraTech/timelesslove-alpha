# Timeless Love Backend-Frontend Integration Plan

## Overview

This document outlines the integration plan between the Timeless Love React Vite frontend (app.timelesslove.ai) and the Python FastAPI backend. The architecture follows a clear separation of concerns where the backend handles authentication, business logic, data validation, and security, while the frontend focuses on user experience, UI rendering, and client-side interactions.

## Architecture Overview

### Frontend
- **URL**: `https://app.timelesslove.ai`
- **Technology**: React + Vite
- **Responsibilities**: UI/UX, client-side validation, user interactions, state management

### Backend
- **URL**: `https://api.timelesslove.com` (production) or `http://localhost:8000` (development)
- **Technology**: Python FastAPI
- **Responsibilities**: Authentication, authorization, business logic, data validation, security, analytics

## Separation of Concerns

### Backend Responsibilities

1. **Authentication & Authorization**
   - JWT token generation and validation
   - User authentication with Supabase Auth
   - Role-based access control (RBAC)
   - Token refresh and rotation
   - Session management

2. **Business Logic**
   - Memory creation, updates, deletion
   - Feed ordering and scoring algorithms
   - Reaction and comment processing
   - Family unit management
   - Invitation system

3. **Data Validation**
   - Request schema validation (Pydantic)
   - Business rule enforcement
   - File type and size validation
   - Input sanitization

4. **Security**
   - Family unit boundary enforcement
   - Permission checks on all operations
   - Row Level Security (RLS) policies
   - Secure signed URL generation
   - Protection against injection attacks

5. **Data Processing**
   - Media thumbnail generation
   - Image optimization
   - Metadata extraction
   - Background task processing

6. **Analytics & Logging**
   - Event emission for user actions
   - Metrics collection
   - Structured logging
   - Performance monitoring

### Frontend Responsibilities

1. **User Interface**
   - Component rendering
   - User interactions
   - Form handling
   - Navigation

2. **Client-Side State Management**
   - User session state
   - UI state (modals, forms, etc.)
   - Optimistic updates
   - Cache management

3. **API Communication**
   - HTTP request/response handling
   - Token management
   - Error handling and display
   - Request retry logic

4. **Client-Side Validation**
   - Form validation (UX enhancement)
   - File type/size checks before upload
   - Input formatting

5. **Storage Upload**
   - Direct Supabase Storage uploads
   - Upload progress tracking
   - File preview

## Authorization Process

### Authentication Flow

```
┌─────────────┐                    ┌─────────────┐                    ┌─────────────┐
│   Frontend  │                    │   Backend   │                    │  Supabase   │
│  (React)    │                    │  (FastAPI)  │                    │    Auth     │
└──────┬──────┘                    └──────┬──────┘                    └──────┬──────┘
       │                                   │                                   │
       │  1. POST /auth/login              │                                   │
       │  {email, password}                │                                   │
       ├──────────────────────────────────>│                                   │
       │                                   │  2. Verify with Supabase Auth     │
       │                                   ├──────────────────────────────────>│
       │                                   │  3. Get user profile              │
       │                                   │  4. Generate custom JWT           │
       │                                   │                                   │
       │  5. Return tokens                 │                                   │
       │  {access_token, refresh_token}     │                                   │
       │<──────────────────────────────────┤                                   │
       │                                   │                                   │
       │  6. Store tokens securely         │                                   │
       │  (httpOnly cookies recommended)   │                                   │
       │                                   │                                   │
```

### Token Management

1. **Access Token**
   - Lifetime: 15 minutes
   - Contains: user_id, role, family_unit_id, exp, iat, jti, type
   - Storage: Secure storage (httpOnly cookies or secure localStorage)
   - Usage: Include in `Authorization: Bearer <token>` header for all API requests

2. **Refresh Token**
   - Lifetime: 7 days
   - Storage: Secure storage (httpOnly cookies recommended)
   - Usage: Call `/api/v1/auth/refresh` when access token expires
   - Rotation: New refresh token issued on each refresh

3. **Token Refresh Flow**

```typescript
// Frontend token refresh logic
async function refreshAccessToken(): Promise<string> {
  const refreshToken = getRefreshToken();
  
  const response = await fetch('https://api.timelesslove.com/api/v1/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken })
  });
  
  if (!response.ok) {
    // Refresh failed - redirect to login
    redirectToLogin();
    throw new Error('Token refresh failed');
  }
  
  const data = await response.json();
  storeTokens(data.access_token, data.refresh_token);
  return data.access_token;
}

// Axios/Fetch interceptor for automatic token refresh
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        const newToken = await refreshAccessToken();
        // Retry original request with new token
        error.config.headers.Authorization = `Bearer ${newToken}`;
        return axios.request(error.config);
      } catch (refreshError) {
        redirectToLogin();
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);
```

### Authorization Headers

All authenticated requests must include:

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

## Integration Points

### 1. Authentication Endpoints

#### Register Adult User
```http
POST https://api.timelesslove.com/api/v1/auth/register/adult
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "display_name": "John Doe",
  "family_name": "Doe Family"
}
```

**Response** (201 Created):
```json
{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

#### Login
```http
POST https://api.timelesslove.com/api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response** (200 OK):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

#### Refresh Token
```http
POST https://api.timelesslove.com/api/v1/auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. Memory Management Endpoints

#### Create Memory
```http
POST https://api.timelesslove.com/api/v1/memories
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Family Vacation 2024",
  "description": "Amazing trip to the beach",
  "memory_date": "2024-07-15",
  "location": "Beach Resort",
  "tags": ["vacation", "beach"],
  "status": "published",
  "media": [
    {
      "storage_path": "memories/2024/07/photo.jpg",
      "file_name": "photo.jpg",
      "mime_type": "image/jpeg",
      "file_size": 2048576
    }
  ]
}
```

**Integration Note**: Frontend should:
1. Upload files to Supabase Storage first (using signed upload URL from `/api/v1/storage/upload-url`)
2. Get storage paths from upload responses
3. Call this endpoint with media references

#### Get Memory
```http
GET https://api.timelesslove.com/api/v1/memories/{memory_id}
Authorization: Bearer <access_token>
```

#### Update Memory
```http
PUT https://api.timelesslove.com/api/v1/memories/{memory_id}
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Updated Title",
  "description": "Updated description",
  "tags": ["updated", "tags"]
}
```

#### Delete Memory
```http
DELETE https://api.timelesslove.com/api/v1/memories/{memory_id}
Authorization: Bearer <access_token>
```

### 3. Storage Endpoints

#### Get Upload URL
```http
POST https://api.timelesslove.com/api/v1/storage/upload-url
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "storage_path": "memories/2024/07/photo.jpg",
  "file_name": "photo.jpg",
  "mime_type": "image/jpeg",
  "file_size": 2048576
}
```

**Response** (200 OK):
```json
{
  "upload_url": "https://storage.supabase.co/object/sign/...",
  "storage_path": "memories/2024/07/photo.jpg",
  "expires_at": "2024-07-15T10:05:00Z"
}
```

**Integration Note**: Frontend should:
1. Call this endpoint to get signed upload URL
2. Upload file directly to Supabase Storage using the signed URL
3. Call memory creation endpoint with storage path

#### Get Access URL
```http
GET https://api.timelesslove.com/api/v1/storage/access-url?storage_path=memories/2024/07/photo.jpg
Authorization: Bearer <access_token>
```

**Response** (200 OK):
```json
{
  "access_url": "https://storage.supabase.co/object/sign/...",
  "expires_at": "2024-07-15T11:00:00Z"
}
```

### 4. Feed Endpoints

#### Get Feed
```http
GET https://api.timelesslove.com/api/v1/feed?page=1&page_size=20&status=published
Authorization: Bearer <access_token>
```

**Query Parameters**:
- `page` (integer, default: 1): Page number
- `page_size` (integer, default: 20, max: 100): Items per page
- `status` (string, optional): Filter by status (draft, published, archived)
- `user_id` (UUID, optional): Filter by user
- `tags` (string, optional): Comma-separated tags
- `memory_date_from` (ISO date, optional): Filter from date
- `memory_date_to` (ISO date, optional): Filter to date
- `search_query` (string, optional): Search in title/description
- `order_by` (string, default: feed_score): Sort by (feed_score, created_at, memory_date)
- `order_direction` (string, default: desc): Sort direction (asc, desc)

**Response** (200 OK):
```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "user_id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "Family Vacation",
      "description": "Amazing trip",
      "memory_date": "2024-07-15",
      "tags": ["vacation", "beach"],
      "status": "published",
      "created_at": "2024-07-15T10:00:00Z",
      "media": [...],
      "reaction_count": 5,
      "comment_count": 3,
      "reactions_by_emoji": {"👍": 3, "❤️": 2},
      "user_reactions": ["👍"],
      "top_comments": [...],
      "feed_score": 0.85
    }
  ],
  "pagination": {
    "page": 1,
    "page_size": 20,
    "total_pages": 5,
    "has_more": true
  },
  "total_count": 95,
  "has_more": true
}
```

#### Create Reaction
```http
POST https://api.timelesslove.com/api/v1/feed/memories/{memory_id}/reactions
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "emoji": "👍"
}
```

**Supported Emojis**: 👍, ❤️, 😂, 😮, 😢, 🎉, 🔥, 💯

#### Create Comment
```http
POST https://api.timelesslove.com/api/v1/feed/memories/{memory_id}/comments
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "content": "This is a great memory!",
  "parent_comment_id": null  // null for top-level, UUID for reply
}
```

### 5. Invitation Endpoints

#### Create Invite
```http
POST https://api.timelesslove.com/api/v1/invites
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "email": "newuser@example.com",
  "role": "teen"
}
```

**Response** (201 Created):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440007",
  "email": "newuser@example.com",
  "role": "teen",
  "token": "abc123...",
  "invite_link": "https://app.timelesslove.ai/accept-invite?token=abc123...",
  "expires_at": "2024-07-22T10:00:00Z",
  "status": "pending",
  "created_at": "2024-07-15T10:00:00Z"
}
```

#### Accept Invite
```http
POST https://api.timelesslove.com/api/v1/invites/{token}/accept
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": "SecurePass123!",
  "display_name": "New User"
}
```

## Frontend Integration Steps

### 1. Environment Configuration

Create `.env` file in frontend:

```env
VITE_API_BASE_URL=https://api.timelesslove.com
VITE_API_VERSION=v1
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>
```

### 2. API Client Setup

```typescript
// src/lib/api-client.ts
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_VERSION = import.meta.env.VITE_API_VERSION;

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api/${API_VERSION}`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken(); // Your token storage function
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const newToken = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Redirect to login
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
```

### 3. Authentication Service

```typescript
// src/services/auth.ts
import apiClient from '@/lib/api-client';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  display_name: string;
  family_name?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<TokenResponse> {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },

  async registerAdult(data: RegisterData): Promise<TokenResponse> {
    const response = await apiClient.post('/auth/register/adult', data);
    return response.data;
  },

  async refreshToken(refreshToken: string): Promise<TokenResponse> {
    const response = await apiClient.post('/auth/refresh', {
      refresh_token: refreshToken,
    });
    return response.data;
  },
};
```

### 4. Memory Service

```typescript
// src/services/memories.ts
import apiClient from '@/lib/api-client';

export interface CreateMemoryRequest {
  title?: string;
  description?: string;
  memory_date?: string;
  location?: string;
  tags?: string[];
  status: 'draft' | 'published' | 'archived';
  media: Array<{
    storage_path: string;
    file_name: string;
    mime_type: string;
    file_size: number;
  }>;
}

export const memoryService = {
  async createMemory(data: CreateMemoryRequest) {
    const response = await apiClient.post('/memories', data);
    return response.data;
  },

  async getMemory(memoryId: string) {
    const response = await apiClient.get(`/memories/${memoryId}`);
    return response.data;
  },

  async updateMemory(memoryId: string, data: Partial<CreateMemoryRequest>) {
    const response = await apiClient.put(`/memories/${memoryId}`, data);
    return response.data;
  },

  async deleteMemory(memoryId: string) {
    await apiClient.delete(`/memories/${memoryId}`);
  },

  async listMemories(params?: {
    status?: string;
    page?: number;
    page_size?: number;
  }) {
    const response = await apiClient.get('/memories', { params });
    return response.data;
  },
};
```

### 5. Storage Service

```typescript
// src/services/storage.ts
import apiClient from '@/lib/api-client';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export const storageService = {
  async getUploadUrl(storagePath: string, fileName: string, mimeType: string, fileSize: number) {
    const response = await apiClient.post('/storage/upload-url', {
      storage_path: storagePath,
      file_name: fileName,
      mime_type: mimeType,
      file_size: fileSize,
    });
    return response.data;
  },

  async uploadFile(file: File, storagePath: string): Promise<string> {
    // 1. Get signed upload URL from backend
    const { upload_url, storage_path } = await this.getUploadUrl(
      storagePath,
      file.name,
      file.type,
      file.size
    );

    // 2. Upload directly to Supabase Storage
    const { error } = await supabase.storage
      .from('memories')
      .upload(storage_path, file, {
        upsert: false,
      });

    if (error) throw error;

    return storage_path;
  },

  async getAccessUrl(storagePath: string) {
    const response = await apiClient.get('/storage/access-url', {
      params: { storage_path: storagePath },
    });
    return response.data.access_url;
  },
};
```

### 6. Feed Service

```typescript
// src/services/feed.ts
import apiClient from '@/lib/api-client';

export interface FeedFilters {
  page?: number;
  page_size?: number;
  status?: string;
  user_id?: string;
  tags?: string;
  search_query?: string;
  order_by?: 'feed_score' | 'created_at' | 'memory_date';
  order_direction?: 'asc' | 'desc';
}

export const feedService = {
  async getFeed(filters: FeedFilters = {}) {
    const response = await apiClient.get('/feed', { params: filters });
    return response.data;
  },

  async createReaction(memoryId: string, emoji: string) {
    const response = await apiClient.post(`/feed/memories/${memoryId}/reactions`, {
      emoji,
    });
    return response.data;
  },

  async deleteReaction(memoryId: string, reactionId: string) {
    await apiClient.delete(`/feed/memories/${memoryId}/reactions/${reactionId}`);
  },

  async createComment(memoryId: string, content: string, parentCommentId?: string) {
    const response = await apiClient.post(`/feed/memories/${memoryId}/comments`, {
      content,
      parent_comment_id: parentCommentId,
    });
    return response.data;
  },
};
```

## Error Handling

### Standard Error Response Format

All errors follow this structure:

```json
{
  "detail": "Error message"
}
```

### Error Handling in Frontend

```typescript
// src/lib/error-handler.ts
export function handleApiError(error: any): string {
  if (error.response) {
    // Server responded with error
    const status = error.response.status;
    const detail = error.response.data?.detail;

    switch (status) {
      case 400:
        return detail || 'Invalid request';
      case 401:
        return 'Authentication required';
      case 403:
        return detail || 'Permission denied';
      case 404:
        return detail || 'Resource not found';
      case 422:
        // Validation errors
        if (Array.isArray(detail)) {
          return detail.map((e: any) => e.msg).join(', ');
        }
        return detail || 'Validation error';
      case 500:
        return 'Server error. Please try again.';
      default:
        return detail || 'An error occurred';
    }
  } else if (error.request) {
    // Request made but no response
    return 'Network error. Please check your connection.';
  } else {
    // Error in request setup
    return 'Request error. Please try again.';
  }
}
```

## Security Considerations

### CORS Configuration

Backend is configured to accept requests from:
- `https://app.timelesslove.ai` (production)
- `http://localhost:5173` (development)
- `http://localhost:3000` (development)

### Token Storage

**Recommended**: Use httpOnly cookies for token storage to prevent XSS attacks.

**Alternative**: Use secure localStorage with proper XSS protection.

```typescript
// Secure token storage example
const TOKEN_KEY = 'tl_access_token';
const REFRESH_TOKEN_KEY = 'tl_refresh_token';

export const tokenStorage = {
  setAccessToken(token: string) {
    // Use httpOnly cookie if possible, otherwise secure localStorage
    localStorage.setItem(TOKEN_KEY, token);
  },

  getAccessToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  setRefreshToken(token: string) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  clearTokens() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};
```

### Request Security

1. **Always use HTTPS** in production
2. **Validate tokens** before making requests
3. **Handle token expiration** gracefully
4. **Never expose** refresh tokens in client-side code
5. **Sanitize user input** before sending to API

## Data Flow Examples

### Creating a Memory with Media

```typescript
// 1. User selects files
const files = event.target.files;

// 2. Upload files to Supabase Storage
const mediaRefs = await Promise.all(
  Array.from(files).map(async (file) => {
    const storagePath = `memories/${year}/${month}/${file.name}`;
    const uploadedPath = await storageService.uploadFile(file, storagePath);
    
    return {
      storage_path: uploadedPath,
      file_name: file.name,
      mime_type: file.type,
      file_size: file.size,
    };
  })
);

// 3. Create memory with media references
const memory = await memoryService.createMemory({
  title: 'Family Vacation',
  description: 'Amazing trip',
  memory_date: '2024-07-15',
  status: 'published',
  media: mediaRefs,
});

// 4. Backend processes media (thumbnails, etc.) in background
// 5. Memory appears in feed once processing completes
```

### Feed Interaction Flow

```typescript
// User reacts to memory
async function handleReaction(memoryId: string, emoji: string) {
  try {
    // Optimistic update
    updateUIReaction(memoryId, emoji);
    
    // Send to backend
    await feedService.createReaction(memoryId, emoji);
    
    // Backend:
    // 1. Validates reaction (emoji, user, memory)
    // 2. Stores in database
    // 3. Emits analytics event
    // 4. Updates feed score
  } catch (error) {
    // Revert optimistic update
    revertUIReaction(memoryId, emoji);
    showError(handleApiError(error));
  }
}
```

## Key API Endpoints Summary

### Authentication
- `POST /api/v1/auth/register/adult` - Register adult user
- `POST /api/v1/auth/register/teen` - Register teenager
- `POST /api/v1/auth/register/grandparent` - Register grandparent
- `POST /api/v1/auth/register/child` - Register child (via invite)
- `POST /api/v1/auth/provision/child` - Provision child account (adult only)
- `POST /api/v1/auth/register/pet` - Create pet profile (adult/grandparent only)
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh` - Refresh access token

### Memories
- `GET /api/v1/memories` - List memories
- `GET /api/v1/memories/{id}` - Get memory
- `POST /api/v1/memories` - Create memory
- `PUT /api/v1/memories/{id}` - Update memory
- `DELETE /api/v1/memories/{id}` - Delete memory
- `POST /api/v1/memories/{id}/media` - Add media to memory
- `DELETE /api/v1/memories/{id}/media/{media_id}` - Delete media

### Feed
- `GET /api/v1/feed` - Get paginated feed
- `POST /api/v1/feed/memories/{id}/reactions` - Create reaction
- `DELETE /api/v1/feed/memories/{id}/reactions/{reaction_id}` - Delete reaction
- `GET /api/v1/feed/memories/{id}/reactions` - Get reactions
- `POST /api/v1/feed/memories/{id}/comments` - Create comment
- `PUT /api/v1/feed/memories/{id}/comments/{comment_id}` - Update comment
- `DELETE /api/v1/feed/memories/{id}/comments/{comment_id}` - Delete comment
- `GET /api/v1/feed/memories/{id}/comments` - Get comments

### Storage
- `POST /api/v1/storage/upload-url` - Get signed upload URL
- `GET /api/v1/storage/access-url` - Get signed access URL
- `GET /api/v1/storage/media/{media_id}/url` - Get media access URL

### Invites
- `POST /api/v1/invites` - Create invite (adult/grandparent only)
- `GET /api/v1/invites/{token}` - Validate invite
- `POST /api/v1/invites/{token}/accept` - Accept invite

## Testing Integration

### Development Setup

1. **Backend**: Run on `http://localhost:8000`
2. **Frontend**: Run on `http://localhost:5173`
3. **CORS**: Backend configured to accept localhost origins

### Testing Checklist

- [ ] User registration flow
- [ ] Login and token storage
- [ ] Token refresh on expiration
- [ ] Memory creation with media upload
- [ ] Feed loading and pagination
- [ ] Reaction creation/deletion
- [ ] Comment creation/updates
- [ ] Error handling for all scenarios
- [ ] Permission checks (role-based access)
- [ ] Family boundary enforcement

## Deployment Considerations

### Production URLs

- **Frontend**: `https://app.timelesslove.ai`
- **Backend API**: `https://api.timelesslove.com`
- **Supabase**: Your Supabase project URL

### Environment Variables

**Backend** (`.env`):
```env
SUPABASE_URL=<your-supabase-url>
SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
JWT_SECRET_KEY=<your-jwt-secret>
CORS_ORIGINS=https://app.timelesslove.ai
```

**Frontend** (`.env.production`):
```env
VITE_API_BASE_URL=https://api.timelesslove.com
VITE_API_VERSION=v1
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

## Monitoring and Observability

### Backend Metrics

Backend automatically tracks:
- API request counts and durations
- Error rates by endpoint
- User actions (events)
- Performance metrics

### Frontend Monitoring

Frontend should track:
- API call success/failure rates
- User session duration
- Page load times
- Error occurrences

## Support and Documentation

- **API Documentation**: Available at `https://api.timelesslove.com/docs` (Swagger UI)
- **OpenAPI Spec**: `https://api.timelesslove.com/openapi.json`
- **Error Responses**: See `backend/docs/api/ERROR_RESPONSES.md`
- **API Sync**: See `backend/docs/api/API_SYNC.md`

## Next Steps

1. **Frontend Setup**
   - Configure environment variables
   - Set up API client with interceptors
   - Implement authentication service
   - Create service layer for each domain

2. **Integration Testing**
   - Test authentication flow end-to-end
   - Test memory creation with media
   - Test feed interactions
   - Verify error handling

3. **Production Deployment**
   - Configure production URLs
   - Set up monitoring
   - Enable analytics
   - Test security configurations

4. **Ongoing Maintenance**
   - Monitor API performance
   - Review error logs
   - Update documentation as API evolves
   - Sync frontend types with backend schemas

