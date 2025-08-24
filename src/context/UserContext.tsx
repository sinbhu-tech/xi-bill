import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { Session, User as SupabaseUser, UserAppMetadata } from '@supabase/supabase-js';

export interface AppUser extends SupabaseUser {
  client_id: string | null; 
  name: string;
  role: string;
  requires_password_change: boolean;
  app_metadata: UserAppMetadata;
}

interface UserContextType {
  user: AppUser | null;
  session: Session | null;
  loading: boolean;
  logout: () => Promise<void>;
  permissions: string[]; // Add permissions to the context
  permissionsLoading: boolean; // Add a specific loading state for permissions
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [permissionsLoading, setPermissionsLoading] = useState(true);

  const buildAppUser = (currentSession: Session | null): AppUser | null => {
    if (currentSession?.user) {
      const userMetadata = currentSession.user.user_metadata || {};
      const appMetadata = currentSession.user.app_metadata || {};
      return {
        ...currentSession.user,
        name: userMetadata.full_name || 'User',
        role: appMetadata.role || userMetadata.role || 'authenticated',
        client_id: appMetadata.client_id || null,
        requires_password_change: appMetadata.requires_password_change || false,
        app_metadata: appMetadata,
      };
    }
    return null;
  };

  const fetchPermissions = async () => {
    setPermissionsLoading(true);
    const { data, error } = await supabase.rpc('get_user_permissions');
    if (error) {
      console.error('Error fetching permissions:', error);
      setPermissions([]);
    } else {
      setPermissions(data || []);
    }
    setPermissionsLoading(false);
  };

  useEffect(() => {
    const initializeSession = async () => {
      const { data: { session: initialSession } } = await supabase.auth.getSession();
      const appUser = buildAppUser(initialSession);
      setSession(initialSession);
      setUser(appUser);
      setLoading(false);

      if (initialSession) {
        await fetchPermissions();
      } else {
        setPermissions([]);
        setPermissionsLoading(false);
      }
    };

    initializeSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      const appUser = buildAppUser(newSession);
      setSession(newSession);
      setUser(appUser);

      if (newSession) {
        fetchPermissions();
      } else {
        setPermissions([]);
        setPermissionsLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);
  
  const logout = async () => {
    await supabase.auth.signOut();
  };

  const value = { user, session, loading, logout, permissions, permissionsLoading };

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