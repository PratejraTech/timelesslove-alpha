import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';
import { supabase, UserProfile } from '../lib/supabase';

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  subscriptionStatus: 'active' | 'trialing' | 'past_due' | 'canceled' | null;
  isLoading: boolean;
  
  // Actions
  setSession: (session: Session | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setSubscriptionStatus: (status: AuthState['subscriptionStatus']) => void;
  initialize: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  profile: null,
  subscriptionStatus: null,
  isLoading: true,

  setSession: (session) => set({ session, user: session?.user ?? null }),
  setProfile: (profile) => set({ profile }),
  setSubscriptionStatus: (status) => set({ subscriptionStatus: status }),

  initialize: async () => {
    try {
      // 1. Get initial session
      const { data: { session } } = await supabase.auth.getSession();
      set({ session, user: session?.user ?? null });

      if (session?.user) {
        // 2. Fetch Profile (Green Path)
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        
        if (profile) {
          set({ profile });
        }

        // 3. Fetch Subscription (Green Path - Simplified for now)
        // In a real app, this would query a subscriptions table
        // const { data: sub } = await supabase.from('subscriptions').select('status').eq('user_id', session.user.id).single();
        // set({ subscriptionStatus: sub?.status });
      }
    } catch (error) {
      console.error('Auth initialization failed:', error);
    } finally {
      set({ isLoading: false });
    }

    // 4. Set up Auth Listener
    supabase.auth.onAuthStateChange(async (_event, session) => {
      set({ session, user: session?.user ?? null });
      
      if (session?.user && !get().profile) {
         const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
         if (profile) set({ profile });
      } else if (!session) {
        set({ profile: null, subscriptionStatus: null });
      }
    });
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, user: null, profile: null, subscriptionStatus: null });
  }
}));
