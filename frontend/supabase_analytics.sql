-- =====================================================
-- ANALYTICS & AI TRAINING DATA SCHEMA
-- =====================================================
-- This schema is designed to capture high-fidelity behavioral data
-- for offline training of recommendation models and retention analysis.

-- 1. ANALYTICS EVENTS (Raw Event Log)
-- Defines an immutable log of all user actions.
-- Designed for high write throughput.
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type TEXT NOT NULL, -- e.g., 'view_memory', 'react', 'comment', 'app_open', 'share'
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- Keep log even if user deleted (anonymized)
    resource_id UUID, -- ID of the memory, comment, or family unit involved
    resource_type TEXT, -- 'memory', 'comment', 'family', 'profile'
    
    -- Contextual Metadata (JSONB for flexibility)
    -- e.g., { "duration_ms": 5000, "device": "mobile", "source": "feed_recommendation" }
    metadata JSONB DEFAULT '{}'::JSONB,
    
    session_id UUID, -- specific user session
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Optimize for time-series queries and user-specific lookups
CREATE INDEX idx_analytics_events_user_type ON analytics_events(user_id, event_type);
CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at DESC);
CREATE INDEX idx_analytics_events_resource ON analytics_events(resource_id);


-- 2. DAILY ENGAGEMENT METRICS (Aggregated)
-- Pre-calculated daily stats per user for fast dashboarding and retention plots.
CREATE TABLE analytics_daily_user_metrics (
    date DATE NOT NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    family_unit_id UUID, -- Denormalized for family-level grouping
    
    sessions_count INT DEFAULT 0,
    time_spent_seconds INT DEFAULT 0,
    memories_viewed INT DEFAULT 0,
    memories_uploaded INT DEFAULT 0,
    reactions_given INT DEFAULT 0,
    comments_made INT DEFAULT 0,
    
    PRIMARY KEY (date, user_id)
);

-- 3. CONTENT PERFORMANCE (Feature Store for RecSys)
-- Stores calculated engagement scores for each memory to feed the ranking algorithm.
CREATE TABLE analytics_content_features (
    memory_id UUID PRIMARY KEY REFERENCES memories(id) ON DELETE CASCADE,
    
    -- Engagement Signals
    view_count INT DEFAULT 0,
    unique_viewers INT DEFAULT 0,
    reaction_count INT DEFAULT 0,
    comment_count INT DEFAULT 0,
    avg_view_duration_ms INT DEFAULT 0,
    
    -- Calculated Scores (e.g., Wilston Score or decay-based rank)
    engagement_score FLOAT DEFAULT 0.0,
    last_interaction_at TIMESTAMPTZ,
    
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- =====================================================
-- AUTOMATION & TRIGGERS (Simple ETL)
-- =====================================================
-- In a real warehouse, this would be done via dbt/Airbyte.
-- Here, we use triggers to keep the 'content_features' fresh.

-- Function: Update content features on new reaction
CREATE OR REPLACE FUNCTION update_content_features_on_reaction()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO analytics_content_features (memory_id, reaction_count, last_interaction_at)
    VALUES (NEW.memory_id, 1, NOW())
    ON CONFLICT (memory_id) DO UPDATE SET
        reaction_count = analytics_content_features.reaction_count + 1,
        last_interaction_at = NOW(),
        updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_analytics_reaction
AFTER INSERT ON reactions
FOR EACH ROW EXECUTE FUNCTION update_content_features_on_reaction();

-- Function: Log reaction to events table
CREATE OR REPLACE FUNCTION log_reaction_event()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO analytics_events (event_type, user_id, resource_id, resource_type, created_at)
    VALUES ('reaction_add', NEW.user_id, NEW.memory_id, 'memory', NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_log_reaction
AFTER INSERT ON reactions
FOR EACH ROW EXECUTE FUNCTION log_reaction_event();

-- RLS for Analytics
-- Generally, analytics are internal-only.
-- But if we want users to see "My Stats", we can allow SELECT on own rows.

ALTER TABLE analytics_daily_user_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own metrics"
    ON analytics_daily_user_metrics FOR SELECT
    USING (user_id = auth.uid());

-- Admin/System usage only for Events usually
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
-- No public policy = private by default.
