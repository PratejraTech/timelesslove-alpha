---
description: Use Bun instead of Node.js, npm, pnpm, or vite.
globs: "*.ts, *.tsx, *.html, *.css, *.js, *.jsx, package.json"
alwaysApply: false
---

Default to using Bun instead of Node.js.

- Use `bun <file>` instead of `node <file>` or `ts-node <file>`
- Use `bun test` instead of `jest` or `vitest`
- Use `bun build <file.html|file.ts|file.css>` instead of `webpack` or `esbuild`
- Use `bun install` instead of `npm install` or `yarn install` or `pnpm install`
- Use `bun run <script>` instead of `npm run <script>` or `yarn run <script>` or `pnpm run <script>`
- Bun automatically loads .env, so don't use dotenv.

## APIs

- `Bun.serve()` supports WebSockets, HTTPS, and routes. Don't use `express`.
- `bun:sqlite` for SQLite. Don't use `better-sqlite3`.
- `Bun.redis` for Redis. Don't use `ioredis`.
- `Bun.sql` for Postgres. Don't use `pg` or `postgres.js`.
- `WebSocket` is built-in. Don't use `ws`.
- Prefer `Bun.file` over `node:fs`'s readFile/writeFile
- Bun.$`ls` instead of execa.

## Testing

Use `bun test` to run tests.

```ts#index.test.ts
import { test, expect } from "bun:test";

test("hello world", () => {
  expect(1).toBe(1);
});
```

## Frontend

Use HTML imports with `Bun.serve()`. Don't use `vite`. HTML imports fully support React, CSS, Tailwind.

Server:

```ts#index.ts
import index from "./index.html"

Bun.serve({
  routes: {
    "/": index,
    "/api/users/:id": {
      GET: (req) => {
        return new Response(JSON.stringify({ id: req.params.id }));
      },
    },
  },
  // optional websocket support
  websocket: {
    open: (ws) => {
      ws.send("Hello, world!");
    },
    message: (ws, message) => {
      ws.send(message);
    },
    close: (ws) => {
      // handle close
    }
  },
  development: {
    hmr: true,
    console: true,
  }
})
```

HTML files can import .tsx, .jsx or .js files directly and Bun's bundler will transpile & bundle automatically. `<link>` tags can point to stylesheets and Bun's CSS bundler will bundle.

```html#index.html
<html>
  <body>
    <h1>Hello, world!</h1>
    <script type="module" src="./frontend.tsx"></script>
  </body>
</html>
```

With the following `frontend.tsx`:

```tsx#frontend.tsx
import React from "react";

// import .css files directly and it works
import './index.css';

import { createRoot } from "react-dom/client";

const root = createRoot(document.body);

export default function Frontend() {
  return <h1>Hello, world!</h1>;
}

root.render(<Frontend />);
```

Then, run index.ts

```sh
bun --hot ./index.ts
```

For more information, read the Bun API docs in `node_modules/bun-types/docs/**.md`.

## Backend API Integration

### ***NEW BEHAVIOUR*** - Adapter Layer Endpoints

**All API calls should now use the adapter layer endpoints at `/adaptor/v1/*` instead of direct backend endpoints at `/api/v1/*`.**

The adapter layer provides:
- Request/response transformation and validation
- Consistent error format across all endpoints
- Automatic data normalization
- Input/output sanitization
- Structured logging

**API Client Configuration:**

Update `src/lib/api-client.ts` to use adapter endpoints:

```typescript
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/adaptor/${API_VERSION}`,  // Changed from /api/ to /adaptor/
  headers: {
    'Content-Type': 'application/json',
  },
});
```

**Endpoint Mapping:**

| Old Endpoint | New Adapter Endpoint |
|--------------|---------------------|
| `/api/v1/auth/*` | `/adaptor/v1/auth/*` |
| `/api/v1/memories/*` | `/adaptor/v1/memories/*` |
| `/api/v1/feed/*` | `/adaptor/v1/feed/*` |
| `/api/v1/storage/*` | `/adaptor/v1/storage/*` |
| `/api/v1/invites/*` | `/adaptor/v1/invites/*` |

**Benefits:**
- Consistent error responses with standardized format
- Automatic request validation before sending
- Response data normalization
- Better error messages for frontend consumption
- All operations logged with request IDs for debugging

**Note:** The original backend endpoints (`/api/v1/*`) remain available but should not be used directly by the frontend. The adapter layer maintains backward compatibility while providing enhanced features.

**Environment Variables:**
- `VITE_API_BASE_URL` - Backend API base URL (defaults to `https://api.timelesslove.com`)
- `VITE_API_VERSION` - API version (defaults to `v1`)

The adapter automatically handles token passthrough, so authentication works the same way - Supabase tokens are passed through to the backend via the adapter.
