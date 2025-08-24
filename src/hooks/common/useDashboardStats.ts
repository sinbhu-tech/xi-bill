import { useSupabaseQuery } from './useSupabaseQuery';

export function useDashboardStats(clientId: string | null) {
  const { 
    data, 
    loading, 
    error 
  } = useSupabaseQuery(
    'get_dashboard_stats',
    {
      params: { p_client_id: clientId },
      isRpc: true,
      enabled: !!clientId,
    }
  );

  // The RPC function returns a single JSON object. This ensures we handle the data correctly.
  const statsObject = Array.isArray(data) ? data[0] : data;

  return { stats: statsObject || null, loading, error };
}