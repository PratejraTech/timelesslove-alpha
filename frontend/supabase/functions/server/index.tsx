import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { HTTPException } from "npm:hono/http-exception";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Global Error Handler
app.onError((err, c) => {
  console.error('Server Error:', err);

  if (err instanceof HTTPException) {
    return c.json({
      error: err.message,
      detail: err.message, // For frontend compatibility
      status: err.status
    }, err.status);
  }

  return c.json({
    error: 'Internal Server Error',
    detail: 'An unexpected error occurred on the server.',
    status: 500
  }, 500);
});

// Not Found Handler
app.notFound((c) => {
  return c.json({
    error: 'Not Found',
    detail: `Route not found: ${c.req.path}`,
    status: 404
  }, 404);
});

// Health check endpoint
app.get("/make-server-6d1a5f12/health", (c) => {
  return c.json({ status: "ok" });
});

Deno.serve(app.fetch);