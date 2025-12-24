import { supabase, UserProfile } from '../lib/supabase';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  display_name: string;
  family_name?: string; 
  role?: string;
  family_unit_id?: string;
}

export const authService = {
  // Green Path: Direct to Supabase
  async login({ email, password }: LoginCredentials) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  },

  async register({ email, password, display_name, family_name, role = 'adult', family_unit_id }: RegisterData) {
    // 1. Sign up with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name,
          role
        }
      }
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error('Failed to create user');

    // 2. Create or Link Family Unit
    let finalFamilyId = family_unit_id || null;

    // If no family ID provided, and family_name provided (or we imply new family creation)
    if (!finalFamilyId && family_name) {
        const { data: familyData, error: familyError } = await supabase
          .from('family_units')
          .insert({
            created_by: authData.user.id,
            name: family_name
          })
          .select()
          .single();
        
        if (familyError) {
            console.error("Family creation failed", familyError);
        } else {
            finalFamilyId = familyData.id;
        }
    }

    // 3. Update Profile
    const { error: profileError } = await supabase.from('user_profiles').upsert({
        id: authData.user.id,
        family_unit_id: finalFamilyId,
        role: role as any,
        display_name: display_name,
        is_family_creator: !!family_name, // If we created a family name, we are creator
        preferences: {},
    });

    if (profileError) {
       // Log but don't fail the whole registration if auth succeeded? 
       // Better to throw so UI knows something went wrong.
       console.error("Profile creation failed", profileError);
       throw profileError;
    }

    return authData;
  },

  // Alias for backward compatibility if needed, or remove
  async registerAdult(data: RegisterData) {
      return this.register({ ...data, role: 'adult' });
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  },

  // Example of Orange Path integration if we needed to call backend for something specific
  // e.g. Provisioning a child account that doesn't have an email/password in the traditional sense
  // async provisionChildAccount(details: any) { ... }
};
