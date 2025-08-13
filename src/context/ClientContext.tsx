import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { ClientInfo } from '../types/common';

interface ClientContextType {
  client: ClientInfo | null;
  isLoading: boolean;
}

const ClientContext = createContext<ClientContextType | undefined>(undefined);

export const ClientProvider = ({ children }: { children: ReactNode }) => {
  const [client, setClient] = useState<ClientInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchClient = async () => {
      setIsLoading(true);
      
      const host = window.location.hostname;
      // Use 'demo' for localhost or any *.localhost.com domain, otherwise use the first part of the domain
      const subdomain = host.includes('localhost') ? 'demo' : host.split('.')[0];

      if (!subdomain) {
        console.error("Could not determine subdomain.");
        setIsLoading(false);
        return;
      }
      
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('subdomain', subdomain)
        .single();

      if (error) {
        console.error(`Error fetching client for subdomain '${subdomain}':`, error);
        setClient(null);
      } else {
        setClient(data);
      }

      setIsLoading(false);
    };

    fetchClient();
  }, []);

  return (
    <ClientContext.Provider value={{ client, isLoading }}>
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