import { describe, it, expect, beforeEach } from 'vitest';
import { supabase } from '../../lib/supabase';

describe('Green Path - Supabase Client', () => {
  it('should be initialized', () => {
    expect(supabase).toBeDefined();
  });

  it('should have auth methods', () => {
    expect(supabase.auth).toBeDefined();
    expect(supabase.auth.signInWithPassword).toBeDefined();
    expect(supabase.auth.signUp).toBeDefined();
    expect(supabase.auth.signOut).toBeDefined();
    expect(supabase.auth.resetPasswordForEmail).toBeDefined();
    expect(supabase.auth.getSession).toBeDefined();
  });

  it('should have database methods', () => {
    expect(supabase.from).toBeDefined();
    expect(typeof supabase.from).toBe('function');
  });

  it('should have storage methods', () => {
    expect(supabase.storage).toBeDefined();
  });

  it('should have channel method for realtime', () => {
    expect(supabase.channel).toBeDefined();
  });
});
