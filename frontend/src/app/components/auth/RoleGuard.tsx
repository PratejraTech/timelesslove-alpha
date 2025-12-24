import React from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { UserRole } from '../../../lib/supabase';
import { Navigate } from 'react-router-dom'; // Assuming react-router is used, but this project seems to use conditional rendering in Dashboard. 
// Wait, the project uses 'currentView' state in Dashboard.tsx, not real routing?
// App.tsx renders Dashboard or LandingPage.
// Dashboard.tsx manages views.
// So RoleGuard might just be a wrapper that returns null or redirect if role doesn't match.

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children, fallback }: RoleGuardProps) {
  const { profile } = useAuth();

  if (!profile) return null;

  if (allowedRoles.includes(profile.role)) {
    return <>{children}</>;
  }

  return fallback ? <>{fallback}</> : null;
}
