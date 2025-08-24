import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';
import { ClientInfo } from '../../types/common';

export interface ClientStats {
  total_users: number;
}

export function useMasterClientDetails(clientId: string | undefined) {
  const { showNotification } = useNotification();
  const [client, setClient] = useState<ClientInfo | null>(null);
  const [stats, setStats] = useState<ClientStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchClientData = useCallback(async () => {
    if (!clientId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [clientRes, statsRes] = await Promise.all([
        supabase.from('clients').select('*').eq('id', clientId).single(),
        supabase.rpc('get_client_stats', { p_client_id: clientId })
      ]);

      if (clientRes.error) throw clientRes.error;
      if (statsRes.error) throw statsRes.error;

      setClient(clientRes.data);
      setStats(statsRes.data);

    } catch (error: any) {
      setClient(null);
      setStats(null);
      showNotification('Failed to load client data: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [clientId, showNotification]);

  useEffect(() => {
    fetchClientData();
  }, [fetchClientData]);

  return { loading, client, stats, refetchClientData: fetchClientData };
}