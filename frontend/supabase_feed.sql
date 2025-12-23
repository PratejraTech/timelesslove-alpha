-- =====================================================
-- FEED & SOCIAL INTERACTIONS
-- =====================================================

-- COMMENTS TABLE
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    memory_id UUID NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL CHECK (char_length(content) > 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_comments_memory_id ON comments(memory_id);
CREATE INDEX idx_comments_created_at ON comments(created_at ASC); -- Chronological order usually for comments

-- REACTIONS TABLE
CREATE TABLE reactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    memory_id UUID NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type TEXT NOT NULL DEFAULT 'heart', -- e.g., 'heart', 'laugh', 'cry'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(memory_id, user_id) -- One reaction per user per memory (for now, or per type if we want multiple)
);

CREATE INDEX idx_reactions_memory_id ON reactions(memory_id);

-- RLS POLICIES

-- Comments
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view comments on family memories"
    ON comments FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM memories m
            JOIN user_profiles up ON up.family_unit_id = m.family_unit_id
            WHERE m.id = comments.memory_id
            AND up.id = auth.uid()
        )
    );

CREATE POLICY "Users can create comments on family memories"
    ON comments FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM memories m
            JOIN user_profiles up ON up.family_unit_id = m.family_unit_id
            WHERE m.id = comments.memory_id
            AND up.id = auth.uid()
        )
    );

CREATE POLICY "Users can delete their own comments"
    ON comments FOR DELETE
    USING (user_id = auth.uid());

-- Reactions
ALTER TABLE reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view reactions on family memories"
    ON reactions FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM memories m
            JOIN user_profiles up ON up.family_unit_id = m.family_unit_id
            WHERE m.id = reactions.memory_id
            AND up.id = auth.uid()
        )
    );

CREATE POLICY "Users can create/delete reactions on family memories"
    ON reactions FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM memories m
            JOIN user_profiles up ON up.family_unit_id = m.family_unit_id
            WHERE m.id = reactions.memory_id
            AND up.id = auth.uid()
        )
    );

-- Helper function to update updated_at
CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
