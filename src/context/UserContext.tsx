import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { Session, User as SupabaseUser } from '@supabase/supabase-js';

// The AppUser interface from your working version is preserved.
export interface AppUser extends SupabaseUser {
  client_id: string; 
  name: string;
  role: string;
  requires_password_change: boolean;
}

interface UserContextType {
  user: AppUser | null;
  session: Session | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Helper function to build the AppUser object, preserving your logic.
  const buildAppUser = (currentSession: Session | null): AppUser | null => {
    if (currentSession?.user) {
      const userMetadata = currentSession.user.user_metadata;
      const appMetadata = currentSession.user.app_metadata;
      return {
        ...currentSession.user,
        name: userMetadata.full_name || 'User',
        role: userMetadata.role || 'authenticated',
        client_id: appMetadata.client_id,
        requires_password_change: appMetadata.requires_password_change || false,
      };
    }
    return null;
  };

  useEffect(() => {
    // --- PERMANENT FIX for Hard Refresh Loading State ---
    const initializeSession = async () => {
      // 1. Get the session from local storage. This is fast.
      const { data: { session: initialSession } } = await supabase.auth.getSession();
      
      // 2. Set the initial user state based on this session.
      const appUser = buildAppUser(initialSession);
      setSession(initialSession);
      setUser(appUser);
      
      // 3. Guarantee that loading is set to false after the initial check.
      setLoading(false);
    };

    initializeSession();

    // 4. Set up the listener for any subsequent auth changes (e.g., sign out, token refresh).
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      const appUser = buildAppUser(newSession);
      setSession(newSession);
      setUser(appUser);
    });

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, []);
  
  const logout = async () => {
    await supabase.auth.signOut();
  };

  const value = { user, session, loading, logout };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
