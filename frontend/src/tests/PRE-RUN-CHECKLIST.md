# Pre-Run Test Checklist

Before running the tests, verify these items:

## ✅ Installation Check

1. **Dependencies Installed**
   ```bash
   # Check if node_modules exists
   ls node_modules/vitest
   ls node_modules/@testing-library
   ```

2. **Required Packages Present**
   - ✅ vitest
   - ✅ @vitest/ui
   - ✅ @testing-library/react
   - ✅ @testing-library/jest-dom
   - ✅ jsdom

## ✅ Configuration Check

1. **vitest.config.ts exists**: `/vitest.config.ts`
2. **Test setup exists**: `/src/tests/setup.ts`
3. **Test scripts in package.json**:
   - `test`
   - `test:ui`
   - `test:run`
   - `test:coverage`

## ✅ Environment Setup

1. **Environment Variables** (in `.env` or `.env.local`)
   ```env
   VITE_SUPABASE_URL=https://test.supabase.co
   VITE_SUPABASE_ANON_KEY=test-anon-key
   ```
   *Note: Tests use mock values from setup.ts if not provided*

## ✅ Test Files Present

- `/src/tests/setup.ts` - Global test setup
- `/src/tests/green-path/auth.test.ts` - Authentication tests (13 tests)
- `/src/tests/green-path/database.test.ts` - Database tests (15 tests)
- `/src/tests/green-path/supabase-client.test.ts` - Client tests (5 tests)

**Total: 33 tests**

## ✅ Source Files Required

Tests expect these source files to exist:
- `/src/lib/supabase.ts` - Supabase client
- `/src/services/auth.ts` - Auth service

## 🚀 Run Tests

After verifying the checklist:

```bash
# Quick run (recommended first)
npm run test:run

# Watch mode (for development)
npm run test

# With UI (visual interface)
npm run test:ui
```

## 📊 Expected Output

```
 ✓ src/tests/green-path/supabase-client.test.ts (5)
 ✓ src/tests/green-path/auth.test.ts (13)
 ✓ src/tests/green-path/database.test.ts (15)

 Test Files  3 passed (3)
      Tests  33 passed (33)
   Start at  XX:XX:XX
   Duration  XXXms
```

## ❌ Common Issues

### Issue: "Cannot find module"
**Solution**: Run `npm install`

### Issue: "vi is not defined"
**Solution**: Check vitest.config.ts has `globals: true`

### Issue: "jsdom not found"
**Solution**: Run `npm install jsdom`

### Issue: Mock not working
**Solution**: Ensure mock is defined before imports, using `vi.mock()` at top of test file

## 📝 Test Status

Run this checklist and update with actual results:

- [ ] Dependencies installed successfully
- [ ] Config files in place
- [ ] Test files created
- [ ] Tests execute without errors
- [ ] All 33 tests pass
- [ ] No TypeScript errors
- [ ] No runtime errors

## 🎯 Next Steps After Tests Pass

1. Add more test coverage for:
   - Storage operations
   - Realtime subscriptions
   - React components
   - Integration tests
   - Orange Path (Backend API) tests

2. Set up CI/CD pipeline with test automation

3. Add test coverage reporting to monitor coverage over time
