'use client'

import * as React from 'react';
import { supabase } from '@/lib/supabase';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';

// Define a more specific user profile type
export type UserRole = 'Admin' | 'Akuntan' | 'Buyer';

export interface UserProfile {
  id: string;
  full_name: string;
  role: UserRole;
}

interface AuthContextType {
  user: UserProfile | null;       // The Supabase user and our profile data combined
  session: Session | null;      // The raw Supabase session
  isLoading: boolean;           // True while the session is being loaded
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<UserProfile | null>(null);
  const [session, setSession] = React.useState<Session | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const logout = async () => {
    await supabase.auth.signOut();
    // The onAuthStateChange listener will handle setting user and session to null
  };

  React.useEffect(() => {
    const fetchSessionAndProfile = async () => {
      setIsLoading(true);
      try {
        // 1. Get the initial session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (session) {
          // 2. If a session exists, fetch the corresponding user profile
          const { data: userProfile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          // 3. Handle profile not found gracefully
          if (profileError) {
            console.error("Profile not found for active session. Logging out.", profileError);
            await supabase.auth.signOut(); // Force logout
            setUser(null);
            setSession(null);
          } else {
            // 4. Session and profile are valid
            setSession(session);
            setUser(userProfile as UserProfile);
          }
        } else {
          // No session, ensure user is null
          setUser(null);
          setSession(null);
        }
      } catch (e) {
        console.error("Error during initial auth setup:", e);
        setUser(null);
        setSession(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSessionAndProfile();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event: AuthChangeEvent, newSession: Session | null) => {
        if (newSession) {
            // User logged in or session refreshed
            const { data: userProfile, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', newSession.user.id)
                .single();
            
            if (profileError) {
                console.error("Profile not found on auth state change. Forcing logout.", profileError);
                await supabase.auth.signOut(); // Security measure
            } else {
                setUser(userProfile as UserProfile);
                setSession(newSession);
            }
        } else {
            // User is logged out
            setUser(null);
            setSession(null);
        }
         // Set loading to false once the auth state is determined and profile is fetched/cleared
        setIsLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const value = {
    user,
    session,
    isLoading,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
