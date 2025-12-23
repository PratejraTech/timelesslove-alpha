# Timeless Love - Data Model Documentation

## Overview

This document provides a comprehensive overview of the database schema, relationships, and data flow for the Timeless Love platform.

## Entity Relationship Diagram

```
┌─────────────────┐
│  auth.users     │ (Supabase managed)
│  - id (PK)      │
│  - email        │
│  - created_at   │
└────────┬────────┘
         │ 1
         │
         │ 1
┌────────▼────────┐         ┌─────────────────┐
│ user_profiles   │    1    │  family_units   │
│  - id (PK, FK)  ├────────►│  - id (PK)      │
│  - family_unit  │    n    │  - name         │
│  - role         │         │  - created_by   │
│  - display_name │         │  - created_at   │
│  - avatar_url   │         │  - updated_at   │
│  - preferences  │         └────────┬────────┘
│  - is_creator   │                  │
│  - created_at   │                  │ 1
│  - updated_at   │                  │
└────────┬────────┘                  │
         │ 1                         │
         │                           │ n
         │                  ┌────────▼────────┐
         │                  │    invites      │
         │                  │  - id (PK)      │
         └──────────────────┤  - family_unit  │
                       1    │  - invited_by   │
                            │  - email        │
                            │  - role         │
                            │  - token        │
                            │  - status       │
                            │  - expires_at   │
                            │  - accepted_at  │
                            │  - created_at   │
                            │  - updated_at   │
                            └─────────────────┘

         ┌────────────────┐
         │ user_sessions  │
         │  - id (PK)     │
         │  - user_id (FK)│
         │  - login_at    │
         │  - logout_at   │
         │  - ip_address  │
         │  - user_agent  │
         │  - metadata    │
         └────────────────┘
```

## Tables

### 1. family_units

**Purpose**: Represents a family group/unit that contains multiple users across generations.

**Columns**:
- `id` (UUID, PK): Unique identifier
- `name` (VARCHAR, nullable): Optional family name
- `created_by` (UUID, FK → auth.users): User who created the family unit
- `created_at` (TIMESTAMPTZ): Creation timestamp
- `updated_at` (TIMESTAMPTZ): Last update timestamp

**Relationships**:
- One-to-Many with `user_profiles`
- One-to-Many with `invites`

**Access Control**:
- SELECT: Users can view their own family unit
- INSERT: Any authenticated user can create (first user creates family)
- UPDATE: Adults in the family can update

**Indexes**:
- Primary key on `id`

---

### 2. user_profiles

**Purpose**: Extended user information beyond Supabase Auth, linked to a family unit.

**Columns**:
- `id` (UUID, PK, FK → auth.users): User identifier (same as auth.users)
- `family_unit_id` (UUID, FK → family_units): Associated family unit
- `role` (ENUM): User's role in the family
  - `adult`: Full permissions, can manage family
  - `teen`: Teenager with appropriate restrictions
  - `child`: Child with parental controls
  - `grandparent`: Senior family member
  - `pet`: Pet profile (for fun!)
- `display_name` (VARCHAR): User's display name
- `avatar_url` (TEXT, nullable): Profile picture URL (Supabase Storage)
- `preferences` (JSONB): User preferences and settings
- `is_family_creator` (BOOLEAN): Flag for the user who created the family
- `created_at` (TIMESTAMPTZ): Creation timestamp
- `updated_at` (TIMESTAMPTZ): Last update timestamp

**Preferences Structure** (JSONB):
```json
{
  "theme": "light" | "dark" | "auto",
  "notifications": {
    "email": boolean,
    "push": boolean,
    "digest": "daily" | "weekly" | "never"
  },
  "privacy": {
    "showAge": boolean,
    "showLocation": boolean,
    "profileVisibility": "family" | "extended" | "private"
  },
  "language": "en" | "es" | "fr" | ...,
  "accessibility": {
    "fontSize": "small" | "medium" | "large",
    "highContrast": boolean,
    "reduceMotion": boolean
  }
}
```

**Relationships**:
- Many-to-One with `family_units`
- One-to-One with `auth.users`
- One-to-Many with `invites` (as inviter)

**Access Control**:
- SELECT: Users can view profiles in their family unit
- INSERT: Users can create their own profile
- UPDATE: Users can update only their own profile

**Indexes**:
- Primary key on `id`
- Index on `family_unit_id`
- Index on `role`

**Constraints**:
- `preferences` must be valid JSON object
- `role` must be valid enum value

---

### 3. invites

**Purpose**: Email-based invitation system for adding family members.

**Columns**:
- `id` (UUID, PK): Unique identifier
- `family_unit_id` (UUID, FK → family_units): Target family unit
- `invited_by` (UUID, FK → auth.users): User who sent the invite
- `email` (VARCHAR): Invitee's email address
- `role` (ENUM): Proposed role for the invitee
- `token` (VARCHAR, UNIQUE): Secure invitation token
- `status` (ENUM): Current status
  - `pending`: Awaiting acceptance
  - `accepted`: Invite was accepted
  - `expired`: Invite expired
  - `revoked`: Invite was cancelled
- `expires_at` (TIMESTAMPTZ): Expiration timestamp (typically 7 days)
- `accepted_at` (TIMESTAMPTZ, nullable): When invite was accepted
- `created_at` (TIMESTAMPTZ): Creation timestamp
- `updated_at` (TIMESTAMPTZ): Last update timestamp

**Relationships**:
- Many-to-One with `family_units`
- Many-to-One with `user_profiles` (inviter)

**Access Control**:
- SELECT: Users can view invites for their family OR invites sent to their email
- INSERT: Adults in a family can create invites
- UPDATE: Adults in a family can update invites (e.g., revoke)

**Indexes**:
- Primary key on `id`
- Unique index on `token`
- Index on `family_unit_id`
- Index on `email`
- Index on `status`

**Constraints**:
- `email` must be valid email format (regex check)
- `token` must be unique
- `expires_at` must be in the future on creation

**Security**:
- Tokens are cryptographically secure (32 bytes, base64)
- Tokens are single-use (status changes to 'accepted' on use)
- Expired invites cannot be accepted

---

### 4. user_sessions

**Purpose**: Audit trail of user login/logout activities (optional tracking).

**Columns**:
- `id` (UUID, PK): Unique identifier
- `user_id` (UUID, FK → auth.users): Associated user
- `login_at` (TIMESTAMPTZ): Login timestamp
- `logout_at` (TIMESTAMPTZ, nullable): Logout timestamp
- `ip_address` (INET, nullable): User's IP address
- `user_agent` (TEXT, nullable): Browser user agent string
- `metadata` (JSONB): Additional session data

**Metadata Structure** (JSONB):
```json
{
  "device": "mobile" | "tablet" | "desktop",
  "os": "iOS" | "Android" | "Windows" | "macOS" | "Linux",
  "browser": "Chrome" | "Firefox" | "Safari" | "Edge",
  "location": {
    "country": "US",
    "city": "San Francisco"
  }
}
```

**Relationships**:
- Many-to-One with `auth.users`

**Access Control**:
- SELECT: Users can view their own sessions
- INSERT: Users can create their own sessions
- UPDATE: System updates logout time

**Indexes**:
- Primary key on `id`
- Index on `user_id`

---

## Enums

### user_role
```sql
CREATE TYPE user_role AS ENUM (
  'adult',
  'teen', 
  'child',
  'grandparent',
  'pet'
);
```

**Usage**: Defines user roles within a family unit.

**Permissions by Role**:
- **Adult**: Full permissions, can manage family, send invites
- **Teen**: Can create memories, limited management permissions
- **Child**: Can view and create with parental oversight
- **Grandparent**: Similar to adult, UI optimized for seniors
- **Pet**: Fun profile type, read-only or limited permissions

### invite_status
```sql
CREATE TYPE invite_status AS ENUM (
  'pending',
  'accepted',
  'expired',
  'revoked'
);
```

**Usage**: Tracks the state of an invitation.

---

## Row Level Security (RLS) Policies

### family_units

**Policy**: `Users can view their own family unit`
```sql
CREATE POLICY "Users can view their own family unit"
  ON family_units FOR SELECT
  USING (
    id IN (
      SELECT family_unit_id 
      FROM user_profiles 
      WHERE id = auth.uid()
    )
  );
```

**Policy**: `First user can create family unit`
```sql
CREATE POLICY "First user can create family unit"
  ON family_units FOR INSERT
  WITH CHECK (created_by = auth.uid());
```

**Policy**: `Adults can update their family unit`
```sql
CREATE POLICY "Adults can update their family unit"
  ON family_units FOR UPDATE
  USING (
    id IN (
      SELECT family_unit_id 
      FROM user_profiles 
      WHERE id = auth.uid() 
      AND role = 'adult'
    )
  );
```

### user_profiles

**Policy**: `Users can view profiles in their family`
```sql
CREATE POLICY "Users can view profiles in their family"
  ON user_profiles FOR SELECT
  USING (
    family_unit_id IN (
      SELECT family_unit_id 
      FROM user_profiles 
      WHERE id = auth.uid()
    )
  );
```

**Policy**: `Users can create their own profile`
```sql
CREATE POLICY "Users can create their own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (id = auth.uid());
```

**Policy**: `Users can update their own profile`
```sql
CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  USING (id = auth.uid());
```

### invites

**Policy**: `Users can view invites for their family`
```sql
CREATE POLICY "Users can view invites for their family"
  ON invites FOR SELECT
  USING (
    family_unit_id IN (
      SELECT family_unit_id 
      FROM user_profiles 
      WHERE id = auth.uid()
    )
    OR email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );
```

**Policy**: `Adults can create invites for their family`
```sql
CREATE POLICY "Adults can create invites for their family"
  ON invites FOR INSERT
  WITH CHECK (
    family_unit_id IN (
      SELECT family_unit_id 
      FROM user_profiles 
      WHERE id = auth.uid() 
      AND role = 'adult'
    )
  );
```

---

## Functions

### generate_invite_token()
```sql
CREATE OR REPLACE FUNCTION generate_invite_token()
RETURNS VARCHAR(255) AS $$
DECLARE
  token VARCHAR(255);
BEGIN
  token := encode(gen_random_bytes(32), 'base64');
  token := replace(token, '/', '_');
  token := replace(token, '+', '-');
  token := replace(token, '=', '');
  RETURN token;
END;
$$ LANGUAGE plpgsql;
```

**Purpose**: Generates a URL-safe, cryptographically secure invite token.

**Usage**:
```sql
INSERT INTO invites (token, ...) 
VALUES (generate_invite_token(), ...);
```

### is_invite_valid(token)
```sql
CREATE OR REPLACE FUNCTION is_invite_valid(invite_token VARCHAR(255))
RETURNS BOOLEAN AS $$
-- Returns TRUE if invite exists, is pending, and not expired
-- Automatically marks expired invites as 'expired'
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

**Purpose**: Validates an invite token before acceptance.

**Usage**:
```sql
SELECT is_invite_valid('abc123token');
```

### update_updated_at_column()
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

**Purpose**: Automatically updates `updated_at` timestamp on row updates.

**Applied to**: All tables with `updated_at` column via triggers.

---

## Data Flow Diagrams

### Signup Flow

```
User Submits Form
       │
       ▼
Create Auth User (Supabase)
       │
       ▼
Create Family Unit? ◄──── Yes (First User)
       │                         │
       │                         ▼
       │                Create family_units row
       │                         │
       │◄────────────────────────┘
       │
       ▼
Create user_profiles row
       │
       ▼
Return Success + Auto-Login
```

### Invite Flow

```
Adult Creates Invite
       │
       ▼
Generate Secure Token
       │
       ▼
Create invites row
       │
       ▼
Send Email with Link ───► Recipient Clicks Link
                                    │
                                    ▼
                          Validate Token
                                    │
                          ┌─────────┴─────────┐
                    Valid │                   │ Invalid/Expired
                          ▼                   ▼
                  Show Signup Form      Show Error
                          │
                          ▼
                  Create Auth User
                          │
                          ▼
             Create user_profiles (with family_unit_id)
                          │
                          ▼
              Update invite status = 'accepted'
                          │
                          ▼
                  Redirect to Dashboard
```

### Session Management

```
User Logs In
       │
       ▼
Authenticate (Supabase)
       │
       ▼
Create user_sessions row
       │
       ▼
Start Session
       │
       ▼
... User Activity ...
       │
       ▼
User Logs Out
       │
       ▼
Update user_sessions.logout_at
       │
       ▼
End Session
```

---

## Performance Considerations

### Indexes
All foreign keys and frequently queried columns are indexed:
- `user_profiles.family_unit_id`
- `user_profiles.role`
- `invites.family_unit_id`
- `invites.email`
- `invites.token`
- `invites.status`
- `user_sessions.user_id`

### JSONB Columns
- `preferences` uses JSONB for flexible schema
- Can be queried with `->` and `->>` operators
- Consider GIN indexes if querying deeply nested values

### Query Optimization
- RLS policies use efficient subqueries
- Avoid N+1 queries by using joins
- Use `select('*')` sparingly, specify needed columns

---

## Migration Strategy

### Adding New Columns
```sql
-- Example: Adding phone number to user_profiles
ALTER TABLE user_profiles 
ADD COLUMN phone_number VARCHAR(20);
```

### Adding New Tables
```sql
-- Example: Adding a memories table
CREATE TABLE memories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  family_unit_id UUID REFERENCES family_units(id),
  title VARCHAR(255),
  content TEXT,
  media_urls TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;

-- Add policies
CREATE POLICY "Users can view family memories"
  ON memories FOR SELECT
  USING (
    family_unit_id IN (
      SELECT family_unit_id 
      FROM user_profiles 
      WHERE id = auth.uid()
    )
  );
```

---

## Best Practices

1. **Always use RLS** - Never disable Row Level Security
2. **Validate input** - Client and server-side validation
3. **Use transactions** - For multi-table operations
4. **Index strategically** - Based on actual query patterns
5. **Monitor performance** - Use Supabase dashboard analytics
6. **Audit changes** - Use `updated_at` triggers
7. **Version preferences** - Handle schema changes gracefully in JSONB
8. **Expire sessions** - Clean up old session records periodically

---

## Future Enhancements

- **Memories table** - Store photos, stories, timeline events
- **Comments/Reactions** - Social interaction on memories
- **Albums** - Organize memories into collections
- **Notifications** - Real-time family activity updates
- **Privacy settings** - Granular control over visibility
- **Tags/Categories** - Organize and search content
- **Activity feed** - Recent family activities
- **Calendar events** - Family gatherings, birthdays

---

For implementation details, see:
- `supabase_schema.sql` - Full schema definition
- `src/lib/supabase.ts` - TypeScript types
- `src/contexts/AuthContext.tsx` - Data access patterns
