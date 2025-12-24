import React, { useEffect } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { supabase } from '../../lib/supabase';

interface RequireAuthProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export function RequireAuth({ children, redirectTo = '/login' }: RequireAuthProps) {
  const { session, isLoading, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!session) {
    // We can use a router redirect here, but for now we'll rely on conditional rendering
    // and maybe a window location change if not using a router (though the app likely has one).
    // Assuming this is used within a Router context usually, but if this is a top-level guard:
    if (window.location.pathname !== redirectTo) {
        window.location.href = redirectTo;
    }
    return null;
  }

  return <>{children}</>;
}
