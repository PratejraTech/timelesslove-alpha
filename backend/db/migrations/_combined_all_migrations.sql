-- Combined Migration for Timeless Love
-- Generated automatically - Apply via Supabase SQL Editor
-- Source: Individual migration files in this directory

-- ========================================
-- Migration: 001_user_identity.sql
-- ========================================

-- Migration: User Identity Model
-- Purpose: Reference SQL for Supabase schema (managed via Supabase dashboard)
-- Note: This file is for documentation only. Apply changes via Supabase dashboard or migration tools.

-- Create ENUM types
CREATE TYPE user_role AS ENUM (
  'adult',
  'teen',
  'child',
  'grandparent',
  'pet'
);

CREATE TYPE invite_status AS ENUM (
  'pending',
  'accepted',
  'expired',
  'revoked'
);

-- Create family_units table
CREATE TABLE IF NOT EXISTS family_units (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255),
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  family_unit_id UUID NOT NULL REFERENCES family_units(id) ON DELETE CASCADE,
  role user_role NOT NULL,
  display_name VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  preferences JSONB DEFAULT '{}'::jsonb,
  is_family_creator BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_preferences CHECK (jsonb_typeof(preferences) = 'object')
);

-- Create invites table
CREATE TABLE IF NOT EXISTS invites (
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
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  CONSTRAINT future_expiration CHECK (expires_at > created_at)
);

-- Create user_sessions table for refresh token storage
CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  refresh_token_jti VARCHAR(255) UNIQUE NOT NULL,
  device_info JSONB,
  ip_address INET,
  user_agent TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_user_profiles_family_unit_id ON user_profiles(family_unit_id);
CREATE INDEX idx_user_profiles_role ON user_profiles(role);
CREATE INDEX idx_invites_family_unit_id ON invites(family_unit_id);
CREATE INDEX idx_invites_email ON invites(email);
CREATE INDEX idx_invites_token ON invites(token);
CREATE INDEX idx_invites_status ON invites(status);
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_refresh_token_jti ON user_sessions(refresh_token_jti);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_family_units_updated_at
  BEFORE UPDATE ON family_units
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_invites_updated_at
  BEFORE UPDATE ON invites
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_sessions_updated_at
  BEFORE UPDATE ON user_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE family_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for family_units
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

-- RLS Policies for user_profiles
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

-- RLS Policies for invites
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

-- RLS Policies for user_sessions
CREATE POLICY "Users can view their own sessions"
  ON user_sessions FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can create their own sessions"
  ON user_sessions FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own sessions"
  ON user_sessions FOR UPDATE
  USING (user_id = auth.uid());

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

-- Function to validate invite token
CREATE OR REPLACE FUNCTION is_invite_valid(invite_token VARCHAR(255))
RETURNS BOOLEAN AS $$
DECLARE
  invite_record RECORD;
BEGIN
  SELECT * INTO invite_record
  FROM invites
  WHERE token = invite_token
    AND status = 'pending';
  
  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;
  
  -- Check expiration
  IF invite_record.expires_at < NOW() THEN
    UPDATE invites
    SET status = 'expired', updated_at = NOW()
    WHERE id = invite_record.id;
    RETURN FALSE;
  END IF;
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;



-- ========================================
-- Migration: 002_memories.sql
-- ========================================

-- Migration: Memory and Media Tables
-- Purpose: Create tables for memories and associated media files
-- Note: This file is for documentation. Apply changes via Supabase dashboard or migration tools.

-- Create memory status enum
CREATE TYPE memory_status AS ENUM (
  'draft',
  'published',
  'archived'
);

-- Create processing status enum
CREATE TYPE processing_status AS ENUM (
  'pending',
  'processing',
  'completed',
  'failed'
);

-- Create memories table
CREATE TABLE IF NOT EXISTS memories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  family_unit_id UUID NOT NULL REFERENCES family_units(id) ON DELETE CASCADE,
  title VARCHAR(255),
  description TEXT,
  memory_date DATE,
  location VARCHAR(255),
  tags TEXT[] DEFAULT '{}',
  status memory_status DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  modified_by UUID REFERENCES auth.users(id)
);

-- Create memory_media table
CREATE TABLE IF NOT EXISTS memory_media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  memory_id UUID NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  storage_bucket VARCHAR(100) DEFAULT 'memories',
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size BIGINT NOT NULL,
  width INTEGER,
  height INTEGER,
  duration INTEGER,
  thumbnail_path TEXT,
  processing_status processing_status DEFAULT 'pending',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_file_size CHECK (file_size > 0),
  CONSTRAINT valid_metadata CHECK (jsonb_typeof(metadata) = 'object')
);

-- Create indexes
CREATE INDEX idx_memories_family_unit_id ON memories(family_unit_id);
CREATE INDEX idx_memories_user_id ON memories(user_id);
CREATE INDEX idx_memories_created_at ON memories(created_at);
CREATE INDEX idx_memories_status ON memories(status);
CREATE INDEX idx_memory_media_memory_id ON memory_media(memory_id);
CREATE INDEX idx_memory_media_processing_status ON memory_media(processing_status);

-- Create GIN index on tags for efficient array queries
CREATE INDEX idx_memories_tags ON memories USING GIN(tags);

-- Create GIN index on metadata for efficient JSONB queries
CREATE INDEX idx_memory_media_metadata ON memory_media USING GIN(metadata);

-- Apply updated_at triggers
CREATE TRIGGER update_memories_updated_at
  BEFORE UPDATE ON memories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_memory_media_updated_at
  BEFORE UPDATE ON memory_media
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE memory_media ENABLE ROW LEVEL SECURITY;

-- RLS Policies for memories
CREATE POLICY "Users can view memories in their family"
  ON memories FOR SELECT
  USING (
    family_unit_id IN (
      SELECT family_unit_id 
      FROM user_profiles 
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create memories in their family"
  ON memories FOR INSERT
  WITH CHECK (
    family_unit_id IN (
      SELECT family_unit_id 
      FROM user_profiles 
      WHERE id = auth.uid()
    )
    AND user_id = auth.uid()
  );

CREATE POLICY "Users can update their own memories or adults can update any in family"
  ON memories FOR UPDATE
  USING (
    family_unit_id IN (
      SELECT family_unit_id 
      FROM user_profiles 
      WHERE id = auth.uid()
    )
    AND (
      user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM user_profiles
        WHERE id = auth.uid()
        AND role = 'adult'
        AND family_unit_id = memories.family_unit_id
      )
    )
  );

CREATE POLICY "Users can delete their own memories or adults can delete any in family"
  ON memories FOR DELETE
  USING (
    family_unit_id IN (
      SELECT family_unit_id 
      FROM user_profiles 
      WHERE id = auth.uid()
    )
    AND (
      user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM user_profiles
        WHERE id = auth.uid()
        AND role = 'adult'
        AND family_unit_id = memories.family_unit_id
      )
    )
  );

-- RLS Policies for memory_media
CREATE POLICY "Users can view media for memories in their family"
  ON memory_media FOR SELECT
  USING (
    memory_id IN (
      SELECT id FROM memories
      WHERE family_unit_id IN (
        SELECT family_unit_id 
        FROM user_profiles 
        WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create media for memories they can modify"
  ON memory_media FOR INSERT
  WITH CHECK (
    memory_id IN (
      SELECT id FROM memories
      WHERE family_unit_id IN (
        SELECT family_unit_id 
        FROM user_profiles 
        WHERE id = auth.uid()
      )
      AND (
        user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid()
          AND role = 'adult'
          AND family_unit_id = memories.family_unit_id
        )
      )
    )
  );

CREATE POLICY "Users can update media for memories they can modify"
  ON memory_media FOR UPDATE
  USING (
    memory_id IN (
      SELECT id FROM memories
      WHERE family_unit_id IN (
        SELECT family_unit_id 
        FROM user_profiles 
        WHERE id = auth.uid()
      )
      AND (
        user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid()
          AND role = 'adult'
          AND family_unit_id = memories.family_unit_id
        )
      )
    )
  );

CREATE POLICY "Users can delete media for memories they can modify"
  ON memory_media FOR DELETE
  USING (
    memory_id IN (
      SELECT id FROM memories
      WHERE family_unit_id IN (
        SELECT family_unit_id 
        FROM user_profiles 
        WHERE id = auth.uid()
      )
      AND (
        user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid()
          AND role = 'adult'
          AND family_unit_id = memories.family_unit_id
        )
      )
    )
  );



-- ========================================
-- Migration: 003_reactions_comments.sql
-- ========================================

-- Migration: Reactions and Comments Tables
-- Purpose: Create tables for memory reactions and threaded comments
-- Note: This file is for documentation. Apply changes via Supabase dashboard or migration tools.

-- Create reaction_emoji enum (common emoji types)
-- Note: We'll store emoji as VARCHAR to allow flexibility, but validate against common types
-- Common emojis: 👍, ❤️, 😂, 😮, 😢, 🎉, 🔥, 💯

-- Create memory_reactions table
CREATE TABLE IF NOT EXISTS memory_reactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  memory_id UUID NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  emoji VARCHAR(10) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(memory_id, user_id, emoji),
  CONSTRAINT valid_emoji CHECK (char_length(emoji) > 0 AND char_length(emoji) <= 10)
);

-- Create memory_comments table (threaded comments)
CREATE TABLE IF NOT EXISTS memory_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  memory_id UUID NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES memory_comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT valid_content CHECK (char_length(trim(content)) > 0),
  CONSTRAINT no_self_parent CHECK (id != parent_comment_id)
);

-- Create indexes for reactions
CREATE INDEX idx_memory_reactions_memory_id ON memory_reactions(memory_id);
CREATE INDEX idx_memory_reactions_user_id ON memory_reactions(user_id);
CREATE INDEX idx_memory_reactions_created_at ON memory_reactions(created_at);
CREATE INDEX idx_memory_reactions_emoji ON memory_reactions(emoji);

-- Create indexes for comments
CREATE INDEX idx_memory_comments_memory_id ON memory_comments(memory_id);
CREATE INDEX idx_memory_comments_user_id ON memory_comments(user_id);
CREATE INDEX idx_memory_comments_parent_comment_id ON memory_comments(parent_comment_id);
CREATE INDEX idx_memory_comments_created_at ON memory_comments(created_at);
CREATE INDEX idx_memory_comments_deleted_at ON memory_comments(deleted_at) WHERE deleted_at IS NULL;

-- Create composite index for feed ordering (memory_id, created_at)
CREATE INDEX idx_memory_comments_memory_created ON memory_comments(memory_id, created_at) WHERE deleted_at IS NULL;

-- Apply updated_at triggers
CREATE TRIGGER update_memory_reactions_updated_at
  BEFORE UPDATE ON memory_reactions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_memory_comments_updated_at
  BEFORE UPDATE ON memory_comments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE memory_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE memory_comments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for memory_reactions
CREATE POLICY "Users can view reactions for memories in their family"
  ON memory_reactions FOR SELECT
  USING (
    memory_id IN (
      SELECT id FROM memories
      WHERE family_unit_id IN (
        SELECT family_unit_id 
        FROM user_profiles 
        WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create reactions for memories in their family"
  ON memory_reactions FOR INSERT
  WITH CHECK (
    memory_id IN (
      SELECT id FROM memories
      WHERE family_unit_id IN (
        SELECT family_unit_id 
        FROM user_profiles 
        WHERE id = auth.uid()
      )
    )
    AND user_id = auth.uid()
  );

CREATE POLICY "Users can update their own reactions"
  ON memory_reactions FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own reactions"
  ON memory_reactions FOR DELETE
  USING (user_id = auth.uid());

-- RLS Policies for memory_comments
CREATE POLICY "Users can view comments for memories in their family"
  ON memory_comments FOR SELECT
  USING (
    memory_id IN (
      SELECT id FROM memories
      WHERE family_unit_id IN (
        SELECT family_unit_id 
        FROM user_profiles 
        WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create comments for memories in their family"
  ON memory_comments FOR INSERT
  WITH CHECK (
    memory_id IN (
      SELECT id FROM memories
      WHERE family_unit_id IN (
        SELECT family_unit_id 
        FROM user_profiles 
        WHERE id = auth.uid()
      )
    )
    AND user_id = auth.uid()
  );

CREATE POLICY "Users can update their own comments"
  ON memory_comments FOR UPDATE
  USING (user_id = auth.uid() AND deleted_at IS NULL);

CREATE POLICY "Users can soft-delete their own comments or adults can delete any in family"
  ON memory_comments FOR UPDATE
  USING (
    (
      user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM user_profiles
        WHERE id = auth.uid()
        AND role = 'adult'
        AND family_unit_id IN (
          SELECT family_unit_id FROM memories WHERE id = memory_comments.memory_id
        )
      )
    )
    AND deleted_at IS NULL
  );



-- ========================================
-- Migration: 004_analytics.sql
-- ========================================

-- Migration: Analytics Events and Metrics Tables
-- Purpose: Create tables for storing analytics events and metrics
-- Note: This file is for documentation. Apply changes via Supabase dashboard or migration tools.

-- Create analytics_events table
CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID UNIQUE NOT NULL,
  event_type VARCHAR(100) NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  family_unit_id UUID NOT NULL REFERENCES family_units(id) ON DELETE CASCADE,
  session_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_metadata CHECK (jsonb_typeof(metadata) = 'object')
);

-- Create analytics_metrics table
CREATE TABLE IF NOT EXISTS analytics_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  metric_name VARCHAR(100) NOT NULL,
  metric_type VARCHAR(50) NOT NULL CHECK (metric_type IN ('count', 'gauge', 'histogram', 'timer')),
  value NUMERIC NOT NULL,
  labels JSONB DEFAULT '{}'::jsonb,
  timestamp TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_labels CHECK (jsonb_typeof(labels) = 'object'),
  CONSTRAINT positive_value CHECK (value >= 0)
);

-- Create indexes for analytics_events
CREATE INDEX idx_analytics_events_event_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_timestamp ON analytics_events(timestamp);
CREATE INDEX idx_analytics_events_user_id ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_family_unit_id ON analytics_events(family_unit_id);
CREATE INDEX idx_analytics_events_session_id ON analytics_events(session_id) WHERE session_id IS NOT NULL;
CREATE INDEX idx_analytics_events_metadata ON analytics_events USING GIN(metadata);

-- Create composite index for common queries
CREATE INDEX idx_analytics_events_type_timestamp ON analytics_events(event_type, timestamp DESC);

-- Create indexes for analytics_metrics
CREATE INDEX idx_analytics_metrics_metric_name ON analytics_metrics(metric_name);
CREATE INDEX idx_analytics_metrics_timestamp ON analytics_metrics(timestamp);
CREATE INDEX idx_analytics_metrics_metric_type ON analytics_metrics(metric_type);
CREATE INDEX idx_analytics_metrics_labels ON analytics_metrics USING GIN(labels);

-- Create composite index for common queries
CREATE INDEX idx_analytics_metrics_name_timestamp ON analytics_metrics(metric_name, timestamp DESC);

-- Enable Row Level Security
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_metrics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for analytics_events
-- Users can view events for their family
CREATE POLICY "Users can view events for their family"
  ON analytics_events FOR SELECT
  USING (
    family_unit_id IN (
      SELECT family_unit_id 
      FROM user_profiles 
      WHERE id = auth.uid()
    )
  );

-- Service role can insert events (for backend logging)
CREATE POLICY "Service can insert events"
  ON analytics_events FOR INSERT
  WITH CHECK (true);  -- Service role bypasses RLS

-- RLS Policies for analytics_metrics
-- Users can view metrics for their family
CREATE POLICY "Users can view metrics for their family"
  ON analytics_metrics FOR SELECT
  USING (
    labels->>'family_unit_id' IN (
      SELECT family_unit_id::text 
      FROM user_profiles 
      WHERE id = auth.uid()
    )
    OR labels->>'family_unit_id' IS NULL  -- Global metrics
  );

-- Service role can insert metrics (for backend logging)
CREATE POLICY "Service can insert metrics"
  ON analytics_metrics FOR INSERT
  WITH CHECK (true);  -- Service role bypasses RLS



