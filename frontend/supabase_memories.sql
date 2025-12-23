-- =====================================================
-- MEMORIES MODULE
-- =====================================================

CREATE TYPE media_type AS ENUM ('image', 'video');

CREATE TABLE memories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_unit_id UUID NOT NULL REFERENCES family_units(id) ON DELETE CASCADE,
    uploaded_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
    media_url TEXT NOT NULL,
    media_type media_type DEFAULT 'image',
    caption TEXT,
    taken_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    width INTEGER,
    height INTEGER,
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_memories_family_unit ON memories(family_unit_id);
CREATE INDEX idx_memories_created_at ON memories(created_at DESC);

-- Enable RLS
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;

-- Memories Policies
CREATE POLICY "Users can view memories from their family"
    ON memories FOR SELECT
    USING (
        family_unit_id IN (
            SELECT family_unit_id 
            FROM user_profiles 
            WHERE id = auth.uid()
        )
    );

CREATE POLICY "Users can insert memories to their family"
    ON memories FOR INSERT
    WITH CHECK (
        family_unit_id IN (
            SELECT family_unit_id 
            FROM user_profiles 
            WHERE id = auth.uid()
        )
    );

CREATE POLICY "Users can delete their own memories"
    ON memories FOR DELETE
    USING (uploaded_by = auth.uid());

CREATE POLICY "Adults can delete any family memory"
    ON memories FOR DELETE
    USING (
        family_unit_id IN (
            SELECT family_unit_id 
            FROM user_profiles 
            WHERE id = auth.uid() 
            AND role = 'adult'
        )
    );

-- Trigger for update
CREATE TRIGGER update_memories_updated_at BEFORE UPDATE ON memories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
