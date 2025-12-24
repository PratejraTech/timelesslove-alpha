-- =====================================================
-- TIMELESS LOVE - MULTI-GENERATIONAL FAMILY PLATFORM
-- Database Schema & Security Policies
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- ENUM TYPES
-- =====================================================

CREATE TYPE user_role AS ENUM ('adult', 'teen', 'child', 'grandparent', 'pet');
CREATE TYPE invite_status AS ENUM ('pending', 'accepted', 'expired', 'revoked');

-- =====================================================
-- TABLES
-- =====================================================

-- Family Units Table
CREATE TABLE family_units (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Profiles Table (extends Supabase auth.users)
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    family_unit_id UUID REFERENCES family_units(id) ON DELETE CASCADE,
    role user_role NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    preferences JSONB DEFAULT '{}'::jsonb,
    is_family_creator BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT valid_preferences CHECK (jsonb_typeof(preferences) = 'object')
);

-- Invites Table
CREATE TABLE invites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_unit_id UUID NOT NULL REFERENCES family_units(id) ON DELETE CASCADE,
    invited_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    status invite_status DEFAULT 'pending',
    expires_at TIMESTAMPTZ NOT NULL,
    accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Sessions audit (optional - Supabase handles this, but we can track additional data)
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    login_at TIMESTAMPTZ DEFAULT NOW(),
    logout_at TIMESTAMPTZ,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- =====================================================
-- INDEXES
-- =====================================================

CREATE INDEX idx_user_profiles_family_unit ON user_profiles(family_unit_id);
CREATE INDEX idx_user_profiles_role ON user_profiles(role);
CREATE INDEX idx_invites_family_unit ON invites(family_unit_id);
CREATE INDEX idx_invites_email ON invites(email);
CREATE INDEX idx_invites_token ON invites(token);
CREATE INDEX idx_invites_status ON invites(status);
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS
ALTER TABLE family_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

-- Family Units Policies
CREATE POLICY "Users can view their own family unit"
    ON family_units FOR SELECT
    USING (
        id IN (
            SELECT family_unit_id 
            FROM user_profiles 
            WHERE id = auth.uid()
        )
    );

CREATE POLICY "First user can create family unit"
    ON family_units FOR INSERT
    WITH CHECK (created_by = auth.uid());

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

-- User Profiles Policies
CREATE POLICY "Users can view profiles in their family"
    ON user_profiles FOR SELECT
    USING (
        family_unit_id IN (
            SELECT family_unit_id 
            FROM user_profiles 
            WHERE id = auth.uid()
        )
    );

CREATE POLICY "Users can create their own profile"
    ON user_profiles FOR INSERT
    WITH CHECK (id = auth.uid());

CREATE POLICY "Users can update their own profile"
    ON user_profiles FOR UPDATE
    USING (id = auth.uid());

-- Invites Policies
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

CREATE POLICY "Adults can update invites for their family"
    ON invites FOR UPDATE
    USING (
        family_unit_id IN (
            SELECT family_unit_id 
            FROM user_profiles 
            WHERE id = auth.uid() 
            AND role = 'adult'
        )
    );

-- User Sessions Policies
CREATE POLICY "Users can view their own sessions"
    ON user_sessions FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Users can create their own sessions"
    ON user_sessions FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update_updated_at trigger
CREATE TRIGGER update_family_units_updated_at BEFORE UPDATE ON family_units
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_invites_updated_at BEFORE UPDATE ON invites
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate invite token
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

-- Function to check if invite is valid
CREATE OR REPLACE FUNCTION is_invite_valid(invite_token VARCHAR(255))
RETURNS BOOLEAN AS $$
DECLARE
    invite_record RECORD;
BEGIN
    SELECT * INTO invite_record 
    FROM invites 
    WHERE token = invite_token;
    
    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;
    
    IF invite_record.status != 'pending' THEN
        RETURN FALSE;
    END IF;
    
    IF invite_record.expires_at < NOW() THEN
        UPDATE invites 
        SET status = 'expired' 
        WHERE token = invite_token;
        RETURN FALSE;
    END IF;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- SAMPLE DATA (Optional - for development)
-- =====================================================

-- Note: In production, remove this section
-- This is just for testing purposes

-- Example preferences structure
-- {
--   "theme": "light",
--   "notifications": {
--     "email": true,
--     "push": false
--   },
--   "privacy": {
--     "showAge": true,
--     "showLocation": false
--   },
--   "language": "en"
-- }
