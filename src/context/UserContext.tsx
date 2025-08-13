import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { Session, User as SupabaseUser } from '@supabase/supabase-js';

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

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        const userMetadata = session.user.user_metadata;
        const appMetadata = session.user.app_metadata;
        setUser({
          ...session.user,
          name: userMetadata.full_name || 'User',
          role: userMetadata.role || 'authenticated',
          client_id: appMetadata.client_id,
          requires_password_change: appMetadata.requires_password_change || false,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => subscription.unsubscribe();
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