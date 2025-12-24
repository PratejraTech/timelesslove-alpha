import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

// Type definitions
export type UserRole = 'adult' | 'teen' | 'child' | 'grandparent' | 'pet';
export type InviteStatus = 'pending' | 'accepted' | 'expired' | 'revoked';

export interface FamilyUnit {
  id: string;
  name: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  family_unit_id: string | null;
  role: UserRole;
  display_name: string;
  avatar_url: string | null;
  preferences: Record<string, any>;
  is_family_creator: boolean;
  created_at: string;
  updated_at: string;
}

export interface Invite {
  id: string;
  family_unit_id: string;
  invited_by: string;
  email: string;
  role: UserRole;
  token: string;
  status: InviteStatus;
  expires_at: string;
  accepted_at: string | null;
  created_at: string;
  updated_at: string;
}

// Database Interface for Typed Client
export interface Database {
  public: {
    Tables: {
      family_units: {
        Row: FamilyUnit;
        Insert: Partial<FamilyUnit>;
        Update: Partial<FamilyUnit>;
      };
      profiles: {
        Row: UserProfile;
        Insert: Partial<UserProfile>;
        Update: Partial<UserProfile>;
      };
      invites: {
        Row: Invite;
        Insert: Partial<Invite>;
        Update: Partial<Invite>;
      };
      // Add other tables as needed
    };
  };
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
