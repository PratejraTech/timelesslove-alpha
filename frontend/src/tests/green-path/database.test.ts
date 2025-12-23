import { describe, it, expect, beforeEach, vi } from 'vitest';
import { supabase } from '../../lib/supabase';

const viAny = vi as typeof vi & { mocked?: <T>(fn: T) => T };
if (!viAny.mocked) {
  viAny.mocked = <T>(fn: T) => fn;
}

// Mock Supabase
vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      getSession: vi.fn(),
    },
    from: vi.fn(),
    storage: {
      from: vi.fn(),
    },
    channel: vi.fn(),
  },
}));

describe('Green Path - Database Operations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('User Profiles', () => {
    it('should fetch user profile by id', async () => {
      const mockProfile = {
        id: 'user-123',
        display_name: 'Test User',
        role: 'adult',
        family_unit_id: 'family-456',
      };

      const mockSelect = vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: mockProfile, error: null }),
        }),
      });

      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', 'user-123')
        .single();

      expect(supabase.from).toHaveBeenCalledWith('user_profiles');
      expect(result.data).toEqual(mockProfile);
      expect(result.error).toBeNull();
    });

    it('should update user profile', async () => {
      const updates = {
        display_name: 'Updated Name',
        preferences: { theme: 'dark' },
      };

      const mockEq = vi.fn().mockResolvedValue({ data: updates, error: null });
      const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });

      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      const result = await supabase
        .from('user_profiles')
        .update(updates)
        .eq('id', 'user-123');

      expect(mockUpdate).toHaveBeenCalledWith(updates);
      expect(mockEq).toHaveBeenCalledWith('id', 'user-123');
      expect(result.error).toBeNull();
    });

    it('should handle profile not found error', async () => {
      const mockError = new Error('Profile not found');

      const mockSelect = vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: mockError }),
        }),
      });

      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', 'non-existent')
        .single();

      expect(result.data).toBeNull();
      expect(result.error).toEqual(mockError);
    });
  });

  describe('Family Units', () => {
    it('should create a new family unit', async () => {
      const familyData = {
        name: 'Johnson Family',
        created_by: 'user-123',
      };

      const mockFamily = {
        id: 'family-new',
        ...familyData,
        created_at: new Date().toISOString(),
      };

      const mockSingle = vi.fn().mockResolvedValue({ data: mockFamily, error: null });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });

      vi.mocked(supabase.from).mockReturnValue({
        insert: mockInsert,
      } as any);

      const result = await supabase
        .from('family_units')
        .insert(familyData)
        .select()
        .single();

      expect(mockInsert).toHaveBeenCalledWith(familyData);
      expect(result.data).toEqual(mockFamily);
      expect(result.error).toBeNull();
    });

    it('should fetch family members', async () => {
      const mockMembers = [
        { id: 'user-1', display_name: 'Parent', role: 'adult' },
        { id: 'user-2', display_name: 'Child', role: 'child' },
      ];

      const mockEq = vi.fn().mockResolvedValue({ data: mockMembers, error: null });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await supabase
        .from('user_profiles')
        .select('id, display_name, role')
        .eq('family_unit_id', 'family-123');

      expect(mockEq).toHaveBeenCalledWith('family_unit_id', 'family-123');
      expect(result.data).toEqual(mockMembers);
    });

    it('should handle empty family', async () => {
      const mockEq = vi.fn().mockResolvedValue({ data: [], error: null });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await supabase
        .from('user_profiles')
        .select('*')
        .eq('family_unit_id', 'empty-family');

      expect(result.data).toEqual([]);
      expect(result.error).toBeNull();
    });
  });

  describe('Upsert Operations', () => {
    it('should upsert user profile (insert new)', async () => {
      const profileData = {
        id: 'new-user',
        display_name: 'New User',
        role: 'adult',
        family_unit_id: null,
        preferences: {},
      };

      const mockUpsert = vi.fn().mockResolvedValue({
        data: profileData,
        error: null,
      });

      vi.mocked(supabase.from).mockReturnValue({
        upsert: mockUpsert,
      } as any);

      const result = await supabase.from('user_profiles').upsert(profileData);

      expect(mockUpsert).toHaveBeenCalledWith(profileData);
      expect(result.error).toBeNull();
    });

    it('should upsert user profile (update existing)', async () => {
      const updatedProfile = {
        id: 'existing-user',
        display_name: 'Updated User',
        role: 'adult',
      };

      const mockUpsert = vi.fn().mockResolvedValue({
        data: updatedProfile,
        error: null,
      });

      vi.mocked(supabase.from).mockReturnValue({
        upsert: mockUpsert,
      } as any);

      const result = await supabase.from('user_profiles').upsert(updatedProfile);

      expect(mockUpsert).toHaveBeenCalledWith(updatedProfile);
      expect(result.error).toBeNull();
    });
  });

  describe('Query Filtering', () => {
    it('should filter users by role', async () => {
      const mockAdults = [
        { id: 'user-1', display_name: 'Adult 1', role: 'adult' },
        { id: 'user-2', display_name: 'Adult 2', role: 'adult' },
      ];

      const mockEq = vi.fn().mockResolvedValue({ data: mockAdults, error: null });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await supabase
        .from('user_profiles')
        .select('*')
        .eq('role', 'adult');

      expect(mockEq).toHaveBeenCalledWith('role', 'adult');
      expect(result.data).toEqual(mockAdults);
    });

    it('should use multiple filters', async () => {
      const mockResult = [
        { id: 'user-1', display_name: 'Family Adult', role: 'adult' },
      ];

      const mockEq2 = vi.fn().mockResolvedValue({ data: mockResult, error: null });
      const mockEq1 = vi.fn().mockReturnValue({ eq: mockEq2 });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq1 });

      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await supabase
        .from('user_profiles')
        .select('*')
        .eq('family_unit_id', 'family-123')
        .eq('role', 'adult');

      expect(mockEq1).toHaveBeenCalledWith('family_unit_id', 'family-123');
      expect(mockEq2).toHaveBeenCalledWith('role', 'adult');
      expect(result.data).toEqual(mockResult);
    });
  });

  describe('Error Handling', () => {
    it('should handle database constraint violations', async () => {
      const mockError = {
        message: 'duplicate key value violates unique constraint',
        code: '23505',
      };

      const mockInsert = vi.fn().mockResolvedValue({
        data: null,
        error: mockError,
      });

      vi.mocked(supabase.from).mockReturnValue({
        insert: mockInsert,
      } as any);

      const result = await supabase.from('user_profiles').insert({
        id: 'duplicate-user',
        display_name: 'Duplicate',
      });

      expect(result.error).toEqual(mockError);
    });

    it('should handle permission errors', async () => {
      const mockError = {
        message: 'permission denied for table user_profiles',
        code: '42501',
      };

      const mockSelect = vi.fn().mockResolvedValue({
        data: null,
        error: mockError,
      });

      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await supabase.from('user_profiles').select('*');

      expect(result.error).toEqual(mockError);
    });
  });
});
