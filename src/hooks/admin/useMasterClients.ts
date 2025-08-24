import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';

// Define the shape of the data returned by our new SQL function
export interface ClientWithStats {
  id: string;
  business_name: string;
  subscription_plan: string;
  is_active: boolean;
  created_at: string;
  user_count: number;
}

export function useMasterClients() {
  const { showNotification } = useNotification();
  const [clients, setClients] = useState<ClientWithStats[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_all_clients_with_stats');

      if (error) throw error;

      setClients(data || []);
    } catch (error: any) {
      showNotification('Failed to load client list: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  return { loading, clients, refetch: fetchClients };
}