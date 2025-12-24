import { expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Bun's native test runner doesn't ship vi.mocked, so we shim it for compatibility.
const viAny = vi as typeof vi & { mocked?: <T>(fn: T) => T };
if (!viAny.mocked) {
  viAny.mocked = <T>(fn: T) => fn;
}

// Mock environment variables
process.env.VITE_SUPABASE_URL = 'https://test.supabase.co';
process.env.VITE_SUPABASE_ANON_KEY = 'test-anon-key';

// Mock WebSocket
global.WebSocket = vi.fn() as any;
