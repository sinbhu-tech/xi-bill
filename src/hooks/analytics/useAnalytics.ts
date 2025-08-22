// src/hooks/analytics/useAnalytics.ts
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';

interface AnalyticsData {
  gross_sales_today: number;
  returns_today: number;
  net_sales_today: number;
  gross_sales_month: number;
  returns_month: number;
  net_sales_month: number;
  total_customers: number;
  low_stock_items: number;
}

interface UseAnalyticsOptions {
  clientId: string | null;
}

export function useAnalytics({ clientId }: UseAnalyticsOptions) {
  const { showNotification } = useNotification();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    setError(null);
    try {
      const { data: analyticsData, error: rpcError } = await supabase.rpc('get_analytics_summary', {
        p_client_id: clientId,
      });
      if (rpcError) throw rpcError;
      setData(analyticsData);
    } catch (err: any) {
      setError(err.message);
      showNotification('Could not fetch analytics data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [clientId, showNotification]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return { data, loading, error, refetch: fetchAnalytics };
}
