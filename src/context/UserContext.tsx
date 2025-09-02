import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { Session, User as SupabaseUser, UserAppMetadata } from '@supabase/supabase-js';

// NEW: Define the structure for the client settings object
export interface ClientSettings {
  id: string;
  business_name: string;
  barcode_symbology: {
    id: string;
    name: string;
    identifier: string;
  } | null;
  print_template: {
    id: string;
    name: string;
    identifier: string;
  } | null;
  // Add other client fields as needed
}

export interface AppUser extends SupabaseUser {
  client_id: string | null; 
  name: string;
  role: string;
  requires_password_change: boolean;
  app_metadata: UserAppMetadata;
}

interface UserContextType {
  user: AppUser | null;
  client: ClientSettings | null; // NEW: Add client to the context
  session: Session | null;
  loading: boolean;
  logout: () => Promise<void>;
  permissions: string[];
  permissionsLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [client, setClient] = useState<ClientSettings | null>(null); // NEW: State for client settings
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
  
  // NEW: Function to fetch the full client details
  const fetchClientDetails = async (clientId: string) => {
    const { data, error } = await supabase
      .from('clients')
      .select(`
        id,
        business_name,
        barcode_symbology:barcode_symbologies (id, name, identifier),
        print_template:print_templates (id, name, identifier)
      `)
      .eq('id', clientId)
      .single();

    if (error) {
      console.error("Error fetching client details:", error);
      setClient(null);
    } else {
      setClient(data as ClientSettings);
    }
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

      if (appUser?.client_id) { // MODIFIED: Check for appUser
        await fetchPermissions();
        await fetchClientDetails(appUser.client_id); // Fetch client details on initial load
      } else {
        setPermissions([]);
        setPermissionsLoading(false);
        setClient(null);
      }
    };

    initializeSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      const appUser = buildAppUser(newSession);
      setSession(newSession);
      setUser(appUser);

      if (appUser?.client_id) { // MODIFIED: Check for appUser
        fetchPermissions();
        fetchClientDetails(appUser.client_id); // Fetch client details on auth change
      } else {
        setPermissions([]);
        setPermissionsLoading(false);
        setClient(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);
  
  const logout = async () => {
    await supabase.auth.signOut();
  };

  const value = { user, client, session, loading, logout, permissions, permissionsLoading };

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