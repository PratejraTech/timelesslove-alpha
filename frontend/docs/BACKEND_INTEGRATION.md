# Frontend Integration Note — Timeless Love

This document outlines how the React Vite frontend should integrate with the FastAPI + Supabase backend, including API design principles, data expectations, authentication flows, and contract discipline.

## 1. API Contract-First Integration

We follow a contract-first approach: API endpoints are defined in the OpenAPI specification before implementation. This ensures both frontend and backend share the same source of truth for:

- Endpoint paths and HTTP methods
- Request and response shapes
- Status codes and error formats
- Pagination, filters, and sorting behavior

Frontend engineers should generate TypeScript types directly from the OpenAPI spec to ensure alignment and avoid guesswork.

## 2. REST API Design & Conventions

Our backend APIs are RESTful and adhere to standard conventions:

- Use noun-based resource paths (e.g., `/users`, `/families`, `/memories`) rather than verbs.
- Use standard HTTP verbs:
    - `GET` for reads
    - `POST` for create
    - `PUT`/`PATCH` for updates
    - `DELETE` for deletes
- APIs always accept and respond with JSON.
- API versioning via paths (e.g., `/api/v1/...`) to support evolution without breaking clients.
- Errors follow a structured error model with clear codes and messages to simplify frontend handling.

## 3. Authentication & Authorization

**JWT Handling**
- The backend uses custom JWTs issued on login.
- Store tokens securely (e.g., HTTP-only cookies or secure storage).
- Backend includes role metadata in JWT claims, enabling frontend to:
    - Render role-specific UI
    - Guard frontend routes
    - Adjust interactive behavior based on permissions

**Token Refresh**
- JWTs include expiry; frontend must call the refresh endpoint before expiry to renew tokens.

**Protected Routes**
- Include the JWT in the `Authorization: Bearer <token>` header for all protected endpoints.
- Security is enforced server-side regardless of frontend checks.

## 4. Data Flow & Pagination

**Consistency**
- Follow the documented API contracts exactly. Avoid assumptions about response fields or formats; if undocumented, do not use it.

**Pagination**
- For list endpoints (e.g., Memory Feed), use the standardized pagination fields (`page`, `limit`, `cursor`, etc.).
- Handle infinite scroll gracefully using loading indicators and caching.

## 5. Resource Relationships & Nested Routes

Certain resources may be nested:
- Memories belong to users or family units.
- Comments belong to specific memory posts.
- Reactions belong to specific content.

Use nested endpoints when appropriate (e.g., `/memories/{id}/comments`). Design nesting no deeper than required.

## 6. Real-Time & Event Hooks

Although backend uses Supabase for database and storage, real-time subscriptions are not yet part of MVP. For now:
- Use traditional polling or manual refresh.
- Real-time may be introduced later.
- Backend will emit structured events for analytics but frontend does not consume those directly for MVP.

## 7. Error & Edge Case Handling

**Structured Errors**
Expect error responses in a consistent structure:
- `error.code`
- `error.message`
- `fields` or `details` (for validation issues)

Frontend should:
- Display meaningful messages
- Handle 4xx and 5xx differently
- Retry safely on transient issues

## 8. Supabase Storage Integration

**Media Uploads**
1. Frontend obtains signed upload URLs from backend.
2. Direct upload to Supabase Storage using signed URLs.
3. After upload, frontend calls backend to register the memory with metadata (file paths, captions, tags).

This ensures:
- Scalability
- Secure uploads without proxying large files through the backend

## 9. Testing & Mocking

Frontend developers should:
- Use API mocks or generated mock servers from OpenAPI during early development.
- Write integration tests against the OpenAPI spec.
- Use tools like React Query, Axios, or native fetch with error handling and loading states.

## 10. Versioning & Contract Discipline

- APIs will be versioned; do not rely on undocumented behavior.
- Any breaking changes will be versioned and documented.
- Sync with backend on contract changes promptly.

## 11. Performance & Caching

- Use efficient data fetching patterns (e.g., pagination, query caching).
- Avoid redundant requests by caching repeated queries.
- Use indicators (loading spinners, skeletons) for long-running calls.
