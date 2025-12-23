import { describe, it, expect, beforeEach, vi } from 'vitest';
import { authService, LoginCredentials, RegisterData } from '../../services/auth';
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
    from: vi.fn(() => ({
      insert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(),
        })),
      })),
      upsert: vi.fn(),
    })),
    storage: {
      from: vi.fn(),
    },
    channel: vi.fn(),
  },
}));

describe('Green Path - Authentication Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('login', () => {
    it('should successfully login with valid credentials', async () => {
      const credentials: LoginCredentials = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockAuthData = {
        user: { id: 'user-123', email: credentials.email },
        session: { access_token: 'token-123' },
      };

      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({
        data: mockAuthData,
        error: null,
      } as any);

      const result = await authService.login(credentials);

      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: credentials.email,
        password: credentials.password,
      });
      expect(result).toEqual(mockAuthData);
    });

    it('should throw error on invalid credentials', async () => {
      const credentials: LoginCredentials = {
        email: 'wrong@example.com',
        password: 'wrongpassword',
      };

      const mockError = new Error('Invalid login credentials');

      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({
        data: { user: null, session: null },
        error: mockError,
      } as any);

      await expect(authService.login(credentials)).rejects.toThrow(mockError);
    });
  });

  describe('register', () => {
    it('should successfully register a new adult user', async () => {
      const registerData: RegisterData = {
        email: 'newuser@example.com',
        password: 'securepass123',
        display_name: 'John Doe',
        role: 'adult',
      };

      const mockUser = { id: 'user-456', email: registerData.email };

      vi.mocked(supabase.auth.signUp).mockResolvedValue({
        data: { user: mockUser, session: null },
        error: null,
      } as any);

      vi.mocked(supabase.from).mockReturnValue({
        upsert: vi.fn().mockResolvedValue({ error: null }),
      } as any);

      const result = await authService.register(registerData);

      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: registerData.email,
        password: registerData.password,
        options: {
          data: {
            display_name: registerData.display_name,
            role: registerData.role,
          },
        },
      });
      expect(result.user).toEqual(mockUser);
    });

    it('should create a new family when family_name is provided', async () => {
      const registerData: RegisterData = {
        email: 'family@example.com',
        password: 'password123',
        display_name: 'Family Creator',
        family_name: 'Smith Family',
        role: 'adult',
      };

      const mockUser = { id: 'user-789', email: registerData.email };
      const mockFamily = { id: 'family-123', name: 'Smith Family' };

      vi.mocked(supabase.auth.signUp).mockResolvedValue({
        data: { user: mockUser, session: null },
        error: null,
      } as any);

      const mockInsert = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: mockFamily, error: null }),
        }),
      });

      const mockUpsert = vi.fn().mockResolvedValue({ error: null });

      vi.mocked(supabase.from).mockImplementation((table) => {
        if (table === 'family_units') {
          return { insert: mockInsert } as any;
        }
        if (table === 'user_profiles') {
          return { upsert: mockUpsert } as any;
        }
        return {} as any;
      });

      const result = await authService.register(registerData);

      expect(mockInsert).toHaveBeenCalledWith({
        created_by: mockUser.id,
        name: registerData.family_name,
      });
      expect(mockUpsert).toHaveBeenCalledWith({
        id: mockUser.id,
        family_unit_id: mockFamily.id,
        role: registerData.role,
        display_name: registerData.display_name,
        is_family_creator: true,
        preferences: {},
      });
    });

    it('should fail if user creation fails', async () => {
      const registerData: RegisterData = {
        email: 'fail@example.com',
        password: 'password123',
        display_name: 'Failed User',
        role: 'adult',
      };

      const mockError = new Error('Email already exists');

      vi.mocked(supabase.auth.signUp).mockResolvedValue({
        data: { user: null, session: null },
        error: mockError,
      } as any);

      await expect(authService.register(registerData)).rejects.toThrow(mockError);
    });

    it('should handle profile creation failure', async () => {
      const registerData: RegisterData = {
        email: 'profile@example.com',
        password: 'password123',
        display_name: 'Profile Error',
        role: 'adult',
      };

      const mockUser = { id: 'user-999', email: registerData.email };
      const profileError = new Error('Profile creation failed');

      vi.mocked(supabase.auth.signUp).mockResolvedValue({
        data: { user: mockUser, session: null },
        error: null,
      } as any);

      vi.mocked(supabase.from).mockReturnValue({
        upsert: vi.fn().mockResolvedValue({ error: profileError }),
      } as any);

      await expect(authService.register(registerData)).rejects.toThrow(profileError);
    });
  });

  describe('registerAdult', () => {
    it('should register user with adult role by default', async () => {
      const registerData: RegisterData = {
        email: 'adult@example.com',
        password: 'password123',
        display_name: 'Adult User',
      };

      const mockUser = { id: 'user-adult', email: registerData.email };

      vi.mocked(supabase.auth.signUp).mockResolvedValue({
        data: { user: mockUser, session: null },
        error: null,
      } as any);

      vi.mocked(supabase.from).mockReturnValue({
        upsert: vi.fn().mockResolvedValue({ error: null }),
      } as any);

      await authService.registerAdult(registerData);

      expect(supabase.auth.signUp).toHaveBeenCalledWith(
        expect.objectContaining({
          options: expect.objectContaining({
            data: expect.objectContaining({
              role: 'adult',
            }),
          }),
        })
      );
    });
  });

  describe('signOut', () => {
    it('should successfully sign out', async () => {
      vi.mocked(supabase.auth.signOut).mockResolvedValue({ error: null });

      await authService.signOut();

      expect(supabase.auth.signOut).toHaveBeenCalled();
    });

    it('should throw error if sign out fails', async () => {
      const mockError = new Error('Sign out failed');

      vi.mocked(supabase.auth.signOut).mockResolvedValue({ error: mockError });

      await expect(authService.signOut()).rejects.toThrow(mockError);
    });
  });

  describe('resetPassword', () => {
    it('should send password reset email', async () => {
      const email = 'reset@example.com';

      vi.mocked(supabase.auth.resetPasswordForEmail).mockResolvedValue({
        data: {},
        error: null,
      } as any);

      await authService.resetPassword(email);

      expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(email);
    });

    it('should throw error if reset email fails', async () => {
      const email = 'invalid@example.com';
      const mockError = new Error('User not found');

      vi.mocked(supabase.auth.resetPasswordForEmail).mockResolvedValue({
        data: {},
        error: mockError,
      } as any);

      await expect(authService.resetPassword(email)).rejects.toThrow(mockError);
    });
  });
});
