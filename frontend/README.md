# 🏡 Timeless Love - Multi-Generational Family Platform

A beautiful, secure, and intuitive family social platform built with modern web technologies. Connect multiple generations, preserve memories, and strengthen family bonds.

![Built with React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-06B6D4?style=flat-square&logo=tailwindcss)
![Supabase](https://img.shields.io/badge/Supabase-2.x-3ECF8E?style=flat-square&logo=supabase)

## ✨ Features

### 🔐 Authentication & Authorization
- **Secure Signup** - Email/password authentication with validation
- **Login System** - Persistent sessions with remember me functionality
- **Password Reset** - Email-based password recovery
- **Role-Based Access** - Multi-role support (Adult, Teen, Grandparent, Child, Pet)
- **Session Tracking** - Audit trail of user sessions

### 👨‍👩‍👧‍👦 Family Management
- **Family Units** - Create and manage multi-generational family groups
- **First User Creates** - Automatic family unit creation for the first signup
- **Invite System** - Token-based email invitations (foundation ready)
- **Role Hierarchy** - Adults can manage family, teens and grandparents have appropriate permissions

### 🎨 Beautiful UI/UX
- **Glassmorphism Design** - Modern frosted glass aesthetic
- **Smooth Animations** - Motion-powered interactions with spring physics
- **Responsive Layout** - Works seamlessly on desktop, tablet, and mobile
- **Accessible** - WCAG compliant forms and navigation
- **Dark/Light Ready** - Theme system foundation (extendable)

### 🛡️ Security & Privacy
- **Row Level Security** - Database-level access control with Supabase RLS
- **Data Isolation** - Family units completely isolated from each other
- **Secure Password Storage** - Industry-standard hashing via Supabase Auth
- **CSRF Protection** - Built-in token validation
- **Input Validation** - Client and server-side validation

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ or Bun
- A Supabase account (free tier works great!)

### Installation

1. **Clone and Install**
   ```bash
   # Dependencies are already installed
   # If you need to reinstall: pnpm install
   ```

2. **Configure Supabase**
   
   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```
   
   Add your Supabase credentials to `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

3. **Setup Database**
   
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Copy contents of `supabase_schema.sql`
   - Paste and run in SQL Editor

4. **Start Development Server**
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

5. **Open Browser**
   ```
   http://localhost:5173
   ```

## 📚 Documentation

### Project Structure

```
timeless-love/
├── src/
│   ├── app/
│   │   └── App.tsx                    # Main app with routing
│   ├── components/
│   │   └── auth/
│   │       ├── SignupForm.tsx         # User registration
│   │       ├── LoginForm.tsx          # User login
│   │       ├── PasswordResetForm.tsx  # Password recovery
│   │       └── UpdatePasswordForm.tsx # Password update
│   ├── contexts/
│   │   └── AuthContext.tsx            # Global auth state
│   ├── lib/
│   │   └── supabase.ts                # Supabase client
│   └── styles/
│       ├── fonts.css                  # Font imports
│       └── theme.css                  # Design tokens
├── supabase_schema.sql                # Database schema
├── SETUP_INSTRUCTIONS.md              # Detailed setup guide
└── README.md                          # This file
```

### Database Schema

#### Tables

**family_units**
- Represents a family group
- Links to the creator (first user)
- Timestamps for audit

**user_profiles**
- Extended user data beyond Supabase auth
- Links to family unit
- Stores role, display name, avatar, preferences
- JSONB preferences for flexible user settings

**invites**
- Email-based family invitations
- Token system for secure invite acceptance
- Expiration and status tracking
- Links to inviting user and family unit

**user_sessions**
- Optional session tracking
- Login/logout timestamps
- IP and user agent logging
- Extensible metadata field

#### Security Policies

All tables have Row Level Security (RLS) enabled:

- **Read**: Users can only read data from their family unit
- **Write**: Users can create their own profile; adults can manage family
- **Invites**: Adults can create/manage invites; recipients can view their invites
- **Isolation**: Complete data separation between family units

### Authentication Flow

#### Signup Flow
1. User fills signup form with email, password, name, role
2. `signUp()` creates Supabase auth user
3. System creates family unit (if first user) or uses invite token
4. User profile created with role and preferences
5. Auto-login and redirect to dashboard

#### Login Flow
1. User enters email and password
2. `signIn()` validates credentials via Supabase
3. Session created and tracked
4. User profile fetched from database
5. Redirect to dashboard

#### Password Reset Flow
1. User requests password reset
2. `resetPassword()` sends email with magic link
3. User clicks link (redirects to update password page)
4. `updatePassword()` sets new password
5. User can now login with new credentials

## 🎨 Design System

### Colors

```typescript
Primary: Indigo (600-700)
Gradient: from-indigo-50 via-purple-50 to-pink-50
Text: Gray scale (600, 700)
Success: Green (600)
Error: Red (600-700)
```

### Glassmorphism

```css
Background: bg-white/20 backdrop-blur-lg
Border: border border-white/25
Shadow: shadow-sm
```

### Animations

```typescript
Hover: scale(1.02 - 1.05)
Tap: scale(0.95 - 0.98)
Spring: type: 'spring', stiffness: 200
Transitions: duration 0.3s - 0.5s
```

### Typography

Uses default theme settings from `/src/styles/theme.css`:
- Clean hierarchy
- Responsive sizing
- Accessible contrast ratios

## 🔧 Technology Stack

### Frontend
- **React 18.3** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS 4.1** - Utility-first styling
- **Motion** - Animation library (Framer Motion successor)
- **React Hook Form** - Form management
- **Lucide React** - Icon library

### Backend
- **Supabase** - BaaS platform
  - PostgreSQL database
  - Authentication
  - Row Level Security
  - Real-time subscriptions (ready to use)
  - Storage (ready to use)

### Development
- **Vite** - Build tool
- **pnpm** - Package manager
- **ESLint** - Code linting

## 📋 Next Steps

### Immediate Features to Add

1. **Invite System UI**
   - Generate invite links
   - Email integration
   - Accept invite flow
   - View pending invites

2. **Profile Enhancement**
   - Avatar upload (use Supabase Storage)
   - Edit profile information
   - Customize preferences
   - Theme switcher

3. **Family Dashboard**
   - Family member list
   - Activity feed
   - Quick stats

4. **Memory Features**
   - Photo upload and galleries
   - Story creation and sharing
   - Comments and reactions
   - Timeline view

### Advanced Features

- **Real-time Updates** - Use Supabase subscriptions for live data
- **Push Notifications** - Browser push for family activities
- **Offline Support** - Progressive Web App capabilities
- **Advanced Search** - Full-text search across memories
- **Analytics Dashboard** - Family engagement metrics
- **Mobile Apps** - React Native versions

## 🔒 Security Considerations

### Current Implementation
✅ Password hashing via Supabase Auth  
✅ Row Level Security on all tables  
✅ CSRF protection with Supabase  
✅ Input validation (client + server)  
✅ SQL injection prevention (Supabase handles)  
✅ XSS protection (React handles)  

### Production Checklist
- [ ] Email verification required
- [ ] Rate limiting on auth endpoints
- [ ] MFA/2FA support
- [ ] Security headers (CSP, HSTS, etc.)
- [ ] Regular security audits
- [ ] GDPR/CCPA compliance measures
- [ ] Data backup strategy
- [ ] Incident response plan

## 🐛 Troubleshooting

### Common Issues

**Build Errors**
```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

**Supabase Connection Failed**
- Verify `.env` variables are correct
- Check Supabase project is active
- Ensure you're using the anon/public key, not service key
- Restart dev server after changing `.env`

**Database Errors**
- Confirm schema was run successfully
- Check RLS policies are enabled
- Verify user has a profile in `user_profiles`

**Styling Issues**
- Clear browser cache
- Check Tailwind is processing classes
- Verify `backdrop-blur` browser support

### Getting Help

1. Check `SETUP_INSTRUCTIONS.md` for detailed guidance
2. Review Supabase logs in dashboard
3. Check browser console for errors
4. Verify network requests in DevTools

## 📄 License

This project is a prototype for demonstration purposes. 

**⚠️ Important**: This is not production-ready for handling sensitive PII without additional security hardening, legal compliance (GDPR, CCPA), and infrastructure setup.

## 🙏 Acknowledgments

- Design inspired by Figma, Miro, and Notion
- Built following modern React best practices
- Security model based on Supabase recommendations
- UI/UX guidance from Material Design and shadcn/ui

## 🚀 Deploy

Ready to deploy? Here are some options:

### Vercel (Recommended)
```bash
# Install Vercel CLI
pnpm add -g vercel

# Deploy
vercel
```

### Netlify
```bash
# Install Netlify CLI
pnpm add -g netlify-cli

# Deploy
netlify deploy
```

### Self-Hosted
```bash
# Build for production
pnpm build

# Serve the dist folder with any static host
```

**Remember**: Add your environment variables in the hosting platform's settings!

---

Built with ❤️ for families everywhere.
