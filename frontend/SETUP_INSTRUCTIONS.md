# Timeless Love - Setup Instructions

A multi-generational family social platform built with React, TypeScript, Tailwind CSS, and Supabase.

## 🚀 Quick Start

### 1. Install Dependencies

Already done! The project has all necessary dependencies installed.

### 2. Set Up Supabase

1. **Create a Supabase Project**
   - Go to [https://app.supabase.com](https://app.supabase.com)
   - Click "New Project"
   - Fill in your project details
   - Wait for the project to be created (takes ~2 minutes)

2. **Get Your Credentials**
   - Go to Project Settings > API
   - Copy your **Project URL** and **anon/public key**

3. **Create Environment Variables**
   ```bash
   cp .env.example .env
   ```
   - Open `.env` and replace with your actual Supabase credentials:
     ```
     VITE_SUPABASE_URL=https://your-project-id.supabase.co
     VITE_SUPABASE_ANON_KEY=your-actual-anon-key
     ```

4. **Run the Database Schema**
   - In your Supabase project dashboard, go to the SQL Editor
   - You must run the migration files in the following order:
     1. `supabase_schema.sql` (Core tables: users, families, invites)
     2. `supabase_memories.sql` (Memories content table)
     3. `supabase_feed.sql` (Social features: comments, reactions)
     4. `supabase_analytics.sql` (Analytics and AI data gathering)
   - Copy the content of each file and run it in the SQL Editor

   This will create:
   - All necessary tables (family_units, user_profiles, invites, user_sessions)
   - Enum types for roles and statuses
   - Row Level Security (RLS) policies
   - Indexes for performance
   - Helper functions

### 3. Update Supabase Configuration

Open `/src/lib/supabase.ts` and verify the environment variables are correctly referenced.

### 4. Run the Application

The application should now be running! You can:

1. **Create a New Account**
   - Click "Create one" on the login page
   - Fill in your details (name, email, password, role)
   - The first user automatically creates a FamilyUnit
   - You'll be logged in automatically

2. **Sign In**
   - Use your email and password
   - Toggle "Remember me" if desired

3. **Reset Password**
   - Click "Forgot password?" on the login page
   - Enter your email
   - Check your inbox for the reset link

## 📁 Project Structure

```
timeless-love/
├── src/
│   ├── app/
│   │   └── App.tsx              # Main application component
│   ├── components/
│   │   └── auth/
│   │       ├── SignupForm.tsx   # Registration form
│   │       ├── LoginForm.tsx    # Login form
│   │       └── PasswordResetForm.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx      # Authentication state management
│   ├── lib/
│   │   └── supabase.ts          # Supabase client & types
│   └── styles/
│       └── ...                  # Tailwind & theme styles
├── supabase_schema.sql          # Database schema
├── .env.example                 # Environment variables template
└── SETUP_INSTRUCTIONS.md        # This file
```

## 🗄️ Database Schema

### Tables

1. **family_units** - Family unit records
   - `id` (UUID, PK)
   - `name` (VARCHAR)
   - `created_by` (UUID, FK → auth.users)
   - Timestamps

2. **user_profiles** - Extended user information
   - `id` (UUID, PK, FK → auth.users)
   - `family_unit_id` (UUID, FK → family_units)
   - `role` (ENUM: adult, teen, child, grandparent, pet)
   - `display_name` (VARCHAR)
   - `avatar_url` (TEXT)
   - `preferences` (JSONB)
   - `is_family_creator` (BOOLEAN)
   - Timestamps

3. **invites** - Family invitations
   - `id` (UUID, PK)
   - `family_unit_id` (UUID, FK → family_units)
   - `invited_by` (UUID, FK → auth.users)
   - `email` (VARCHAR)
   - `role` (ENUM)
   - `token` (VARCHAR, unique)
   - `status` (ENUM: pending, accepted, expired, revoked)
   - `expires_at` (TIMESTAMPTZ)
   - Timestamps

4. **user_sessions** - Session audit trail
   - `id` (UUID, PK)
   - `user_id` (UUID, FK → auth.users)
   - `login_at`, `logout_at` (TIMESTAMPTZ)
   - `ip_address` (INET)
   - `user_agent` (TEXT)
   - `metadata` (JSONB)

### Security

- **Row Level Security (RLS)** enabled on all tables
- Users can only view/edit data in their family unit
- Adults have elevated permissions for invites and family management
- All policies leverage Supabase's built-in `auth.uid()` function

## 🎨 UI Design System

Following the Guidelines.md specifications:

### Glassmorphism
- **Background**: `bg-white/20 backdrop-blur-lg`
- **Borders**: `border border-white/25`
- **Shadows**: `shadow-sm`

### Colors
- **Primary**: Indigo (600-700)
- **Gradients**: `from-indigo-50 via-purple-50 to-pink-50`
- **Text**: Gray scale for hierarchy

### Animations (Motion)
- Hover: `scale: 1.02-1.05`
- Tap: `scale: 0.95-0.98`
- Spring physics for natural movement
- Page transitions with `AnimatePresence`

### Typography
- Headers: Default theme sizing
- Body: Default theme sizing
- Role badges with color coding

## 🔐 Security Best Practices

1. **Environment Variables**
   - Never commit `.env` to version control
   - Use `.env.example` as a template
   - Keep API keys secret

2. **Password Requirements**
   - Minimum 8 characters enforced
   - Client-side validation with react-hook-form
   - Supabase handles hashing and storage

3. **Row Level Security**
   - All database access controlled by RLS policies
   - Users can only access their family's data
   - Automatic enforcement at the database level

4. **Session Management**
   - Supabase handles JWT tokens
   - Automatic refresh token rotation
   - Session audit logging

## 🧪 Testing the Application

### Test Signup Flow
1. Navigate to the app
2. Click "Create one" to sign up
3. Fill in:
   - Name: "John Doe"
   - Email: "john@example.com"
   - Role: "Adult"
   - Password: "password123" (or stronger!)
4. Click "Create Account"
5. You should be automatically logged in and see the dashboard

### Test Login Flow
1. Sign out from the dashboard
2. Enter your email and password
3. Click "Sign In"
4. You should see your dashboard with profile info

### Test Password Reset
1. On login page, click "Forgot password?"
2. Enter your email
3. Check your email inbox for reset link
4. Follow the link to reset your password

## 📝 Next Steps

After setting up the basic auth system, you can:

1. **Add Invite System**
   - Create invite generation UI
   - Email invite links with tokens
   - Accept invite flow for joining family units

2. **Build Main Features**
   - Memory upload and sharing
   - Photo galleries with albums
   - Family timeline
   - Collaborative stories

3. **Enhance Profiles**
   - Avatar upload with Supabase Storage
   - Rich preferences (themes, notifications)
   - Role-specific permissions

4. **Add Real-time Features**
   - Live presence indicators
   - Real-time comments
   - Activity feed

## 🐛 Troubleshooting

### "Invalid API key" error
- Double-check your `.env` file
- Ensure you copied the **anon/public** key, not the service key
- Restart the dev server after changing `.env`

### "Table does not exist" error
- Make sure you ran the `supabase_schema.sql` in the SQL Editor
- Check that all tables were created successfully
- Verify RLS policies are enabled

### "Access denied" errors
- Check your RLS policies in Supabase dashboard
- Ensure the user is authenticated (`auth.uid()` returns a value)
- Verify the user has a profile record in `user_profiles`

### Styling issues
- Clear browser cache
- Check that Tailwind is processing classes correctly
- Verify `backdrop-blur` is supported in your browser

## 📚 Resources

- [Supabase Documentation](https://supabase.com/docs)
- [React Hook Form Docs](https://react-hook-form.com/)
- [Motion Documentation](https://motion.dev/)
- [Tailwind CSS v4 Docs](https://tailwindcss.com/docs)

## ⚠️ Important Notes

- **PII Warning**: This is a prototype platform. Do not use for storing sensitive personally identifiable information (PII) without implementing additional security measures and compliance requirements (GDPR, CCPA, etc.)
- **Production Ready**: Before deploying to production, implement:
  - Email verification
  - Rate limiting
  - Advanced error handling
  - Monitoring and logging
  - Backup strategies
  - SSL/TLS certificates

---

**Happy coding! 🎉**
