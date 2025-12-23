import React, { useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { authService } from '../services/auth';

// Re-export types for compatibility if needed, or import from store/service
// ...

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return <>{children}</>;
}

export function useAuth() {
  const { user, session, profile, isLoading: loading } = useAuthStore();

  const signIn = async (email: string, password: string) => {
    try {
      await authService.login({ email, password });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const signUp = async (email: string, password: string, metadata: any) => {
    try {
      await authService.register({
        email,
        password,
        display_name: metadata.displayName,
        role: metadata.role,
        family_unit_id: metadata.familyUnitId,
        family_name: metadata.isCreatingFamily ? 'New Family' : undefined
      });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const signOut = async () => {
    await authService.signOut();
  };

  const resetPassword = async (email: string) => {
    try {
      await authService.resetPassword(email);
      return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
  };

  return {
    user,
    session,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
    // Add other methods as stubs if strictly needed
    updatePassword: async () => ({ success: false, error: "Not implemented" }),
    refreshProfile: async () => {},
  };
}
