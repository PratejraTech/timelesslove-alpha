-- =====================================================
-- ROLE-BASED ACCESS CONTROL (RBAC) POLICIES
-- =====================================================

-- This file defines the specific permissions for each role.
-- Roles: 'adult', 'teen', 'child', 'grandparent', 'pet'

-- 1. ADULTS
-- - Can manage family unit (invite, remove)
-- - Can edit all family settings
-- - Can delete any memory in family
-- - Can view everything

-- 2. TEENS
-- - Can upload memories
-- - Can comment/react
-- - Can edit OWN profile
-- - Can view everything

-- 3. CHILDREN
-- - Can view memories (simplified UI)
-- - Can react (simplified)
-- - CANNOT edit settings
-- - CANNOT invite members

-- 4. GRANDPARENTS
-- - Same permissions as Adults/Teens but UI is optimized
-- - Can view/upload/comment

-- 5. PETS
-- - Content uploaded by 'pet' accounts is viewable by all family
-- - (Assuming 'pet' accounts are managed by adults but 'act' as users)

-- =====================================================
-- RLS POLICIES IMPLEMENTATION EXAMPLES
-- =====================================================

-- Enable RLS on user_profiles if not already
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Profile Editing
-- Adults can edit any profile in their family unit (e.g. fix child name)
-- Others can only edit their own
CREATE POLICY "Profile Edit Policy"
    ON user_profiles FOR UPDATE
    USING (
        id = auth.uid() -- Can always edit self
        OR (
            -- Or is an adult in the same family
            EXISTS (
                SELECT 1 FROM user_profiles up
                WHERE up.id = auth.uid()
                AND up.role = 'adult'
                AND up.family_unit_id = user_profiles.family_unit_id
            )
        )
    );

-- Policy: Memory Deletion
-- Adults can delete any memory in family
-- Others can only delete their own
CREATE POLICY "Memory Delete Policy"
    ON memories FOR DELETE
    USING (
        uploaded_by = auth.uid() -- Own memory
        OR (
            -- Or is an adult in the same family
            EXISTS (
                SELECT 1 FROM user_profiles up
                WHERE up.id = auth.uid()
                AND up.role = 'adult'
                AND up.family_unit_id = memories.family_unit_id
            )
        )
    );

-- Policy: Invites
-- Only Adults can create invites
CREATE POLICY "Invite Creation Policy"
    ON invites FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles up
            WHERE up.id = auth.uid()
            AND up.role = 'adult'
        )
    );

-- Policy: Pet Content Access (Implicit in Family View, but explicit here for clarity)
-- "Everyone can access pet media" -> already covered by "Family View" policy
-- but if we wanted PUBLIC access for pets, we'd add:
-- CREATE POLICY "Public Pet Access" ON memories FOR SELECT
-- USING (
--    EXISTS (SELECT 1 FROM user_profiles up WHERE up.id = uploaded_by AND up.role = 'pet')
-- );
-- (Commented out as we stick to family-only for now unless specified otherwise)
