# Test Runner Information

## How to Run Tests

Since I cannot execute npm commands directly in this environment, please run the tests manually using:

```bash
# Run all tests in watch mode
npm run test

# Run tests once (CI mode)
npm run test:run

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## Expected Test Results

If all tests pass, you should see:

```
✓ src/tests/green-path/supabase-client.test.ts (5 tests)
  ✓ Green Path - Supabase Client
    ✓ should be initialized
    ✓ should have auth methods
    ✓ should have database methods
    ✓ should have storage methods
    ✓ should have channel method for realtime

✓ src/tests/green-path/auth.test.ts (13 tests)
  ✓ Green Path - Authentication Service
    ✓ login (2 tests)
    ✓ register (5 tests)
    ✓ registerAdult (1 test)
    ✓ signOut (2 tests)
    ✓ resetPassword (2 tests)

✓ src/tests/green-path/database.test.ts (15 tests)
  ✓ Green Path - Database Operations
    ✓ User Profiles (3 tests)
    ✓ Family Units (3 tests)
    ✓ Upsert Operations (2 tests)
    ✓ Query Filtering (2 tests)
    ✓ Error Handling (2 tests)

Test Files  3 passed (3)
Tests  33 passed (33)
```

## Known Issues to Check

1. **Environment Variables**: Make sure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your `.env` file or the tests will use placeholder values.

2. **TypeScript Types**: If you see type errors, make sure `@types/node` is installed as a dev dependency.

3. **Mock Issues**: The tests use `vi.mock()` to mock the Supabase client. If mocks aren't working, check that:
   - The import paths match exactly
   - Vitest is configured with `globals: true`

## Troubleshooting

### If tests fail to import modules:
```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install
```

### If TypeScript errors occur:
```bash
# Install missing type definitions
npm install -D @types/node
```

### If coverage provider fails:
```bash
# Install coverage provider
npm install -D @vitest/coverage-v8
```

## Test File Locations

- **Config**: `/vitest.config.ts`
- **Setup**: `/src/tests/setup.ts`
- **Tests**: `/src/tests/green-path/*.test.ts`
