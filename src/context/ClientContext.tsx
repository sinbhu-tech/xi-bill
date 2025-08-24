import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ClientInfo } from '../types/common';
import { useUser } from './UserContext';

// Add a new status type
type ClientStatus = 'LOADING' | 'FOUND' | 'NOT_FOUND' | 'IDLE';

interface ClientContextType {
  client: ClientInfo | null;
  clientStatus: ClientStatus;
}

const ClientContext = createContext<ClientContextType | undefined>(undefined);

export const ClientProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: userLoading } = useUser();
  const [client, setClient] = useState<ClientInfo | null>(null);
  const [clientStatus, setClientStatus] = useState<ClientStatus>('LOADING'); // Add new state
  const location = useLocation();

  useEffect(() => {
    const fetchClientInfo = async () => {
      if (userLoading) {
        setClientStatus('LOADING');
        return;
      }

      // If a user is logged in, their client is found via their token.
      if (user) {
        if (user.app_metadata.role === 'super_admin' || !user.client_id) {
          setClient(null);
          setClientStatus('IDLE'); // Super admin has no client context
        } else {
          const { data, error } = await supabase.from('clients').select('*').eq('id', user.client_id).single();
          if (data) {
            setClient(data);
            setClientStatus('FOUND');
          } else {
            console.error("Logged in user's client_id not found in clients table:", user.client_id, error);
            setClient(null);
            setClientStatus('NOT_FOUND');
          }
        }
      } 
      // If no user is logged in, check the subdomain.
      else {
        const host = window.location.hostname;
        const isMasterAdminDomain = host.startsWith('master') || host === 'localhost';

        if (isMasterAdminDomain) {
          setClient(null);
          setClientStatus('IDLE'); // No client context on master domain login
        } else {
          const subdomain = host.split('.')[0];
          if (subdomain && subdomain !== 'www') {
            const { data, error } = await supabase.from('clients').select('*').eq('subdomain', subdomain).single();
            if (data) {
              setClient(data);
              setClientStatus('FOUND');
            } else {
              // This is the key change: we now track the "not found" state
              setClient(null);
              setClientStatus('NOT_FOUND');
            }
          } else {
            setClient(null);
            setClientStatus('IDLE');
          }
        }
      }
    };

    fetchClientInfo();
  }, [user, userLoading, location.pathname]);

  return (
    <ClientContext.Provider value={{ client, clientStatus }}>
      {children}
    </ClientContext.Provider>
  );
};

export const useClient = () => {
  const context = useContext(ClientContext);
  if (context === undefined) {
    throw new Error('useClient must be used within a ClientProvider');
  }
  return context;
};