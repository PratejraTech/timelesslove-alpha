# Timeless Love - API Tests

## Test Structure

This directory contains comprehensive tests for the **Green Path** (Direct Supabase operations) of the Timeless Love application.

## Test Suites

### 1. Authentication Tests (`green-path/auth.test.ts`)

Tests for all authentication operations using Supabase Auth:

- **Login**
  - ✅ Successful login with valid credentials
  - ✅ Error handling for invalid credentials

- **Registration**
  - ✅ Successful user registration (adult role)
  - ✅ Family creation during registration
  - ✅ Profile creation and linking
  - ✅ Error handling for existing users
  - ✅ Profile creation failure handling

- **Register Adult**
  - ✅ Register user with adult role by default

- **Sign Out**
  - ✅ Successful sign out
  - ✅ Error handling for sign out failures

- **Password Reset**
  - ✅ Send password reset email
  - ✅ Error handling for invalid email

### 2. Supabase Client Tests (`green-path/supabase-client.test.ts`)

Tests for Supabase client initialization and methods:

- ✅ Client is properly initialized
- ✅ Auth methods are available
- ✅ Database methods are available
- ✅ Storage methods are available
- ✅ Realtime methods are available

### 3. Database Operations Tests (`green-path/database.test.ts`)

Tests for direct database operations via Supabase SDK:

- **User Profiles**
  - ✅ Fetch user profile by ID
  - ✅ Update user profile
  - ✅ Handle profile not found error

- **Family Units**
  - ✅ Create new family unit
  - ✅ Fetch family members
  - ✅ Handle empty family

- **Upsert Operations**
  - ✅ Insert new profile via upsert
  - ✅ Update existing profile via upsert

- **Query Filtering**
  - ✅ Filter users by role
  - ✅ Use multiple filters

- **Error Handling**
  - ✅ Database constraint violations
  - ✅ Permission errors

## Running Tests

### Run all tests
```bash
npm run test
```

### Run tests in watch mode
```bash
npm run test
```

### Run tests with UI
```bash
npm run test:ui
```

### Run tests once (CI mode)
```bash
npm run test:run
```

### Run tests with coverage
```bash
npm run test:coverage
```

## Test Coverage

The Green Path tests cover:
- ✅ All authentication flows
- ✅ User profile CRUD operations
- ✅ Family unit operations
- ✅ Error handling scenarios
- ✅ Edge cases (empty data, duplicates, etc.)

## Next Steps

Future test suites to be added:
- [ ] Storage operations (file upload/download)
- [ ] Realtime subscriptions
- [ ] React context and hooks tests
- [ ] Component integration tests
- [ ] Orange Path (Backend API) tests
